import React from 'react';
import { motion } from 'framer-motion';
import { Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { CollapsibleSection } from './CollapsibleSection';
import { EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import { ScrambleDecodeText, MaskRiseText, MarkerHighlightText } from './text-animations';

export const Certifications: React.FC = () => {
  return (
    <CollapsibleSection
      id="certifications"
      contentId="certifications-grid"
      badgeLabel="CONTINUOUS LEARNING"
      badgeIcon={Award}
      titlePrefix="Licenses &"
      titleHighlight="Certifications"
      description="Industry credentials and coursework across Data Science, LLM APIs, Cloud Security, Algorithms, and Cyber Simulations."
      expandLabel="View Licenses & Certifications"
      collapseLabel="Hide Licenses & Certifications"
    >
      {/* Certifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {CERTIFICATIONS.map((cert, index) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: cappedStagger(index, 0.05, 0.25), ease: EASE_OUT_EXPO }}
          >
            <TiltCard3D className="h-full bg-[#1A1724]/80 p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>

                <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block mb-1">
                  <ScrambleDecodeText text={cert.issuer} />
                </span>

                <h3 className="text-base font-bold text-[#F8FAFC] mb-4 leading-snug">
                  <MaskRiseText text={cert.title} />
                </h3>
              </div>

              <div className="pt-3 border-t border-[#261E35] space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-[#F8FAFC]/60 block mb-1">
                  Competencies:
                </span>
                {cert.skillsLearned.map((skill, sIdx) => (
                  <div key={skill} className="flex items-center gap-1.5 text-xs text-[#F8FAFC]/80">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0" />
                    {sIdx === 0 ? (
                      <MarkerHighlightText text={skill} tone="coral" className="truncate" />
                    ) : (
                      <span className="truncate">{skill}</span>
                    )}
                  </div>
                ))}
              </div>
            </TiltCard3D>
          </motion.div>
        ))}
      </div>
    </CollapsibleSection>
  );
};
