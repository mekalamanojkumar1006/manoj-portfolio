#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DEFAULT_CONFIG_PATH = path.join(ROOT_DIR, 'src', 'data', 'github-sync.config.json');
const DEFAULT_SNAPSHOT_PATH = path.join(ROOT_DIR, 'public', 'data', 'github-sync.json');

export function isSafeHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function hasNextPageLink(linkHeader) {
  if (!linkHeader) return false;
  return /rel=["']next["']/i.test(linkHeader);
}

export function isEligibleRepo(repo, username, filters) {
  if (!repo || typeof repo.id !== 'number') return false;
  if (repo.visibility && repo.visibility !== 'public') return false;
  if (repo.owner?.login && repo.owner.login.toLowerCase() !== username.toLowerCase()) {
    return false;
  }
  if (filters.excludeForks && repo.fork) return false;
  if (filters.excludeArchived && repo.archived) return false;
  if (filters.excludeEmpty && repo.size === 0 && !repo.description) return false;
  return true;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, headers, fetchFn, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetchFn(url, { method: 'GET', headers });

      // Never retry hard client errors or rate-limit 403/429 without delay
      if (response.status === 403 || response.status === 429) {
        const remaining = response.headers.get('X-RateLimit-Remaining');
        const resetAt = response.headers.get('X-RateLimit-Reset');
        const err = new Error(
          `GitHub API rate limit/access denied (HTTP ${response.status}, remaining=${remaining ?? 'unknown'}, reset=${resetAt ?? 'unknown'})`
        );
        err.code = 'RATE_LIMIT';
        throw err;
      }

      if (response.status >= 500 && attempt < maxAttempts) {
        await sleep(500 * attempt * attempt);
        continue;
      }

      if (!response.ok) {
        throw new Error(`GitHub API failed with HTTP ${response.status}`);
      }

      return response;
    } catch (err) {
      lastError = err;
      if (err?.code === 'RATE_LIMIT' || attempt >= maxAttempts) {
        throw err;
      }
      await sleep(500 * attempt * attempt);
    }
  }
  throw lastError;
}

export async function fetchAllPublicRepos({
  username,
  token = process.env.GITHUB_TOKEN || '',
  fetchFn = fetch,
  maxPages = 20,
}) {
  const allRepos = [];
  let page = 1;
  let allPagesComplete = false;
  let rateLimitRemaining = null;
  let rateLimitResetAt = null;

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'manoj-portfolio-sync-bot',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }

  while (page <= maxPages) {
    const url = `https://api.github.com/users/${encodeURIComponent(
      username
    )}/repos?type=owner&sort=updated&per_page=100&page=${page}`;

    const response = await fetchWithRetry(url, headers, fetchFn);
    const remHeader = response.headers.get('X-RateLimit-Remaining');
    const resetHeader = response.headers.get('X-RateLimit-Reset');
    if (remHeader !== null) rateLimitRemaining = Number(remHeader);
    if (resetHeader) {
      const sec = Number(resetHeader);
      if (Number.isFinite(sec) && sec > 0) {
        rateLimitResetAt = new Date(sec * 1000).toISOString();
      }
    }

    const batch = await response.json();
    if (!Array.isArray(batch)) {
      throw new Error('Unexpected GitHub API payload: expected repository array');
    }

    allRepos.push(...batch);

    const hasNext = hasNextPageLink(response.headers.get('Link')) || batch.length === 100;
    if (!hasNext || batch.length === 0) {
      allPagesComplete = true;
      break;
    }
    page += 1;
  }

  if (!allPagesComplete) {
    throw new Error('Pagination did not reach a terminal page; aborting to prevent false deletions');
  }

  return {
    repos: allRepos,
    rateLimitRemaining,
    rateLimitResetAt,
    allPagesComplete,
  };
}

export function normalizeRepoRecord(repo) {
  return {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    description: repo.description ? String(repo.description).trim() : null,
    html_url: isSafeHttpUrl(repo.html_url) ?? `https://github.com/${repo.full_name}`,
    homepage: isSafeHttpUrl(repo.homepage),
    language: repo.language ?? null,
    topics: Array.isArray(repo.topics)
      ? [...repo.topics].map((t) => String(t)).sort((a, b) => a.localeCompare(b))
      : [],
    stargazers_count: Number(repo.stargazers_count ?? 0),
    forks_count: Number(repo.forks_count ?? 0),
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    visibility: repo.visibility ?? 'public',
    size: Number(repo.size ?? 0),
    created_at: repo.created_at,
    updated_at: repo.updated_at,
    pushed_at: repo.pushed_at ?? repo.updated_at,
    default_branch: repo.default_branch ?? 'main',
    license: repo.license?.spdx_id ? { spdx_id: repo.license.spdx_id } : null,
    owner: {
      login: repo.owner?.login ?? '',
    },
  };
}

export function reconcileSnapshot({
  previousSnapshot,
  fetchedRepos,
  config,
  allPagesComplete = true,
  rateLimitRemaining = null,
  nowIso = new Date().toISOString(),
}) {
  const prevRepos = Array.isArray(previousSnapshot?.repositories)
    ? previousSnapshot.repositories
    : [];
  const prevMissing = Array.isArray(previousSnapshot?.missingRepositories)
    ? previousSnapshot.missingRepositories
    : [];

  const prevById = new Map();
  for (const r of prevRepos) prevById.set(r.id, r);
  for (const m of prevMissing) {
    if (!prevById.has(m.id)) prevById.set(m.id, m);
  }

  const normalizedEligible = fetchedRepos
    .filter((repo) => isEligibleRepo(repo, config.username, config.filters))
    .map(normalizeRepoRecord)
    .sort((a, b) => {
      const timeDiff = Date.parse(b.updated_at || '') - Date.parse(a.updated_at || '');
      if (Number.isFinite(timeDiff) && timeDiff !== 0) return timeDiff;
      return a.id - b.id;
    });

  // Deduplicate by stable numeric GitHub repo ID
  const seenIds = new Set();
  const repositories = [];
  const addedRepoIds = [];
  const updatedRepoIds = [];
  const renamedRepos = [];

  for (const repo of normalizedEligible) {
    if (seenIds.has(repo.id)) continue;
    seenIds.add(repo.id);
    repositories.push(repo);

    const prev = prevById.get(repo.id);
    if (!prev || prev.sourceStatus === 'missing') {
      addedRepoIds.push(repo.id);
    } else {
      if (prev.name !== repo.name || prev.full_name !== repo.full_name) {
        renamedRepos.push({ id: repo.id, from: prev.full_name, to: repo.full_name });
      }
      if (JSON.stringify(prev) !== JSON.stringify(repo)) {
        updatedRepoIds.push(repo.id);
      }
    }
  }

  // Track disappeared/private/forked-away/archived repos safely without deleting manual records
  const missingRepositories = [];
  if (allPagesComplete) {
    for (const prev of prevById.values()) {
      if (!seenIds.has(prev.id)) {
        missingRepositories.push({
          ...prev,
          sourceStatus: 'missing',
          missingSince: prev.missingSince ?? nowIso,
        });
      }
    }
    missingRepositories.sort((a, b) => a.id - b.id);
  }

  const semanticState = {
    schemaVersion: 1,
    username: config.username,
    syncIntervalHours: config.syncIntervalHours ?? 6,
    filters: config.filters,
    repositories,
    missingRepositories,
  };

  const prevSemanticState = previousSnapshot
    ? {
        schemaVersion: previousSnapshot.schemaVersion ?? 1,
        username: previousSnapshot.username,
        syncIntervalHours: previousSnapshot.syncIntervalHours ?? 6,
        filters: previousSnapshot.filters,
        repositories: prevRepos,
        missingRepositories: prevMissing,
      }
    : null;

  const hasChanged =
    !prevSemanticState ||
    JSON.stringify(semanticState) !== JSON.stringify(prevSemanticState);

  if (!hasChanged && previousSnapshot) {
    return {
      changed: false,
      snapshot: previousSnapshot,
    };
  }

  return {
    changed: true,
    snapshot: {
      ...semanticState,
      generatedAt: nowIso,
      stats: {
        totalRepositories: repositories.length,
        addedCount: addedRepoIds.length,
        updatedCount: updatedRepoIds.length,
        renamedCount: renamedRepos.length,
        missingCount: missingRepositories.length,
        rateLimitRemaining,
      },
      lastChanges: {
        addedRepoIds,
        updatedRepoIds,
        renamedRepos,
        missingRepoIds: missingRepositories.map((m) => m.id),
      },
    },
  };
}

export async function runSync({
  configPath = DEFAULT_CONFIG_PATH,
  snapshotPath = DEFAULT_SNAPSHOT_PATH,
  token = process.env.GITHUB_TOKEN || '',
  fetchFn = fetch,
} = {}) {
  const rawConfig = await fs.readFile(configPath, 'utf8');
  const config = JSON.parse(rawConfig);

  let previousSnapshot = null;
  try {
    const rawPrev = await fs.readFile(snapshotPath, 'utf8');
    previousSnapshot = JSON.parse(rawPrev);
  } catch {
    previousSnapshot = null;
  }

  const { repos, allPagesComplete, rateLimitRemaining } = await fetchAllPublicRepos({
    username: config.username,
    token,
    fetchFn,
  });

  const { changed, snapshot } = reconcileSnapshot({
    previousSnapshot,
    fetchedRepos: repos,
    config,
    allPagesComplete,
    rateLimitRemaining,
  });

  if (changed) {
    await fs.mkdir(path.dirname(snapshotPath), { recursive: true });
    await fs.writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  }

  return { changed, snapshot };
}

const isCliEntry =
  process.argv[1] &&
  path.basename(fileURLToPath(import.meta.url)) === 'sync-github.mjs' &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliEntry) {
  runSync()
    .then(({ changed, snapshot }) => {
      console.log(
        `GitHub sync finished: changed=${changed}, repos=${snapshot.repositories.length}, missing=${snapshot.missingRepositories.length}, generatedAt=${snapshot.generatedAt}`
      );
    })
    .catch((err) => {
      console.error(`GitHub sync failed (previous snapshot preserved): ${err.message}`);
      process.exitCode = 1;
    });
}
