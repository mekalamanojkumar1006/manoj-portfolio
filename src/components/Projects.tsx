import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FolderGit2,
  Github,
  ExternalLink,
  Video,
  Search,
  X,
  RotateCcw,
  RefreshCw,
  Star,
  GitFork,
  SlidersHorizontal,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { Project } from '../types/portfolio';
import { TiltCard3D } from './TiltCard3D';
import { CollapsibleSection } from './CollapsibleSection';
import { EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import {
  NumberCountUpText,
  RGBGlitchText,
  ScrollRevealText,
  SquiggleUnderlineText,
} from './text-animations';
import { useGitHubProjects } from '../hooks/useGitHubProjects';
import { useToast } from '../context/ToastContext';
import { isSafeHttpUrl } from '../services/githubSync';

const CATEGORIES = [
  'All',
  'Featured',
  'AI & ML',
  'Full-Stack & Web',
  'Data & Optimization',
  'Mobile & Apps',
] as const;

function formatSyncTimestamp(iso: string | null): string {
  if (!iso) return 'Not synced yet';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatRepoDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export const Projects: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [manageOpen, setManageOpen] = useState(false);
  const { showToast } = useToast();

  const {
    visibleProjects,
    allProjects,
    syncMeta,
    settings,
    overrides,
    syncNow,
    updateSettings,
    toggleHidden,
    toggleFeatured,
    resetOverrides,
  } = useGitHubProjects();

  const filteredProjects = useMemo(() => {
    return visibleProjects.filter((proj: Project) => {
      const matchesCategory =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Featured'
          ? Boolean(proj.featured)
          : proj.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        (proj.primaryLanguage ?? '').toLowerCase().includes(q) ||
        proj.techStack.some((tech) => tech.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [visibleProjects, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleManualSync = async () => {
    const res = await syncNow(true);
    if (res.ok) {
      showToast(
        `GitHub synced (${res.importedCount} new, ${res.updatedCount} updated).`,
        'success'
      );
    } else if (res.errorMessage) {
      showToast(res.errorMessage, 'error');
    }
  };

  const hiddenCount = overrides.hiddenProjectIds.length;
  const isSyncing = syncMeta.status === 'syncing';

  return (
    <CollapsibleSection
      id="projects"
      contentId="projects-showcase"
      badgeLabel="PORTFOLIO CODEBASE"
      badgeIcon={FolderGit2}
      titlePrefix="Featured"
      titleHighlight="Projects"
      description={`Explore ${visibleProjects.length} practical projects spanning AI models, full-stack applications, data optimization engines, and GitHub-synced builds.`}
      expandLabel="View Featured Projects"
      collapseLabel="Hide Featured Projects"
    >
      {/* Compact GitHub Sync Status & Management Strip */}
      <div className="mb-6 rounded-2xl bg-[#13111C]/90 border border-[#261E35] p-3.5 sm:px-5 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 text-[#F8FAFC]">
              {syncMeta.status === 'synced' || syncMeta.status === 'snapshot' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : syncMeta.status === 'error' || syncMeta.status === 'rate_limited' ? (
                <AlertCircle className="w-3.5 h-3.5 text-[#FF6B4A]" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-[#FBBF24]" />
              )}
              <span>
                GitHub Sync:{' '}
                <strong className="text-[#FBBF24] capitalize">
                  {syncMeta.status === 'snapshot'
                    ? 'Scheduled Snapshot'
                    : syncMeta.status.replace('_', ' ')}
                </strong>
              </span>
            </span>

            <span className="text-[#F8FAFC]/65">
              Last Sync: <span className="text-[#F8FAFC]">{formatSyncTimestamp(syncMeta.lastSyncedAt)}</span>
            </span>

            <span className="text-[#F8FAFC]/65">
              Imported: <span className="text-[#FF6B4A] font-semibold">{syncMeta.importedCount}</span>
            </span>

            <span className="text-[#F8FAFC]/65">
              Updated: <span className="text-[#FBBF24] font-semibold">{syncMeta.updatedCount}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="px-3.5 py-2 sm:px-3 sm:py-1.5 min-h-9 sm:min-h-0 rounded-xl bg-[#261E35] hover:bg-[#FF6B4A]/20 border border-[#F59E0B]/30 hover:border-[#FF6B4A] text-xs font-mono text-[#FBBF24] inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Refreshing...' : 'Refresh GitHub'}</span>
            </button>

            <button
              type="button"
              onClick={() => setManageOpen((v) => !v)}
              aria-expanded={manageOpen}
              className={`px-3.5 py-2 sm:px-3 sm:py-1.5 min-h-9 sm:min-h-0 rounded-xl border text-xs font-mono inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                manageOpen
                  ? 'bg-[#261E35] text-[#FF6B4A] border-[#FF6B4A]/50'
                  : 'bg-[#1A1724] text-[#F8FAFC]/80 border-[#261E35] hover:border-[#FF6B4A]/40'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manage{hiddenCount > 0 ? ` (${hiddenCount} hidden)` : ''}</span>
            </button>
          </div>
        </div>

        {syncMeta.errorMessage && (
          <p role="alert" className="text-xs font-mono text-[#FF6B4A]">
            {syncMeta.errorMessage}
          </p>
        )}

        {/* Smallest Suitable Management Drawer (filters, visibility, featured overrides) */}
        {manageOpen && (
          <div className="pt-3 border-t border-[#261E35] space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-[#F8FAFC]/85 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.excludeForks}
                    onChange={(e) => updateSettings({ excludeForks: e.target.checked })}
                    className="accent-[#FF6B4A] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  />
                  <span>Exclude forks</span>
                </label>
                <label className="inline-flex items-center gap-2 text-[#F8FAFC]/85 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.excludeArchived}
                    onChange={(e) => updateSettings({ excludeArchived: e.target.checked })}
                    className="accent-[#FF6B4A] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  />
                  <span>Exclude archived</span>
                </label>
                <label className="inline-flex items-center gap-2 text-[#F8FAFC]/85 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.excludeEmpty}
                    onChange={(e) => updateSettings({ excludeEmpty: e.target.checked })}
                    className="accent-[#FF6B4A] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  />
                  <span>Exclude empty repos</span>
                </label>
              </div>

              <button
                type="button"
                onClick={resetOverrides}
                className="text-[11px] font-mono text-[#FBBF24] hover:text-[#FF6B4A] rounded px-2.5 py-2 sm:px-1.5 sm:py-0.5 min-h-9 sm:min-h-0 inline-flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              >
                Reset local overrides
              </button>
            </div>

            <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
              {allProjects.map((proj) => {
                const isHidden = overrides.hiddenProjectIds.includes(proj.id);
                return (
                  <div
                    key={proj.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0D0B12] border border-[#261E35]"
                  >
                    <span className={`truncate font-mono text-[11px] ${isHidden ? 'text-[#F8FAFC]/65 line-through' : 'text-[#F8FAFC]/90'}`}>
                      {proj.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(proj)}
                        title={proj.featured ? 'Remove Featured' : 'Mark Featured'}
                        aria-label={`Toggle featured for ${proj.title}`}
                        className={`p-2 sm:p-1 min-w-9 min-h-9 sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                          proj.featured ? 'text-[#FBBF24]' : 'text-[#F8FAFC]/60 hover:text-[#FBBF24]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={proj.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHidden(proj.id)}
                        title={isHidden ? 'Show Project' : 'Hide Project'}
                        aria-label={`${isHidden ? 'Show' : 'Hide'} ${proj.title}`}
                        className={`p-2 sm:p-1 min-w-9 min-h-9 sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                          isHidden ? 'text-[#FF6B4A]' : 'text-[#F8FAFC]/75 hover:text-[#FF6B4A]'
                        }`}
                      >
                        {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-[#F8FAFC]/70">
              Visibility, featured choices, and GitHub cache persist in your browser&apos;s localStorage without overwriting curated repository entries.
            </p>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
        {/* Category Tabs with #1A1724 secondary button styling & Coral active */}
        <div
          className="flex flex-wrap gap-2 justify-center"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                  isSelected
                    ? 'bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] text-[#0D0B12] font-bold border-transparent shadow-lg shadow-[#FF6B4A]/25'
                    : 'bg-[#1A1724] text-[#F8FAFC]/80 border-[#261E35] hover:border-[#FF6B4A]/40 hover:text-[#F8FAFC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Count */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <span className="shrink-0 px-3 py-2 rounded-xl bg-[#1A1724] border border-[#261E35] text-xs font-mono text-[#FBBF24]">
            <NumberCountUpText target={filteredProjects.length} /> / {visibleProjects.length}
          </span>
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-[#FBBF24] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search projects by title or technology"
              placeholder="Search tech or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-[#1A1724] border border-[#261E35] focus:border-[#FF6B4A] text-[#F8FAFC] placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]/40 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                title="Clear search"
                aria-label="Clear search query"
                className="p-1 rounded-md text-[#F8FAFC]/60 hover:text-[#FF6B4A] absolute right-2 top-1/2 -translate-y-1/2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Projects Grid: Exactly 3 Columns with Aligned Bottom Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredProjects.map((project: Project, idx: number) => {
          const updatedLabel = formatRepoDate(project.updatedAt);

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: cappedStagger(idx, 0.04, 0.24),
                ease: EASE_OUT_EXPO,
              }}
              data-project-category={project.category}
              className="h-full flex"
            >
              <TiltCard3D className="w-full h-full bg-[#1A1724]/80 p-4 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between group">
                {/* Top content area */}
                <div className="flex-1 flex flex-col">
                  {/* Card Header & Category Badge + GitHub Stats */}
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-[#FBBF24]">
                      {project.category}
                    </span>

                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {project.primaryLanguage && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0D0B12] border border-[#261E35] text-[#F8FAFC]/80">
                          {project.primaryLanguage}
                        </span>
                      )}
                      {project.stars !== undefined && (
                        <span
                          title={`${project.stars} stars`}
                          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#0D0B12] border border-[#261E35] text-[#FBBF24]"
                        >
                          <Star className="w-2.5 h-2.5" />
                          {project.stars}
                        </span>
                      )}
                      {project.forks !== undefined && project.forks > 0 && (
                        <span
                          title={`${project.forks} forks`}
                          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#0D0B12] border border-[#261E35] text-[#F8FAFC]/70"
                        >
                          <GitFork className="w-2.5 h-2.5" />
                          {project.forks}
                        </span>
                      )}
                      {project.featured && (
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF6B4A] bg-[#261E35] border border-[#FF6B4A]/40 px-2 py-0.5 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Optional Custom Project Preview Image */}
                  {(() => {
                    const safeImg = project.imageUrl?.startsWith('/')
                      ? project.imageUrl
                      : isSafeHttpUrl(project.imageUrl);
                    return safeImg ? (
                      <div className="mb-3 rounded-xl overflow-hidden border border-[#261E35] bg-[#0D0B12] aspect-16/10">
                        <img
                          src={safeImg}
                          alt={project.title}
                          width={640}
                          height={400}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null;
                  })()}

                  {/* Title */}
                  <h3 className="text-lg font-bold text-[#F8FAFC] group-hover:text-[#FF6B4A] transition-colors mb-2 sm:min-h-13 line-clamp-2">
                    <RGBGlitchText text={project.title} />
                  </h3>

                  {/* Description (curated or real GitHub description — never fabricated) */}
                  <p className="text-xs sm:text-sm text-[#F8FAFC]/80 leading-relaxed mb-4 flex-1">
                    {project.description ? (
                      <ScrollRevealText text={project.description} />
                    ) : (
                      <span className="italic text-[#F8FAFC]/70">
                        No repository description provided on GitHub.
                      </span>
                    )}
                  </p>

                  {/* Tech Stack Tags with #261E35 and #FBBF24 text */}
                  <div className="flex flex-wrap gap-1.5 mb-4 pt-3 border-t border-[#261E35] sm:min-h-14 content-start">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#261E35] text-[#FBBF24] border border-[#F59E0B]/20 h-fit"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {updatedLabel && (
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#F8FAFC]/70 pb-2">
                      <span>Updated {updatedLabel}</span>
                      {project.licenseName && <span>{project.licenseName}</span>}
                    </div>
                  )}
                </div>

                {/* Actions: Always perfectly pinned to bottom in a straight row */}
                <div className="pt-2 border-t border-[#261E35] mt-auto">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full">
                    {/* Secondary Action: #1A1724 with #F8FAFC text */}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-32 py-2.5 px-3 rounded-xl bg-[#1A1724] hover:bg-[#261E35] border border-[#261E35] hover:border-[#FF6B4A] text-xs font-mono text-[#F8FAFC] hover:text-[#FF6B4A] flex items-center justify-center gap-2 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                    >
                      <Github className="w-4 h-4 text-[#FF6B4A]" />
                      <SquiggleUnderlineText text="Source Code" strokeColor="#FF6B4A" />
                    </a>

                    {project.videoUrl && isSafeHttpUrl(project.videoUrl) && (
                      <a
                        href={isSafeHttpUrl(project.videoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-xl bg-[#261E35] hover:bg-[#FF6B4A]/20 border border-[#F59E0B]/30 hover:border-[#FF6B4A] text-[#FBBF24] font-bold text-xs font-mono flex items-center justify-center gap-1.5 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                      >
                        <Video className="w-3.5 h-3.5 text-[#FF6B4A]" />
                        <span>Video</span>
                      </a>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] text-[#0D0B12] font-bold text-xs font-mono flex items-center justify-center gap-1.5 shadow-md shadow-[#FF6B4A]/25 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Demo</span>
                      </a>
                    )}
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>
          );
        })}
      </div>

      {/* Polished Empty State */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-14 px-6 rounded-2xl bg-[#1A1724]/60 border border-[#261E35] max-w-md mx-auto mt-6 space-y-4">
          <p className="text-[#F8FAFC]/80 text-sm">
            No projects match{' '}
            <span className="font-mono text-[#FBBF24]">{searchQuery || selectedCategory}</span>.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#261E35] border border-[#FF6B4A]/40 text-xs font-mono text-[#FF6B4A] hover:bg-[#FF6B4A] hover:text-[#0D0B12] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}
    </CollapsibleSection>
  );
};
