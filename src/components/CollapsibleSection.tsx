import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, LucideIcon } from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { EASE_IN_OUT_CUBIC } from '../utils/motion';
import { SplitFlapText, MaskRiseText, OutlineToFillText, WordStaggerText } from './text-animations';

interface CollapsibleSectionProps {
  id: string;
  contentId: string;
  badgeLabel: string;
  badgeIcon: LucideIcon;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  expandLabel: string;
  collapseLabel: string;
  children: React.ReactNode;
}

/**
 * Renders an Experience-style interactive preview card that expands on click
 * to reveal the full section grid with smooth Framer Motion height transitions.
 */
export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  id,
  contentId,
  badgeLabel,
  badgeIcon: BadgeIcon,
  titlePrefix,
  titleHighlight,
  description,
  expandLabel,
  collapseLabel,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id={id} className="relative z-10 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <TiltCard3D className="bg-[#1A1724]/80 p-5 sm:p-10 border border-[#261E35] hover:border-[#FF6B4A]/50 relative overflow-hidden">
            <div className="absolute -inset-1 rounded-3xl bg-linear-to-r from-[#FF6B4A]/10 via-[#F59E0B]/10 to-[#261E35]/20 blur-xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-xs font-mono text-[#FBBF24]">
                <BadgeIcon className="w-3.5 h-3.5" />
                <SplitFlapText text={badgeLabel} />
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] tracking-tight">
                <MaskRiseText text={titlePrefix} />{' '}
                <OutlineToFillText text={titleHighlight} />
              </h2>

              <p className="text-sm sm:text-base text-[#F8FAFC]/75 max-w-xl mx-auto leading-relaxed">
                <WordStaggerText text={description} />
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  className="max-w-full px-5 sm:px-8 py-3.5 rounded-2xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] hover:from-[#FF6B4A] hover:to-[#FB923C] text-[#0D0B12] font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#FF6B4A]/25 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                >
                  <BadgeIcon className="w-4 h-4 text-[#0D0B12]" />
                  <span>{isOpen ? collapseLabel : expandLabel}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#0D0B12]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#0D0B12]" />
                  )}
                </button>
              </div>
            </div>
          </TiltCard3D>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id={contentId}
              initial={{ opacity: 0, height: 0 }}
              animate={{
                opacity: 1,
                height: 'auto',
                transition: { duration: 0.45, ease: EASE_IN_OUT_CUBIC },
              }}
              exit={{
                opacity: 0,
                height: 0,
                transition: { duration: 0.3, ease: EASE_IN_OUT_CUBIC },
              }}
              className="overflow-hidden mt-10 pb-6"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
