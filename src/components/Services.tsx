import React from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, Layers, Monitor, ServerCog, BrainCircuit, BarChart3, DatabaseBackup, Check, LucideIcon 
} from 'lucide-react';
import { SERVICES } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { CollapsibleSection } from './CollapsibleSection';
import { EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import { VariableWeightText, ScrollRevealText, MarkerHighlightText } from './text-animations';

const serviceIconMap: Record<string, LucideIcon> = {
  Layers,
  Monitor,
  ServerCog,
  BrainCircuit,
  BarChart3,
  DatabaseBackup
};

export const Services: React.FC = () => {
  return (
    <CollapsibleSection
      id="services"
      contentId="services-grid"
      badgeLabel="SOLUTIONS & EXPERTISE"
      badgeIcon={Briefcase}
      titlePrefix="Services &"
      titleHighlight="Capabilities"
      description="Technical offerings delivering end-to-end software, intelligent algorithms, and reliable digital systems."
      expandLabel="View Services & Capabilities"
      collapseLabel="Hide Services & Capabilities"
    >
      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service, index) => {
          const IconComponent = serviceIconMap[service.icon] || Layers;

          return (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: cappedStagger(index, 0.055, 0.28), ease: EASE_OUT_EXPO }}
            >
              <TiltCard3D className="h-full bg-[#1A1724]/80 p-5 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30 flex items-center justify-center mb-5">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <h3 className="text-lg font-bold text-[#F8FAFC] mb-2">
                    <VariableWeightText text={service.title} />
                  </h3>

                  <p className="text-xs sm:text-sm text-[#F8FAFC]/75 leading-relaxed mb-6">
                    <ScrollRevealText text={service.description} />
                  </p>
                </div>

                <div className="pt-4 border-t border-[#261E35] space-y-2">
                  <span className="text-[11px] font-mono text-[#FBBF24] uppercase tracking-wider block mb-1">
                    Key Deliverables:
                  </span>
                  {service.deliverables.map((item, dIdx) => (
                    <div key={dIdx} className="flex items-center gap-2 text-xs text-[#F8FAFC]/80">
                      <Check className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0" />
                      {dIdx === 0 ? (
                        <MarkerHighlightText text={item} tone="amber" />
                      ) : (
                        <span>{item}</span>
                      )}
                    </div>
                  ))}
                </div>
              </TiltCard3D>
            </motion.div>
          );
        })}
      </div>
    </CollapsibleSection>
  );
};
