import syncConfig from '../data/github-sync.config.json';
import { Project, ProjectCategory } from '../types/portfolio';

export const GITHUB_USERNAME = syncConfig.username || 'mekalamanojkumar1006';
export const GITHUB_REPOS_API = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;
export const STATIC_SNAPSHOT_URL = '/data/github-sync.json';
export const SYNC_INTERVAL_HOURS = syncConfig.syncIntervalHours || 6;
export const SYNC_INTERVAL_MS = SYNC_INTERVAL_HOURS * 60 * 60 * 1000;

export interface GitHubRepoRecord {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  visibility?: string;
  size: number;
  created_at: string;
  updated_at: string;
  pushed_at?: string;
  default_branch?: string;
  license?: {
    key?: string;
    name?: string;
    spdx_id?: string | null;
  } | null;
  owner?: {
    login?: string;
  };
  sourceStatus?: 'active' | 'missing';
  missingSince?: string;
}

export interface StaticGitHubSnapshot {
  schemaVersion: number;
  username: string;
  syncIntervalHours?: number;
  generatedAt: string;
  filters?: SyncFilterSettings;
  repositories: GitHubRepoRecord[];
  missingRepositories?: GitHubRepoRecord[];
  stats?: {
    totalRepositories: number;
    addedCount: number;
    updatedCount: number;
    renamedCount?: number;
    missingCount?: number;
    rateLimitRemaining?: number | null;
  };
}

export interface SyncFilterSettings {
  excludeForks: boolean;
  excludeArchived: boolean;
  excludeEmpty: boolean;
}

export interface TrackedManualOverride {
  title?: string;
  description?: string;
  imageUrl?: string;
  featured?: boolean;
  techStack?: string[];
  liveUrl?: string;
  videoUrl?: string;
  category?: ProjectCategory;
}

export interface ProjectOverrides {
  hiddenProjectIds: string[];
  featuredOverrides: Record<string, boolean>;
  customDescriptions: Record<string, string>;
}

export type SyncStatusKind =
  | 'idle'
  | 'syncing'
  | 'snapshot'
  | 'synced'
  | 'cached'
  | 'rate_limited'
  | 'error';

export interface GitHubSyncMetadata {
  status: SyncStatusKind;
  lastSyncedAt: string | null;
  importedCount: number;
  updatedCount: number;
  missingCount: number;
  totalFetchedRepos: number;
  etag: string | null;
  rateLimitResetAt: string | null;
  errorMessage: string | null;
}

export interface GitHubSyncSnapshot {
  repos: GitHubRepoRecord[];
  missingRepos?: GitHubRepoRecord[];
  knownRepoIds: number[];
  metadata: GitHubSyncMetadata;
}

const SYNC_CACHE_KEY = 'portfolio.github.sync.v1';
const OVERRIDES_STORAGE_KEY = 'portfolio.github.overrides.v1';
const SETTINGS_STORAGE_KEY = 'portfolio.github.settings.v1';

const CURATED_REPO_ID_TO_PROJECT_ID: Record<number, string> = Object.fromEntries(
  Object.entries(syncConfig.curatedRepoIdToProjectId ?? {}).map(([repoId, projId]) => [
    Number(repoId),
    String(projId),
  ])
);

const PROJECT_ID_TO_CURATED_REPO_ID: Record<string, number> = Object.fromEntries(
  Object.entries(CURATED_REPO_ID_TO_PROJECT_ID).map(([repoId, projId]) => [
    projId,
    Number(repoId),
  ])
);

const CURATED_REPO_ALIASES: Record<string, string> =
  syncConfig.curatedRepoAliases ?? {
    'r-data-analyst-repo': 'r-data-analyst-internship',
    'android-practice-projects': 'android_practice_plr',
  };

const TRACKED_HIDDEN_REPO_IDS = new Set<number>(syncConfig.hiddenRepoIds ?? []);
const TRACKED_FEATURED_REPO_IDS = new Set<number>(syncConfig.featuredRepoIds ?? []);
const TRACKED_MANUAL_OVERRIDES = (syncConfig.manualOverrides ?? {}) as Record<
  string,
  TrackedManualOverride
>;

export const DEFAULT_SYNC_SETTINGS: SyncFilterSettings = {
  excludeForks: syncConfig.filters?.excludeForks ?? true,
  excludeArchived: syncConfig.filters?.excludeArchived ?? true,
  excludeEmpty: syncConfig.filters?.excludeEmpty ?? true,
};

export const DEFAULT_OVERRIDES: ProjectOverrides = {
  hiddenProjectIds: [],
  featuredOverrides: {},
  customDescriptions: {},
};

let inFlightSyncPromise: Promise<{
  repos: GitHubRepoRecord[];
  etag: string | null;
  notModified: boolean;
  rateLimitResetAt: string | null;
}> | null = null;

export function isSafeHttpUrl(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function extractGitHubSlug(githubUrl: string): string | null {
  try {
    const parsed = new URL(githubUrl);
    if (!parsed.hostname.toLowerCase().includes('github.com')) return null;
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length >= 2) {
      return `${segments[0]}/${segments[1]}`.toLowerCase();
    }
  } catch {
    return null;
  }
  return null;
}

export function inferProjectCategory(repo: GitHubRepoRecord): ProjectCategory {
  const haystack = [
    repo.name,
    repo.description ?? '',
    repo.language ?? '',
    ...(repo.topics ?? []),
  ]
    .join(' ')
    .toLowerCase();

  if (/(kotlin|android|flutter|mobile|ios)/.test(haystack)) {
    return 'Mobile & Apps';
  }
  if (/(ai|ml|machine[- ]learning|deep[- ]learning|nlp|llm|neural|vision|cnn)/.test(haystack)) {
    return 'AI & ML';
  }
  if (/(data|analytics|pandas|numpy|optimization|quantum|r\b|statistics|eda)/.test(haystack)) {
    return 'Data & Optimization';
  }
  return 'Full-Stack & Web';
}

export function formatRepoTitle(name: string): string {
  const cleaned = name
    .replace(/^[-_]+|[-_]+$/g, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || name;
}

export function hasNextPageLink(linkHeader: string | null): boolean {
  if (!linkHeader) return false;
  return /rel=["']next["']/i.test(linkHeader);
}

export function isEligibleRepo(
  repo: GitHubRepoRecord,
  settings: SyncFilterSettings
): boolean {
  if (repo.visibility && repo.visibility !== 'public') return false;
  if (repo.owner?.login && repo.owner.login.toLowerCase() !== GITHUB_USERNAME.toLowerCase()) {
    return false;
  }
  if (settings.excludeForks && repo.fork) return false;
  if (settings.excludeArchived && repo.archived) return false;
  if (settings.excludeEmpty && repo.size === 0 && !repo.description) return false;
  return true;
}

export async function loadStaticSnapshot(
  fetchFn: typeof fetch = fetch
): Promise<StaticGitHubSnapshot | null> {
  try {
    const response = await fetchFn(STATIC_SNAPSHOT_URL, {
      method: 'GET',
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const parsed = (await response.json()) as StaticGitHubSnapshot;
    if (!parsed || !Array.isArray(parsed.repositories) || !parsed.generatedAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchAllGitHubRepos(
  options: {
    username?: string;
    etag?: string | null;
    fetchFn?: typeof fetch;
  } = {}
): Promise<{
  repos: GitHubRepoRecord[];
  etag: string | null;
  notModified: boolean;
  rateLimitResetAt: string | null;
}> {
  const username = options.username ?? GITHUB_USERNAME;
  const fetchFn = options.fetchFn ?? fetch;

  const runFetch = async () => {
    const allRepos: GitHubRepoRecord[] = [];
    let page = 1;
    let firstPageEtag: string | null = null;
    let rateLimitResetAt: string | null = null;
    const MAX_PAGES = 20;

    while (page <= MAX_PAGES) {
      const url = `https://api.github.com/users/${encodeURIComponent(
        username
      )}/repos?type=owner&sort=updated&per_page=100&page=${page}`;

      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
      };
      if (page === 1 && options.etag) {
        headers['If-None-Match'] = options.etag;
      }

      const response = await fetchFn(url, { method: 'GET', headers });

      const resetHeader = response.headers.get('X-RateLimit-Reset');
      if (resetHeader) {
        const resetSec = Number(resetHeader);
        if (Number.isFinite(resetSec) && resetSec > 0) {
          rateLimitResetAt = new Date(resetSec * 1000).toISOString();
        }
      }

      if (page === 1 && response.status === 304) {
        return {
          repos: [],
          etag: options.etag ?? null,
          notModified: true,
          rateLimitResetAt,
        };
      }

      if (response.status === 403 || response.status === 429) {
        const remaining = response.headers.get('X-RateLimit-Remaining');
        const err = new Error(
          remaining === '0'
            ? 'GitHub API rate limit exceeded. Showing snapshot/cached projects.'
            : `GitHub API returned status ${response.status}.`
        ) as Error & { code?: string; rateLimitResetAt?: string | null };
        err.code = 'RATE_LIMIT';
        err.rateLimitResetAt = rateLimitResetAt;
        throw err;
      }

      if (!response.ok) {
        throw new Error(`GitHub API request failed with status ${response.status}`);
      }

      if (page === 1) {
        firstPageEtag = response.headers.get('ETag');
      }

      const batch = (await response.json()) as GitHubRepoRecord[];
      if (!Array.isArray(batch)) {
        throw new Error('Unexpected GitHub API response format');
      }

      allRepos.push(...batch);

      const linkHeader = response.headers.get('Link');
      const hasNext = hasNextPageLink(linkHeader) || batch.length === 100;
      if (!hasNext || batch.length === 0) {
        break;
      }
      page += 1;
    }

    return {
      repos: allRepos,
      etag: firstPageEtag,
      notModified: false,
      rateLimitResetAt,
    };
  };

  if (options.fetchFn) {
    return runFetch();
  }

  if (!inFlightSyncPromise) {
    inFlightSyncPromise = runFetch().finally(() => {
      inFlightSyncPromise = null;
    });
  }
  return inFlightSyncPromise;
}

export interface MergeProjectsResult {
  projects: Project[];
  importedCount: number;
  updatedCount: number;
  missingCount: number;
  knownRepoIds: number[];
}

/**
 * Merges manually curated portfolio projects with synced/snapshot GitHub repos.
 * Uses stable numeric GitHub repo IDs first (supporting renames seamlessly),
 * preserves curated descriptions/images/tags/order, and flags disappeared repos
 * cleanly without deleting curated entries.
 */
export function mergePortfolioProjects(
  curatedProjects: Project[],
  fetchedRepos: GitHubRepoRecord[],
  previouslyKnownRepoIds: number[],
  settings: SyncFilterSettings,
  overrides: ProjectOverrides,
  missingRepos: GitHubRepoRecord[] = []
): MergeProjectsResult {
  const knownIdSet = new Set<number>(previouslyKnownRepoIds);
  const repoById = new Map<number, GitHubRepoRecord>();
  const repoBySlug = new Map<string, GitHubRepoRecord>();
  const repoByName = new Map<string, GitHubRepoRecord>();
  const missingById = new Map<number, GitHubRepoRecord>();

  const eligibleRepos = fetchedRepos.filter((repo) => isEligibleRepo(repo, settings));

  for (const repo of eligibleRepos) {
    repoById.set(repo.id, repo);
    repoBySlug.set(repo.full_name.toLowerCase(), repo);
    repoByName.set(repo.name.toLowerCase(), repo);
  }

  for (const missing of missingRepos) {
    missingById.set(missing.id, missing);
  }

  const matchedRepoIds = new Set<number>();
  let updatedCount = 0;

  // 1. Preserve every curated project in its curated display order
  const mergedCurated: Project[] = curatedProjects.map((curated) => {
    const mappedRepoId = curated.githubRepoId ?? PROJECT_ID_TO_CURATED_REPO_ID[curated.id];
    const slug = extractGitHubSlug(curated.githubUrl);
    const aliasName = CURATED_REPO_ALIASES[curated.id];

    const matchedRepo =
      (mappedRepoId ? repoById.get(mappedRepoId) : undefined) ??
      (slug ? repoBySlug.get(slug) : undefined) ??
      (aliasName ? repoByName.get(aliasName.toLowerCase()) : undefined);

    const matchedMissing = !matchedRepo && mappedRepoId ? missingById.get(mappedRepoId) : undefined;
    const trackedOverride = mappedRepoId ? TRACKED_MANUAL_OVERRIDES[String(mappedRepoId)] : undefined;

    const customDescription =
      overrides.customDescriptions[curated.id] ?? trackedOverride?.description;
    const effectiveFeatured =
      overrides.featuredOverrides[curated.id] !== undefined
        ? overrides.featuredOverrides[curated.id]
        : trackedOverride?.featured !== undefined
        ? trackedOverride.featured
        : mappedRepoId && TRACKED_FEATURED_REPO_IDS.has(mappedRepoId)
        ? true
        : curated.featured;

    if (!matchedRepo) {
      return {
        ...curated,
        title: trackedOverride?.title ?? curated.title,
        category: trackedOverride?.category ?? curated.category,
        description: customDescription ?? curated.description,
        imageUrl: trackedOverride?.imageUrl ?? curated.imageUrl,
        techStack: trackedOverride?.techStack ?? curated.techStack,
        liveUrl: trackedOverride?.liveUrl ?? curated.liveUrl,
        videoUrl: isSafeHttpUrl(trackedOverride?.videoUrl ?? curated.videoUrl),
        featured: effectiveFeatured,
        githubRepoId: mappedRepoId ?? curated.githubRepoId,
        isCurated: true,
        sourceMissing: Boolean(matchedMissing),
      };
    }

    matchedRepoIds.add(matchedRepo.id);
    if (knownIdSet.has(matchedRepo.id) || previouslyKnownRepoIds.length === 0) {
      updatedCount += 1;
    }

    const safeDemoUrl = isSafeHttpUrl(matchedRepo.homepage);
    const mergedTech =
      trackedOverride?.techStack ??
      (curated.techStack.length > 0
        ? curated.techStack
        : [matchedRepo.language, ...(matchedRepo.topics ?? [])].filter(
            (v): v is string => Boolean(v)
          ));

    return {
      ...curated,
      title: trackedOverride?.title ?? curated.title,
      category: trackedOverride?.category ?? curated.category,
      description: customDescription ?? curated.description,
      imageUrl: trackedOverride?.imageUrl ?? curated.imageUrl,
      techStack: mergedTech,
      // Preserve curated githubUrl unless repo was renamed and id matched
      githubUrl:
        curated.githubUrl.includes('?tab=repositories')
          ? isSafeHttpUrl(matchedRepo.html_url) ?? curated.githubUrl
          : curated.githubUrl,
      liveUrl: trackedOverride?.liveUrl ?? curated.liveUrl ?? safeDemoUrl,
      videoUrl: isSafeHttpUrl(trackedOverride?.videoUrl ?? curated.videoUrl),
      featured: effectiveFeatured,
      githubRepoId: matchedRepo.id,
      repoName: matchedRepo.name,
      primaryLanguage: matchedRepo.language,
      topics: matchedRepo.topics ?? [],
      stars: matchedRepo.stargazers_count,
      forks: matchedRepo.forks_count,
      createdAt: matchedRepo.created_at,
      updatedAt: matchedRepo.updated_at,
      licenseName: matchedRepo.license?.spdx_id ?? null,
      isSyncedFromGitHub: true,
      isCurated: true,
      isFork: matchedRepo.fork,
      isArchived: matchedRepo.archived,
      sourceMissing: false,
    };
  });

  // 2. Append newly discovered eligible public GitHub repositories
  let importedCount = 0;
  const extraGitHubProjects: Project[] = [];

  for (const repo of eligibleRepos) {
    if (matchedRepoIds.has(repo.id)) continue;
    if (TRACKED_HIDDEN_REPO_IDS.has(repo.id)) continue;

    matchedRepoIds.add(repo.id);

    if (!knownIdSet.has(repo.id)) {
      importedCount += 1;
    } else {
      updatedCount += 1;
    }

    const id = `gh-${repo.id}`;
    const trackedOverride = TRACKED_MANUAL_OVERRIDES[String(repo.id)];
    const techList = Array.from(
      new Set(
        [repo.language, ...(repo.topics ?? [])].filter(
          (item): item is string => Boolean(item && item.trim())
        )
      )
    );

    const customDescription = overrides.customDescriptions[id] ?? trackedOverride?.description;
    const effectiveFeatured =
      overrides.featuredOverrides[id] !== undefined
        ? overrides.featuredOverrides[id]
        : trackedOverride?.featured !== undefined
        ? trackedOverride.featured
        : TRACKED_FEATURED_REPO_IDS.has(repo.id);

    extraGitHubProjects.push({
      id,
      title: trackedOverride?.title ?? formatRepoTitle(repo.name),
      category: trackedOverride?.category ?? inferProjectCategory(repo),
      description: customDescription ?? repo.description?.trim() ?? '',
      imageUrl: trackedOverride?.imageUrl,
      techStack: trackedOverride?.techStack ?? techList,
      githubUrl: isSafeHttpUrl(repo.html_url) ?? `https://github.com/${repo.full_name}`,
      liveUrl: trackedOverride?.liveUrl ?? isSafeHttpUrl(repo.homepage),
      videoUrl: isSafeHttpUrl(trackedOverride?.videoUrl),
      featured: effectiveFeatured,
      githubRepoId: repo.id,
      repoName: repo.name,
      primaryLanguage: repo.language,
      topics: repo.topics ?? [],
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      createdAt: repo.created_at,
      updatedAt: repo.updated_at,
      licenseName: repo.license?.spdx_id ?? null,
      isSyncedFromGitHub: true,
      isCurated: false,
      isFork: repo.fork,
      isArchived: repo.archived,
      sourceMissing: false,
    });
  }

  // 3. Retain missing non-curated repositories safely marked as sourceMissing
  //    (filtered from default public view unless inspected in Manage)
  for (const missing of missingRepos) {
    if (matchedRepoIds.has(missing.id)) continue;
    if (CURATED_REPO_ID_TO_PROJECT_ID[missing.id]) continue;

    const id = `gh-${missing.id}`;
    const trackedOverride = TRACKED_MANUAL_OVERRIDES[String(missing.id)];
    const customDescription = overrides.customDescriptions[id] ?? trackedOverride?.description;

    extraGitHubProjects.push({
      id,
      title: trackedOverride?.title ?? formatRepoTitle(missing.name),
      category: trackedOverride?.category ?? inferProjectCategory(missing),
      description: customDescription ?? missing.description?.trim() ?? '',
      imageUrl: trackedOverride?.imageUrl,
      techStack: trackedOverride?.techStack ?? [],
      githubUrl: isSafeHttpUrl(missing.html_url) ?? `https://github.com/${missing.full_name}`,
      liveUrl: trackedOverride?.liveUrl ?? isSafeHttpUrl(missing.homepage),
      videoUrl: isSafeHttpUrl(trackedOverride?.videoUrl),
      featured: overrides.featuredOverrides[id] ?? trackedOverride?.featured ?? false,
      githubRepoId: missing.id,
      repoName: missing.name,
      primaryLanguage: missing.language,
      topics: missing.topics ?? [],
      stars: missing.stargazers_count,
      forks: missing.forks_count,
      createdAt: missing.created_at,
      updatedAt: missing.updated_at,
      licenseName: missing.license?.spdx_id ?? null,
      isSyncedFromGitHub: true,
      isCurated: false,
      isFork: missing.fork,
      isArchived: missing.archived,
      sourceMissing: true,
    });
  }

  return {
    projects: [...mergedCurated, ...extraGitHubProjects],
    importedCount,
    updatedCount,
    missingCount: missingRepos.length,
    knownRepoIds: Array.from(matchedRepoIds),
  };
}

export function loadCachedSyncSnapshot(): GitHubSyncSnapshot | null {
  try {
    const raw = window.localStorage.getItem(SYNC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubSyncSnapshot;
    if (!parsed || !Array.isArray(parsed.repos) || !parsed.metadata) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedSyncSnapshot(snapshot: GitHubSyncSnapshot): void {
  try {
    window.localStorage.setItem(SYNC_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function isCacheFresh(lastSyncedAt: string | null, ttlMs = SYNC_INTERVAL_MS): boolean {
  if (!lastSyncedAt) return false;
  const ts = Date.parse(lastSyncedAt);
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts < ttlMs;
}

export function loadSyncSettings(): SyncFilterSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SYNC_SETTINGS;
    return { ...DEFAULT_SYNC_SETTINGS, ...(JSON.parse(raw) as Partial<SyncFilterSettings>) };
  } catch {
    return DEFAULT_SYNC_SETTINGS;
  }
}

export function saveSyncSettings(settings: SyncFilterSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProjectOverrides(): ProjectOverrides {
  try {
    const raw = window.localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return DEFAULT_OVERRIDES;
    const parsed = JSON.parse(raw) as Partial<ProjectOverrides>;
    return {
      hiddenProjectIds: Array.isArray(parsed.hiddenProjectIds) ? parsed.hiddenProjectIds : [],
      featuredOverrides: parsed.featuredOverrides ?? {},
      customDescriptions: parsed.customDescriptions ?? {},
    };
  } catch {
    return DEFAULT_OVERRIDES;
  }
}

export function saveProjectOverrides(overrides: ProjectOverrides): void {
  try {
    window.localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}
