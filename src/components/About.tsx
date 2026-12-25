import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Award, Compass, Code, BrainCircuit, Rocket } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';
import { EASE_OUT_EXPO, VIEWPORT_CONFIG } from '../utils/motion';
import {
  SplitFlapText,
  MaskRiseText,
  GradientFlowText,
  VariableWeightText,
  WordStaggerText,
  MarkerHighlightText,
  SquiggleUnderlineText,
  NumberCountUpText,
  ScrollRevealText,
  ThreeDExtrudeText,
} from './text-animations';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-16 sm:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-xs font-mono text-[#FBBF24]">
            <Compass className="w-3.5 h-3.5" />
            <SplitFlapText text="A LITTLE ABOUT ME" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F8FAFC] tracking-tight">
            <MaskRiseText text="How I Think, Learn &" />{' '}
            <GradientFlowText text="Build Things" />
          </h2>
          <p className="text-sm sm:text-base text-[#F8FAFC]/70">
            <WordStaggerText text="A quick look into what I'm studying, the problems I love tackling, and what drives me as an engineer." />
          </p>
        </div>

        {/* Asymmetric Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_CONFIG}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6"
        >
          {/* Main Story & Mindset Card */}
          <div className="md:col-span-7">
            <TiltCard3D className="h-full bg-[#1A1724]/75 p-5 sm:p-8 border border-[#261E35] hover:border-[#FF6B4A]/50">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#FF6B4A]/50 shrink-0 shadow-lg shadow-[#FF6B4A]/20">
                  <img
                    src="/manoj-profile.jpg"
                    alt="Mekala Manoj Kumar"
                    width={768}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="p-1.5 rounded-lg bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/20">
                      <BrainCircuit className="w-4 h-4" />
                    </div>
                    <h3 className="text-xl font-bold text-[#F8FAFC]">
                      <VariableWeightText text="Mekala Manoj Kumar" />
                    </h3>
                  </div>
                  <p className="text-xs font-mono text-[#FF6B4A]">Student • Builder • SDE Aspirant</p>
                  <p className="text-[11px] font-mono text-[#FBBF24]/80 mt-1">
                    <SquiggleUnderlineText text="Centurion University of Technology and Management" strokeColor="#F59E0B" />
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-[#F8FAFC]/80 leading-relaxed">
                <p>
                  <WordStaggerText text="I've always believed the best way to understand technology is to get your hands dirty building things. As a Computer Science & Data Science student at Centurion University, I spend most of my time either writing full-stack code or experimenting with machine learning algorithms." />
                </p>
                <p>
                  Whether it's building tools like{' '}
                  <MarkerHighlightText text="RouteCJ" tone="coral" className="font-bold text-[#FF6B4A]" />{' '}
                  to optimize real-world supply chain routes, training convolutional networks for medical diagnostics like{' '}
                  <MarkerHighlightText text="PulmoAI" tone="amber" className="font-bold text-[#F59E0B]" />, or integrating Razorpay payment workflows with bulletproof webhook checks, I love seeing lines of code turn into software people can actually interact with.
                </p>
                <p>
                  Right now, I'm sharpening my problem-solving skills in Data Structures and Algorithms and modern web architecture, working toward becoming a high-impact{' '}
                  <MarkerHighlightText text="Software Development Engineer" tone="coral" className="text-[#F8FAFC] font-semibold" />.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#261E35] flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#F8FAFC]/70">
                  <Code className="w-4 h-4 text-[#FF6B4A]" />
                  <span>Curious & Practical</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#F8FAFC]/70">
                  <BrainCircuit className="w-4 h-4 text-[#F59E0B]" />
                  <span>Hands-on Machine Learning</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#F8FAFC]/70">
                  <Rocket className="w-4 h-4 text-[#FBBF24]" />
                  <span>Always Learning</span>
                </div>
              </div>
            </TiltCard3D>
          </div>

          {/* Right Side Column: Education & SIH Cards */}
          <div className="md:col-span-5 flex flex-col gap-6">
            {/* Education Card */}
            <TiltCard3D className="flex-1 bg-[#1A1724]/75 p-5 sm:p-6 border border-[#261E35] hover:border-[#F59E0B]/50 flex flex-col justify-between" glowColor="rgba(245, 158, 11, 0.25)">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 rounded-xl bg-[#261E35] text-[#F59E0B] border border-[#F59E0B]/30 shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase text-[#F59E0B] font-semibold tracking-wider block">
                      Education
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-[#F8FAFC]">
                      <MaskRiseText text="B.Tech – CSE (Data Science)" />
                    </h4>
                  </div>
                </div>
                {/* CGPA Pill: #261E35 background with #FBBF24 text */}
                <div className="px-3 py-1 rounded-full bg-[#261E35] border border-[#F59E0B]/40 text-[#FBBF24] font-mono text-xs font-bold shrink-0">
                  <NumberCountUpText target={8.5} decimals={1} suffix=" / 10 CGPA" />
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs sm:text-sm text-[#F8FAFC]/80">
                <p className="font-medium text-[#F8FAFC]">
                  {PERSONAL_INFO.education.institution}
                </p>
                <p className="text-[#FBBF24]/80 font-mono">
                  {PERSONAL_INFO.education.timeline}
                </p>
                <p className="text-[#F8FAFC]/70 pt-1">
                  <ScrollRevealText text="Specializing in Data Science, Data Structures & Algorithms, Object-Oriented Programming, and Database Systems." />
                </p>
              </div>
            </TiltCard3D>

            {/* Smart India Hackathon Highlight Card */}
            <TiltCard3D className="flex-1 bg-[#1A1724]/75 p-5 sm:p-6 border border-[#261E35] hover:border-[#FF6B4A]/50 flex flex-col justify-between" glowColor="rgba(255, 107, 74, 0.25)">
              <div className="flex items-start gap-3">
                <div className="p-3 rounded-xl bg-[#261E35] text-[#FF6B4A] border border-[#FF6B4A]/30 shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono uppercase text-[#FF6B4A] font-semibold tracking-wider">
                      National Hackathon Highlight
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-[#F8FAFC] mt-0.5">
                    <ThreeDExtrudeText text="Smart India Hackathon (SIH)" />
                  </h4>
                </div>
              </div>

              <p className="mt-3 text-xs sm:text-sm text-[#F8FAFC]/80 leading-relaxed">
                <ScrollRevealText text="Participated in India's prestigious national innovation hackathon, collaborating to formulate and prototype technical solutions targeting critical civic and real-world public governance problems." />
              </p>
            </TiltCard3D>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
