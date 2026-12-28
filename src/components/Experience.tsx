import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Building, Award, GraduationCap, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { EXPERIENCE_ITEMS } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { EASE_IN_OUT_CUBIC, EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import { isSafeHttpUrl } from '../services/githubSync';
import {
  SplitFlapText,
  MaskRiseText,
  OutlineToFillText,
  WordStaggerText,
  VariableWeightText,
  ScrambleDecodeText,
  ScrollRevealText,
  MarkerHighlightText,
} from './text-animations';

export const Experience: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="experience" className="relative z-10 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Interactive Trigger Card with Button */}
        <div className="max-w-3xl mx-auto text-center">
          <TiltCard3D className="bg-[#1A1724]/80 p-5 sm:p-10 border border-[#261E35] hover:border-[#FF6B4A]/50 relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute -inset-1 rounded-3xl bg-linear-to-r from-[#FF6B4A]/10 via-[#F59E0B]/10 to-[#261E35]/20 blur-xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-xs font-mono text-[#FBBF24]">
                <Briefcase className="w-3.5 h-3.5" />
                <SplitFlapText text="EXPERIENCE & MILESTONES" />
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] tracking-tight">
                <MaskRiseText text="Internships &" />{' '}
                <OutlineToFillText text="Achievements" />
              </h2>

              <p className="text-sm sm:text-base text-[#F8FAFC]/75 max-w-xl mx-auto leading-relaxed">
                <WordStaggerText text="Explore practical industry internships (Cognifyz Technologies, YuvaIntern / Henry Harvin), Smart India Hackathon highlights, and academic milestones at CUTM." />
              </p>

              {/* Toggle Button: Gradient from #FF6B4A to #F59E0B with #0D0B12 text */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  className="max-w-full px-5 sm:px-8 py-3.5 rounded-2xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] hover:from-[#FF6B4A] hover:to-[#FB923C] text-[#0D0B12] font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-lg shadow-[#FF6B4A]/25 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
                  aria-expanded={isOpen}
                  aria-controls="experience-timeline"
                >
                  <Briefcase className="w-4 h-4 text-[#0D0B12]" />
                  <span>
                    {isOpen ? 'Hide Timeline & Milestones' : 'View Internships & Achievements'}
                  </span>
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

        {/* Expandable Glowing Timeline */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="experience-timeline"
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
              <div className="relative max-w-4xl mx-auto pt-6">
                {/* Glowing central vertical timeline bar */}
                <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-linear-to-b from-[#FF6B4A] via-[#F59E0B] to-[#261E35] opacity-40 shadow-[0_0_12px_rgba(255,107,74,0.4)]" />

                <div className="space-y-12">
                  {EXPERIENCE_ITEMS.map((item, index) => {
                    const isEven = index % 2 === 0;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: cappedStagger(index, 0.06, 0.24),
                          ease: EASE_OUT_EXPO,
                        }}
                        className={`relative flex flex-col sm:flex-row items-start ${
                          isEven ? 'sm:flex-row-reverse' : ''
                        }`}
                      >
                        {/* Timeline center node */}
                        <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#0D0B12] border-2 border-[#FF6B4A] flex items-center justify-center shadow-[0_0_15px_rgba(255,107,74,0.5)] z-20">
                          {item.type === 'education' ? (
                            <GraduationCap className="w-4 h-4 text-[#F59E0B]" />
                          ) : item.type === 'hackathon' ? (
                            <Award className="w-4 h-4 text-[#FBBF24]" />
                          ) : (
                            <Briefcase className="w-4 h-4 text-[#FF6B4A]" />
                          )}
                        </div>

                        {/* Spacer for 2-column alignment */}
                        <div className="hidden sm:block w-1/2" />

                        {/* Content Card Container */}
                        <div className="w-full sm:w-1/2 pl-10 sm:pl-8 sm:pr-8">
                          <TiltCard3D
                            className="bg-[#1A1724]/75 p-4 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50"
                            glowColor={
                              item.type === 'education'
                                ? 'rgba(245, 158, 11, 0.2)'
                                : item.type === 'hackathon'
                                ? 'rgba(251, 191, 36, 0.2)'
                                : 'rgba(255, 107, 74, 0.2)'
                            }
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              {/* Period tag with #261E35 bg and #FBBF24 */}
                              <span className="text-xs font-mono px-3 py-0.5 rounded-full bg-[#261E35] text-[#FBBF24] border border-[#F59E0B]/30">
                                {item.period}
                              </span>
                              <span className="text-[11px] font-mono uppercase text-[#F8FAFC]/65">
                                {item.type}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-[#F8FAFC] mt-1">
                              <VariableWeightText text={item.role} />
                            </h3>

                            <div className="flex items-center gap-1.5 text-sm font-medium text-[#F8FAFC]/80 mt-1 mb-4">
                              <Building className="w-4 h-4 text-[#FF6B4A] shrink-0" />
                              <ScrambleDecodeText text={item.company} />
                            </div>

                            <ul className="space-y-2 mb-5">
                              {item.description.map((desc, dIdx) => (
                                <li key={dIdx} className="text-xs sm:text-sm text-[#F8FAFC]/80 leading-relaxed flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B4A] mt-2 shrink-0" />
                                  {dIdx === 0 ? (
                                    <ScrollRevealText text={desc} />
                                  ) : (
                                    <MarkerHighlightText text={desc} tone="amber" className="px-0.5" />
                                  )}
                                </li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#261E35]">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#261E35] border border-[#F59E0B]/20 text-[#FBBF24]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            {(() => {
                              const safeCertUrl = isSafeHttpUrl(item.certificateUrl);
                              return safeCertUrl ? (
                                <div className="mt-3 pt-3 border-t border-[#261E35]/80">
                                  <a
                                    href={safeCertUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl bg-[#261E35] hover:bg-[#FF6B4A]/20 border border-[#F59E0B]/30 hover:border-[#FF6B4A] text-xs font-mono text-[#FBBF24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[#FF6B4A]" />
                                    <span>View Certificate Post</span>
                                  </a>
                                </div>
                              ) : null;
                            })()}
                          </TiltCard3D>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};
