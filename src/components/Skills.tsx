import React from 'react';
import { motion } from 'framer-motion';
import { 
  Code2, Layout, Server, Database, LineChart, Cpu, Wrench, LucideIcon 
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { CollapsibleSection } from './CollapsibleSection';
import { EASE_OUT_EXPO, cappedStagger } from '../utils/motion';
import { NumberCountUpText, VariableWeightText, ScrollRevealText } from './text-animations';

const iconMap: Record<string, LucideIcon> = {
  Code2,
  Layout,
  Server,
  Database,
  LineChart,
  Cpu,
  Wrench
};

export const Skills: React.FC = () => {
  const totalSkillsCount = SKILL_CATEGORIES.reduce((sum, cat) => sum + cat.skills.length, 0);

  return (
    <CollapsibleSection
      id="skills"
      contentId="skills-grid"
      badgeLabel="TECHNICAL PROFICIENCIES"
      badgeIcon={Cpu}
      titlePrefix="Core Skills &"
      titleHighlight="Technologies"
      description="A comprehensive overview of programming languages, frameworks, databases, and analytical tools in my development workflow."
      expandLabel="View Core Skills & Technologies"
      collapseLabel="Hide Skills & Technologies"
    >
      {/* Animated Summary Metrics */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
        <div className="px-4 py-2 rounded-full bg-[#1A1724] border border-[#261E35] text-xs font-mono text-[#F8FAFC]/85">
          <NumberCountUpText target={SKILL_CATEGORIES.length} className="text-[#FF6B4A] font-bold" />{' '}
          Core Skill Domains
        </div>
        <div className="px-4 py-2 rounded-full bg-[#1A1724] border border-[#261E35] text-xs font-mono text-[#F8FAFC]/85">
          <NumberCountUpText target={totalSkillsCount} suffix="+" className="text-[#FBBF24] font-bold" />{' '}
          Languages, Frameworks & Tools
        </div>
      </div>

      {/* Skill Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SKILL_CATEGORIES.map((category, index) => {
          const IconComponent = iconMap[category.icon] || Code2;

          return (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: cappedStagger(index, 0.055, 0.28), ease: EASE_OUT_EXPO }}
            >
              <TiltCard3D className="h-full bg-[#1A1724]/75 p-5 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between">
                <div>
                  {/* Header with Icon */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2.5 rounded-xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#F8FAFC]">
                        <VariableWeightText text={category.name} />
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-[#F8FAFC]/70 mb-5 leading-relaxed">
                    <ScrollRevealText text={category.description} />
                  </p>
                </div>

                {/* Skills Pill Badges with #261E35 bg and #FBBF24 text */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#261E35]">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 text-xs font-mono rounded-lg bg-[#261E35] border border-[#F59E0B]/20 text-[#FBBF24] hover:border-[#FF6B4A] hover:text-[#FF6B4A] transition-colors"
                    >
                      {skill}
                    </span>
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
