import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { EASE_OUT_EXPO, EASE_IN_OUT_CUBIC } from '../../utils/motion';
import { useMotionPreference } from '../../context/MotionContext';
import {
  PORTFOLIO_SECTIONS,
  PortfolioSectionItem,
  getNextSectionDestination,
} from './sectionRegistry';

interface ScrollNextNavigationProps {
  sections?: readonly PortfolioSectionItem[];
  onNavigateRoute?: (route: string) => void;
}

/**
 * Scroll-for-Next-Page inspired navigation bar:
 * - Tracks current section passively in both scroll directions without hijacking scroll
 * - Shows numeric progress, smooth progress bar, and next-section / back-to-top CTA
 * - Emits a subtle, non-blocking transition sweep on explicit navigation
 */
export const ScrollNextNavigation: React.FC<ScrollNextNavigationProps> = ({
  sections = PORTFOLIO_SECTIONS,
  onNavigateRoute,
}) => {
  const { motionEnabled } = useMotionPreference();
  const [activeIndex, setActiveIndex] = useState(0);
  const [transitionBanner, setTransitionBanner] = useState<PortfolioSectionItem | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const veilTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const elements = sections
      .map((item, idx) => ({ idx, el: document.getElementById(item.id) }))
      .filter((item): item is { idx: number; el: HTMLElement } => item.el !== null);

    if (elements.length === 0) return;

    const indexById = new Map<string, number>();
    for (const item of elements) {
      indexById.set(item.el.id, item.idx);
    }

    const visibleRatios = new Map<string, number>();

    const updateActiveFromRatios = () => {
      // Fallback near very bottom of document so Contact always activates cleanly
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
      if (nearBottom) {
        setActiveIndex(sections.length - 1);
        return;
      }

      if (window.scrollY < 80) {
        setActiveIndex(0);
        return;
      }

      let bestId: string | null = null;
      let bestRatio = 0;

      visibleRatios.forEach((ratio, id) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      });

      if (bestId !== null) {
        const nextIdx = indexById.get(bestId);
        if (nextIdx !== undefined) {
          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(updateActiveFromRatios, 65);
      },
      {
        rootMargin: '-20% 0px -35% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach(({ el }) => observer.observe(el));

    return () => {
      observer.disconnect();
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      if (veilTimerRef.current !== null) {
        window.clearTimeout(veilTimerRef.current);
      }
    };
  }, [sections]);

  const current = sections[activeIndex] ?? sections[0];
  const { target, isFinalSection } = getNextSectionDestination(sections, activeIndex);
  const progressFraction = (activeIndex + 1) / Math.max(1, sections.length);

  const handleNavigate = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (target.route && onNavigateRoute) {
        e.preventDefault();
        onNavigateRoute(target.route);
        return;
      }

      e.preventDefault();
      if (motionEnabled) {
        setTransitionBanner(target);
        if (veilTimerRef.current !== null) {
          window.clearTimeout(veilTimerRef.current);
        }
        veilTimerRef.current = window.setTimeout(() => {
          setTransitionBanner(null);
        }, 620);
      }

      if (isFinalSection) {
        window.scrollTo({
          top: 0,
          behavior: motionEnabled ? 'smooth' : 'auto',
        });
        return;
      }

      const destEl = document.getElementById(target.id);
      if (destEl) {
        destEl.scrollIntoView({
          behavior: motionEnabled ? 'smooth' : 'auto',
          block: 'start',
        });
      }
    },
    [target, isFinalSection, motionEnabled, onNavigateRoute]
  );

  return (
    <>
      {/* Subtle non-blocking directional light veil during explicit chapter jump */}
      <AnimatePresence>
        {motionEnabled && transitionBanner && (
          <motion.div
            key={transitionBanner.id}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_IN_OUT_CUBIC }}
            className="fixed inset-x-0 top-14 z-30 flex justify-center pointer-events-none px-4"
          >
            <motion.div
              initial={{ y: -8, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="px-4 py-1.5 rounded-full bg-[#1A1724]/92 backdrop-blur-md border border-[#FF6B4A]/40 shadow-[0_8px_24px_rgba(255,107,74,0.2)] text-xs font-mono text-[#FBBF24] flex items-center gap-2"
            >
              <span className="text-[#FF6B4A] font-bold">{transitionBanner.number}</span>
              <span className="text-[#F8FAFC]">{transitionBanner.label}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-center section-aware Scroll for Next / Back to Top pill */}
      <nav
        aria-label="Section progression navigation"
        className="fixed bottom-5 left-4 sm:left-1/2 sm:-translate-x-1/2 z-30 max-w-[calc(100vw-5.75rem)] sm:max-w-md"
      >
        <a
          href={target.route ?? target.href}
          onClick={handleNavigate}
          aria-label={
            isFinalSection
              ? 'Scroll back to top (Home)'
              : `Scroll to next section: ${target.label}`
          }
          className="group relative flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#13111C]/90 hover:bg-[#1A1724] backdrop-blur-md border border-[#261E35] hover:border-[#FF6B4A]/50 shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
        >
          {/* Numeric Progress Counter */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono shrink-0">
            <span className="text-[#FF6B4A] font-bold">{current.number}</span>
            <span className="text-[#F8FAFC]/35">/</span>
            <span className="text-[#F8FAFC]/65">
              {String(sections.length).padStart(2, '0')}
            </span>
          </div>

          {/* Section Indicator & Target Label */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#F8FAFC] truncate">
              <span className="text-[#F8FAFC]/60 font-mono text-[11px] hidden sm:inline">
                {isFinalSection ? 'End of page ·' : 'Scroll next:'}
              </span>
              <span className="truncate font-semibold text-[#FBBF24] group-hover:text-[#FF6B4A] transition-colors">
                {isFinalSection ? 'Back to Top' : target.label}
              </span>
            </div>

            {/* Thin progress track */}
            <div className="mt-1 h-0.5 w-full bg-[#261E35] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] origin-left"
                animate={{ scaleX: progressFraction }}
                transition={{
                  duration: motionEnabled ? 0.32 : 0,
                  ease: EASE_OUT_EXPO,
                }}
              />
            </div>
          </div>

          {/* Animated directional cue */}
          <span className="w-7 h-7 rounded-xl bg-[#261E35] group-hover:bg-linear-to-tr group-hover:from-[#FF6B4A] group-hover:to-[#F59E0B] text-[#FBBF24] group-hover:text-[#0D0B12] flex items-center justify-center shrink-0 transition-colors">
            {isFinalSection ? (
              <ArrowUp className="w-3.5 h-3.5" />
            ) : motionEnabled ? (
              <motion.span
                animate={{ y: [0, 2.5, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </motion.span>
            ) : (
              <ArrowDown className="w-3.5 h-3.5" />
            )}
          </span>
        </a>
      </nav>
    </>
  );
};
