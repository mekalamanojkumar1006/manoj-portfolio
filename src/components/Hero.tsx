import React, { useState, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Download, ArrowRight, Github, Linkedin, Mail, Camera } from 'lucide-react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '../data/portfolioData';
import { downloadFormattedResume } from '../utils/resume';
import { useToast } from '../context/ToastContext';
import { EASE_OUT_EXPO, EASE_OUT_QUART } from '../utils/motion';
import {
  SplitFlapText,
  ScrambleDecodeText,
  GradientFlowText,
  RotatingWordText,
  TypewriterText,
  WordStaggerText,
  ThreeDExtrudeText,
  NumberCountUpText,
  TextOnPathBadge,
  TextMaskText,
  StrikeReplaceText,
} from './text-animations';

const LazyHeroCanvas = lazy(() =>
  import('../canvas/HeroCanvas').then((mod) => ({ default: mod.HeroCanvas }))
);

interface HeroProps {
  motionEnabled: boolean;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const Hero: React.FC<HeroProps> = ({ motionEnabled }) => {
  const [profileImg, setProfileImg] = useState<string>('/manoj-profile.jpg');
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const { showToast } = useToast();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showToast('Please select a valid JPG, PNG, WEBP, or GIF image.', 'error');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      showToast('Image must be 5 MB or smaller for smooth preview.', 'error');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setProfileImg(reader.result);
        showToast('Preview photo updated locally.', 'success');
      }
    };
    reader.onerror = () => {
      showToast('Could not read the selected image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleResumeDownload = async () => {
    if (isDownloadingResume) return;
    setIsDownloadingResume(true);
    const result = await downloadFormattedResume();
    setIsDownloadingResume(false);

    if (result.ok) {
      showToast('Resume download started (Mekala_Manoj_Kumar_Resume.pdf).', 'success');
    } else {
      showToast('Opening resume file in your browser...', 'info');
    }
  };

  return (
    <section id="home" className="relative min-h-screen pt-24 pb-16 flex items-center justify-center overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text & Bio Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Status Pill in #261E35 with #FBBF24 text */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#261E35] border border-[#F59E0B]/30 text-xs font-mono text-[#FBBF24] shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-[#FF6B4A]" />
              <SplitFlapText text="OPEN TO SDE ROLES & INTERNSHIPS" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <p className="text-sm sm:text-base font-mono tracking-wider text-[#FF6B4A]">
                  <ScrambleDecodeText text="Hey there! I am" />
                </p>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-[0.22em] px-2 py-0.5 rounded bg-[#1A1724] border border-[#261E35]">
                  <TextMaskText text="PORTFOLIO // CUTM" className="font-bold" />
                </span>
              </div>
              {/* Primary Accent & Name: #FF6B4A (Vibrant Coral) -> Gradient Flow */}
              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight">
                <span className="block drop-shadow-[0_0_35px_rgba(255,107,74,0.35)]">
                  <GradientFlowText text={PERSONAL_INFO.name} />
                </span>
              </h1>
            </motion.div>

            {/* Live Role Spotlight + Badges */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-mono">
                <div className="inline-flex items-center gap-2">
                  <span className="text-[#F8FAFC]/60">Focus:</span>
                  <RotatingWordText
                    words={PERSONAL_INFO.roleTitles}
                    className="text-[#FF6B4A] font-semibold min-h-5"
                  />
                </div>
                <span className="text-[#F8FAFC]/30 hidden sm:inline">•</span>
                <StrikeReplaceText
                  fromText="CS Undergrad"
                  toText="Building Production Software"
                  className="text-xs sm:text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {PERSONAL_INFO.roleTitles.map((title, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 text-xs font-mono rounded-lg bg-[#261E35] border border-[#F59E0B]/20 text-[#FBBF24]"
                  >
                    {title}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT_QUART }}
              className="text-lg sm:text-xl font-medium text-[#FBBF24]/90 font-serif italic"
            >
              "<TypewriterText text={PERSONAL_INFO.tagline} />"
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT_QUART }}
              className="text-sm sm:text-base text-[#F8FAFC]/80 leading-relaxed max-w-2xl mx-auto lg:mx-0"
            >
              <WordStaggerText text={PERSONAL_INFO.bio} />
            </motion.p>

            {/* Primary & Secondary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap gap-3.5 items-center justify-center lg:justify-start pt-2"
            >
              {/* Primary CTA Button: Gradient from #FF6B4A to #F59E0B with #0D0B12 dark text */}
              <a
                href="#projects"
                className="px-7 py-3.5 rounded-xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] text-[#0D0B12] font-bold text-sm flex items-center gap-2 hover:shadow-[0_0_25px_rgba(255,107,74,0.4)] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4 text-[#0D0B12] stroke-[2.5]" />
              </a>

              {/* Secondary Buttons: #1A1724 with #F8FAFC text */}
              <button
                type="button"
                onClick={handleResumeDownload}
                disabled={isDownloadingResume}
                className="px-6 py-3.5 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A]/50 text-[#F8FAFC] font-medium text-sm flex items-center gap-2 hover:bg-[#261E35] transition-all duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-wait cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              >
                <Download className="w-4 h-4 text-[#FF6B4A]" />
                <span>{isDownloadingResume ? 'Preparing PDF...' : 'Download Resume'}</span>
              </button>

              <div className="flex items-center gap-2 pl-1">
                <a
                  href={SOCIAL_LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="GitHub Profile"
                  className="p-3.5 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A] text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  aria-label="GitHub Profile"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn Profile"
                  className="p-3.5 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#F59E0B] text-[#F8FAFC] hover:text-[#F59E0B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
                <a
                  href={`mailto:${SOCIAL_LINKS.email}`}
                  title="Send Email"
                  className="p-3.5 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A] text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  aria-label="Email Mekala Manoj Kumar"
                >
                  <Mail className="w-5 h-5" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Prominent Large Profile Showcase with Integrated 3D Core */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
            
            {/* Ambient 3D Cyber Core floating behind and around profile (lazy-loaded) */}
            <div className="absolute -inset-4 w-[110%] h-[110%] pointer-events-none z-0 opacity-80">
              <Suspense fallback={null}>
                <LazyHeroCanvas motionEnabled={motionEnabled} />
              </Suspense>
            </div>

            {/* Big Size Profile Showcase Card with Holographic Glassmorphic Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-full max-w-85 sm:max-w-95 rounded-3xl p-3 sm:p-4 bg-[#1A1724]/82 backdrop-blur-md border border-[#FF6B4A]/30 shadow-[0_0_50px_rgba(255,107,74,0.2)] hover:border-[#FF6B4A] transition-all duration-300 group"
            >
              {/* Outer Glow Ambient Rings */}
              <div className="absolute -inset-0.5 rounded-3xl bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] opacity-25 blur-xl group-hover:opacity-45 transition-opacity duration-500 -z-10" />

              {/* Big Profile Image Container */}
              <div className="relative w-full h-95 sm:h-107.5 rounded-2xl overflow-hidden bg-[#0D0B12] border border-white/10 shadow-2xl">
                <img
                  src={profileImg}
                  alt="Mekala Manoj Kumar"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  onError={() => setProfileImg('/manoj-profile.jpg')}
                />

                {/* Subtle cyber gradient overlay at bottom of photo */}
                <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-[#0D0B12] via-[#0D0B12]/80 to-transparent pointer-events-none" />

                {/* Top Badge: SDE Aspirant Status in #261E35 with #FBBF24 */}
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#261E35]/90 backdrop-blur-md border border-[#F59E0B]/40 text-[11px] font-mono text-[#FBBF24] flex items-center gap-1.5 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B4A]" />
                  <span>SDE & Data Science</span>
                </div>

                {/* Top Right: Change Photo Control */}
                <label
                  title="Preview a custom profile photo locally (JPG, PNG, WEBP, GIF, max 5 MB)"
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#1A1724]/90 backdrop-blur-md border border-white/20 text-[11px] font-mono text-[#F8FAFC] hover:text-[#FF6B4A] hover:border-[#FF6B4A]/50 cursor-pointer flex items-center gap-1.5 transition-colors shadow-lg focus-within:ring-2 focus-within:ring-[#FF6B4A]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="sr-only"
                    title="Change profile photo"
                  />
                </label>

                {/* Bottom Overlay Info Banner directly inside the card */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xl sm:text-2xl font-black text-[#F8FAFC] tracking-tight">
                      <ThreeDExtrudeText text="Manoj Kumar" />
                    </h3>
                    {/* Tags & CGPA Pill: #261E35 background with #FBBF24 text */}
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#261E35] border border-[#F59E0B]/40 text-[#FBBF24]">
                      <NumberCountUpText target={8.5} decimals={1} suffix=" CGPA" />
                    </span>
                  </div>
                  <p className="text-xs text-[#F8FAFC]/85 font-medium">
                    B.Tech CSE (Data Science)
                  </p>
                  <p className="text-[11px] text-[#FBBF24]/85 font-mono mt-0.5">
                    Centurion University of Technology and Management
                  </p>
                </div>
              </div>

              {/* Decorative orbital badge */}
              <div className="hidden sm:block absolute -bottom-7 -right-7 z-20 drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]">
                <TextOnPathBadge text="SDE • FULL-STACK • DATA SCIENCE • AI • " />
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};
