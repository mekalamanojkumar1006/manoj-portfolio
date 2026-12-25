import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Hash,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { CollapsibleSection } from './CollapsibleSection';
import { EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import { ScrambleDecodeText, MaskRiseText, MarkerHighlightText } from './text-animations';
import { isSafeHttpUrl } from '../services/githubSync';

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
        {CERTIFICATIONS.map((cert, index) => {
          const safeVerifyUrl = isSafeHttpUrl(cert.verifyUrl);
          const safeDocumentUrl = isSafeHttpUrl(cert.documentUrl);
          const safeImageUrl = isSafeHttpUrl(cert.imageUrl);

          return (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: cappedStagger(index, 0.05, 0.25),
                ease: EASE_OUT_EXPO,
              }}
            >
              <TiltCard3D className="h-full bg-[#1A1724]/80 p-5 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>

                    {cert.issueDate && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#0D0B12] border border-[#261E35] text-[#F8FAFC]/70">
                        <Calendar className="w-3 h-3 text-[#F59E0B]" />
                        <span>{cert.issueDate}</span>
                      </span>
                    )}
                  </div>

                  {safeImageUrl && (
                    <div className="mb-3 rounded-xl overflow-hidden border border-[#261E35] bg-[#0D0B12] aspect-16/10">
                      <img
                        src={safeImageUrl}
                        alt={`${cert.title} certificate`}
                        width={640}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block mb-1">
                    <ScrambleDecodeText text={cert.issuer} />
                  </span>

                  <h3 className="text-base font-bold text-[#F8FAFC] mb-2 leading-snug">
                    <MaskRiseText text={cert.title} />
                  </h3>

                  {cert.credentialId && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-mono text-[#F8FAFC]/60 mb-3 break-all">
                      <Hash className="w-3 h-3 text-[#FF6B4A] shrink-0" />
                      <span>ID: {cert.credentialId}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#261E35] space-y-2 mt-2">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-[#F8FAFC]/60 block mb-1">
                      Competencies:
                    </span>
                    {cert.skillsLearned.map((skill, sIdx) => (
                      <div key={skill} className="flex items-center gap-1.5 text-xs text-[#F8FAFC]/80 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0" />
                        {sIdx === 0 ? (
                          <MarkerHighlightText text={skill} tone="coral" className="min-w-0 truncate" />
                        ) : (
                          <span className="min-w-0 truncate">{skill}</span>
                        )}
                      </div>
                    ))}
                  </div>

                  {(safeVerifyUrl || safeDocumentUrl) && (
                    <div className="pt-2.5 border-t border-[#261E35]/80 flex flex-wrap gap-2">
                      {safeVerifyUrl && (
                        <a
                          href={safeVerifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-2.5 sm:py-1.5 min-h-9 sm:min-h-0 rounded-lg bg-[#261E35] hover:bg-[#FF6B4A]/20 border border-[#F59E0B]/30 hover:border-[#FF6B4A] text-[11px] font-mono text-[#FBBF24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Verify</span>
                        </a>
                      )}
                      {safeDocumentUrl && (
                        <a
                          href={safeDocumentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-2.5 sm:py-1.5 min-h-9 sm:min-h-0 rounded-lg bg-[#0D0B12] hover:bg-[#261E35] border border-[#261E35] hover:border-[#FF6B4A] text-[11px] font-mono text-[#F8FAFC]/85 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                        >
                          <FileText className="w-3 h-3 text-[#FF6B4A]" />
                          <span>Document</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </TiltCard3D>
            </motion.div>
          );
        })}
      </div>
    </CollapsibleSection>
  );
};
