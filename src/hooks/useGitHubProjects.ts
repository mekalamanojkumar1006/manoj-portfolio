import { useCallback, useEffect, useMemo, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { Project } from '../types/portfolio';
import {
  DEFAULT_OVERRIDES,
  DEFAULT_SYNC_SETTINGS,
  GitHubRepoRecord,
  GitHubSyncMetadata,
  ProjectOverrides,
  SyncFilterSettings,
  fetchAllGitHubRepos,
  isCacheFresh,
  loadCachedSyncSnapshot,
  loadProjectOverrides,
  loadSyncSettings,
  mergePortfolioProjects,
  saveCachedSyncSnapshot,
  saveProjectOverrides,
  saveSyncSettings,
} from '../services/githubSync';

const INITIAL_META: GitHubSyncMetadata = {
  status: 'idle',
  lastSyncedAt: null,
  importedCount: 0,
  updatedCount: 0,
  totalFetchedRepos: 0,
  etag: null,
  rateLimitResetAt: null,
  errorMessage: null,
};

export function useGitHubProjects() {
  const cached = useMemo(() => loadCachedSyncSnapshot(), []);

  const [repos, setRepos] = useState<GitHubRepoRecord[]>(() => cached?.repos ?? []);
  const [knownRepoIds, setKnownRepoIds] = useState<number[]>(() => cached?.knownRepoIds ?? []);
  const [settings, setSettings] = useState<SyncFilterSettings>(() => loadSyncSettings());
  const [overrides, setOverrides] = useState<ProjectOverrides>(() => loadProjectOverrides());
  const [syncMeta, setSyncMeta] = useState<GitHubSyncMetadata>(() =>
    cached
      ? {
          ...cached.metadata,
          status: cached.repos.length > 0 ? 'cached' : 'idle',
          errorMessage: null,
        }
      : INITIAL_META
  );

  const merged = useMemo(
    () => mergePortfolioProjects(PROJECTS, repos, knownRepoIds, settings, overrides),
    [repos, knownRepoIds, settings, overrides]
  );

  const visibleProjects = useMemo(() => {
    const hiddenSet = new Set(overrides.hiddenProjectIds);
    return merged.projects.filter((proj) => !hiddenSet.has(proj.id));
  }, [merged.projects, overrides.hiddenProjectIds]);

  const syncNow = useCallback(
    async (
      force = false
    ): Promise<{
      ok: boolean;
      importedCount: number;
      updatedCount: number;
      errorMessage?: string;
    }> => {
      if (syncMeta.status === 'syncing') {
        return { ok: false, importedCount: 0, updatedCount: 0 };
      }

      setSyncMeta((prev) => ({
        ...prev,
        status: 'syncing',
        errorMessage: null,
      }));

      try {
        const result = await fetchAllGitHubRepos({
          etag: force ? null : syncMeta.etag,
        });

        const nextRepos = result.notModified ? repos : result.repos;
        const mergeOutcome = mergePortfolioProjects(
          PROJECTS,
          nextRepos,
          knownRepoIds,
          settings,
          overrides
        );

        const nextMeta: GitHubSyncMetadata = {
          status: 'synced',
          lastSyncedAt: new Date().toISOString(),
          importedCount: result.notModified ? 0 : mergeOutcome.importedCount,
          updatedCount: result.notModified ? 0 : mergeOutcome.updatedCount,
          totalFetchedRepos: nextRepos.length,
          etag: result.etag ?? syncMeta.etag,
          rateLimitResetAt: result.rateLimitResetAt,
          errorMessage: null,
        };

        setRepos(nextRepos);
        setKnownRepoIds(mergeOutcome.knownRepoIds);
        setSyncMeta(nextMeta);

        saveCachedSyncSnapshot({
          repos: nextRepos,
          knownRepoIds: mergeOutcome.knownRepoIds,
          metadata: nextMeta,
        });

        return {
          ok: true,
          importedCount: nextMeta.importedCount,
          updatedCount: nextMeta.updatedCount,
        };
      } catch (err) {
        const typedErr = err as Error & { code?: string; rateLimitResetAt?: string | null };
        const isRateLimit = typedErr.code === 'RATE_LIMIT';
        const message =
          typedErr.message ||
          'Unable to reach GitHub right now. Showing curated and cached projects.';
        setSyncMeta((prev) => ({
          ...prev,
          status: isRateLimit ? 'rate_limited' : 'error',
          rateLimitResetAt: typedErr.rateLimitResetAt ?? prev.rateLimitResetAt,
          errorMessage: message,
        }));
        return {
          ok: false,
          importedCount: 0,
          updatedCount: 0,
          errorMessage: message,
        };
      }
    },
    [syncMeta.status, syncMeta.etag, repos, knownRepoIds, settings, overrides]
  );

  // Automatic initial refresh when cache is absent or expired
  useEffect(() => {
    if (!isCacheFresh(cached?.metadata.lastSyncedAt ?? null)) {
      void syncNow(false);
    }
    // Run once on mount based on initial cache freshness
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSettings = useCallback((patch: Partial<SyncFilterSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSyncSettings(next);
      return next;
    });
  }, []);

  const toggleHidden = useCallback((projectId: string) => {
    setOverrides((prev) => {
      const exists = prev.hiddenProjectIds.includes(projectId);
      const next: ProjectOverrides = {
        ...prev,
        hiddenProjectIds: exists
          ? prev.hiddenProjectIds.filter((id) => id !== projectId)
          : [...prev.hiddenProjectIds, projectId],
      };
      saveProjectOverrides(next);
      return next;
    });
  }, []);

  const toggleFeatured = useCallback((project: Project) => {
    setOverrides((prev) => {
      const current =
        prev.featuredOverrides[project.id] !== undefined
          ? prev.featuredOverrides[project.id]
          : Boolean(project.featured);
      const next: ProjectOverrides = {
        ...prev,
        featuredOverrides: {
          ...prev.featuredOverrides,
          [project.id]: !current,
        },
      };
      saveProjectOverrides(next);
      return next;
    });
  }, []);

  const updateCustomDescription = useCallback((projectId: string, description: string) => {
    setOverrides((prev) => {
      const nextDescriptions = { ...prev.customDescriptions };
      const trimmed = description.trim();
      if (trimmed) {
        nextDescriptions[projectId] = trimmed;
      } else {
        delete nextDescriptions[projectId];
      }
      const next: ProjectOverrides = {
        ...prev,
        customDescriptions: nextDescriptions,
      };
      saveProjectOverrides(next);
      return next;
    });
  }, []);

  const resetOverrides = useCallback(() => {
    setOverrides(DEFAULT_OVERRIDES);
    saveProjectOverrides(DEFAULT_OVERRIDES);
    setSettings(DEFAULT_SYNC_SETTINGS);
    saveSyncSettings(DEFAULT_SYNC_SETTINGS);
  }, []);

  return {
    visibleProjects,
    allProjects: merged.projects,
    syncMeta,
    settings,
    overrides,
    syncNow,
    updateSettings,
    toggleHidden,
    toggleFeatured,
    updateCustomDescription,
    resetOverrides,
  };
}
