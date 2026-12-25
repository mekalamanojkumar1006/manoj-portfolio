import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Mail, Heart } from 'lucide-react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '../data/portfolioData';
import { EASE_OUT_EXPO, EASE_IN_CUBIC } from '../utils/motion';

export const Footer: React.FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const next = window.scrollY > 400;
      setShowScrollTop((prev) => (prev === next ? prev : next));
    };
    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-[#261E35] bg-[#0D0B12]/90 backdrop-blur-md pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-12 border-b border-[#261E35]">
          {/* Brand info */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-[#FF6B4A] to-[#F59E0B] p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-[#0D0B12] rounded-[10px] flex items-center justify-center">
                  <span className="font-mono font-bold text-[#FF6B4A] text-sm">
                    {PERSONAL_INFO.monogram}
                  </span>
                </div>
              </div>
              <span className="text-lg font-bold text-[#F8FAFC] tracking-tight">
                {PERSONAL_INFO.name}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#F8FAFC]/75 max-w-md">
              Software Development Engineer Aspirant & Computer Science student at CUTM focused on building practical, full-stack systems and data intelligence models.
            </p>
          </div>

          {/* Social links with #1A1724 secondary button styling */}
          <div className="md:col-span-6 flex items-center justify-start md:justify-end gap-3">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub Profile"
              className="p-3 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A] text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              aria-label="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn Profile"
              className="p-3 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#F59E0B] text-[#F8FAFC] hover:text-[#F59E0B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${SOCIAL_LINKS.email}`}
              title="Send Email"
              className="p-3 rounded-xl bg-[#1A1724] border border-[#261E35] hover:border-[#FF6B4A] text-[#F8FAFC] hover:text-[#FF6B4A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              aria-label="Email"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#F8FAFC]/65 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Mekala Manoj Kumar. Designed & coded by hand with React, Vite & Three.js</p>
          <p className="flex items-center gap-1.5 text-[#F8FAFC]/75">
            <span>Built with care</span>
            <Heart className="w-3.5 h-3.5 text-[#FF6B4A] fill-[#FF6B4A] inline" />
            <span>in Andhra Pradesh, India</span>
          </p>
        </div>
      </div>

      {/* Floating Back to Top Button with #FF6B4A gradient accent */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: 0.3, ease: EASE_OUT_EXPO },
            }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.9,
              transition: { duration: 0.2, ease: EASE_IN_CUBIC },
            }}
            onClick={scrollToTop}
            title="Scroll back to top"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 p-3.5 rounded-2xl bg-linear-to-tr from-[#FF6B4A] to-[#F59E0B] text-[#0D0B12] hover:scale-110 active:scale-95 transition-transform duration-200 shadow-[0_0_20px_rgba(255,107,74,0.4)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            aria-label="Scroll back to top"
          >
            <ArrowUp className="w-5 h-5 stroke-[2.5]" />
          </motion.button>
        )}
      </AnimatePresence>
    </footer>
  );
};
