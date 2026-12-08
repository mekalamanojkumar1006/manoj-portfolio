import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  loadStaticSnapshot,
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
  missingCount: 0,
  totalFetchedRepos: 0,
  etag: null,
  rateLimitResetAt: null,
  errorMessage: null,
};

export function useGitHubProjects() {
  const cached = useMemo(() => loadCachedSyncSnapshot(), []);

  const [repos, setRepos] = useState<GitHubRepoRecord[]>(() => cached?.repos ?? []);
  const [missingRepos, setMissingRepos] = useState<GitHubRepoRecord[]>(
    () => cached?.missingRepos ?? []
  );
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

  const syncingRef = useRef(false);

  const merged = useMemo(
    () =>
      mergePortfolioProjects(
        PROJECTS,
        repos,
        knownRepoIds,
        settings,
        overrides,
        missingRepos
      ),
    [repos, knownRepoIds, settings, overrides, missingRepos]
  );

  // Exclude user-hidden projects AND auto-hide missing non-curated repos from public grid
  const visibleProjects = useMemo(() => {
    const hiddenSet = new Set(overrides.hiddenProjectIds);
    return merged.projects.filter(
      (proj) => !hiddenSet.has(proj.id) && !(proj.sourceMissing && !proj.isCurated)
    );
  }, [merged.projects, overrides.hiddenProjectIds]);

  const syncNow = useCallback(
    async (
      force = false,
      seedRepos?: GitHubRepoRecord[],
      seedMissing?: GitHubRepoRecord[]
    ): Promise<{
      ok: boolean;
      importedCount: number;
      updatedCount: number;
      errorMessage?: string;
    }> => {
      if (syncingRef.current) {
        return { ok: false, importedCount: 0, updatedCount: 0 };
      }

      syncingRef.current = true;
      setSyncMeta((prev) => ({
        ...prev,
        status: 'syncing',
        errorMessage: null,
      }));

      try {
        const result = await fetchAllGitHubRepos({
          etag: force ? null : syncMeta.etag,
        });

        const baseRepos = seedRepos ?? repos;
        const baseMissing = seedMissing ?? missingRepos;
        const nextRepos = result.notModified ? baseRepos : result.repos;

        // Detect repos missing from a complete live response without deleting curated copy
        const activeIds = new Set(nextRepos.map((r) => r.id));
        const nextMissing = result.notModified
          ? baseMissing
          : [
              ...baseMissing.filter((m) => !activeIds.has(m.id)),
              ...baseRepos
                .filter((prev) => !activeIds.has(prev.id))
                .map((prev) => ({
                  ...prev,
                  sourceStatus: 'missing' as const,
                  missingSince: prev.missingSince ?? new Date().toISOString(),
                })),
            ];

        const mergeOutcome = mergePortfolioProjects(
          PROJECTS,
          nextRepos,
          knownRepoIds,
          settings,
          overrides,
          nextMissing
        );

        const nextMeta: GitHubSyncMetadata = {
          status: 'synced',
          lastSyncedAt: new Date().toISOString(),
          importedCount: result.notModified ? 0 : mergeOutcome.importedCount,
          updatedCount: result.notModified ? 0 : mergeOutcome.updatedCount,
          missingCount: nextMissing.length,
          totalFetchedRepos: nextRepos.length,
          etag: result.etag ?? syncMeta.etag,
          rateLimitResetAt: result.rateLimitResetAt,
          errorMessage: null,
        };

        setRepos(nextRepos);
        setMissingRepos(nextMissing);
        setKnownRepoIds(mergeOutcome.knownRepoIds);
        setSyncMeta(nextMeta);

        saveCachedSyncSnapshot({
          repos: nextRepos,
          missingRepos: nextMissing,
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
          'Unable to reach GitHub right now. Showing snapshot and curated projects.';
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
      } finally {
        syncingRef.current = false;
      }
    },
    [syncMeta.etag, repos, missingRepos, knownRepoIds, settings, overrides]
  );

  // Hydrate from scheduled static /data/github-sync.json first; refresh on visit if > 6 hours old
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const staticSnapshot = await loadStaticSnapshot();
      if (cancelled) return;

      let newestTimestamp = cached?.metadata.lastSyncedAt ?? null;
      let activeRepos = cached?.repos ?? [];
      let activeMissing = cached?.missingRepos ?? [];

      if (staticSnapshot) {
        const staticTs = Date.parse(staticSnapshot.generatedAt);
        const cachedTs = newestTimestamp ? Date.parse(newestTimestamp) : 0;

        if (!cached || staticTs >= cachedTs || activeRepos.length === 0) {
          activeRepos = staticSnapshot.repositories;
          activeMissing = staticSnapshot.missingRepositories ?? [];
          newestTimestamp = staticSnapshot.generatedAt;

          const snapIds = activeRepos.map((r) => r.id);
          setRepos(activeRepos);
          setMissingRepos(activeMissing);
          setKnownRepoIds(snapIds);
          setSyncMeta({
            status: 'snapshot',
            lastSyncedAt: staticSnapshot.generatedAt,
            importedCount: staticSnapshot.stats?.addedCount ?? 0,
            updatedCount: staticSnapshot.stats?.updatedCount ?? activeRepos.length,
            missingCount: activeMissing.length,
            totalFetchedRepos: activeRepos.length,
            etag: cached?.metadata.etag ?? null,
            rateLimitResetAt: null,
            errorMessage: null,
          });
        }
      }

      // Automatic refresh-on-visit when last snapshot/cache sync is older than 6 hours
      if (!isCacheFresh(newestTimestamp)) {
        await syncNow(false, activeRepos, activeMissing);
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
    // Run initial hydration once on mount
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
