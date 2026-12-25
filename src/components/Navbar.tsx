import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, Eye, EyeOff } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { EASE_IN_OUT_CUBIC, EASE_OUT_EXPO } from '../utils/motion';

interface NavbarProps {
  motionEnabled: boolean;
  toggleMotion: () => void;
}

const NAV_LINKS = [
  { name: 'Home', href: '#home', id: 'home' },
  { name: 'About', href: '#about', id: 'about' },
  { name: 'Skills', href: '#skills', id: 'skills' },
  { name: 'Experience', href: '#experience', id: 'experience' },
  { name: 'Projects', href: '#projects', id: 'projects' },
  { name: 'Certifications', href: '#certifications', id: 'certifications' },
  { name: 'Services', href: '#services', id: 'services' },
  { name: 'Contact', href: '#contact', id: 'contact' },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ motionEnabled, toggleMotion }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      const nextScrolled = window.scrollY > 20;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      {/* Top scroll-progress bar using GPU transform (zero scroll re-renders) */}
      <div className="h-0.5 bg-[#261E35] w-full overflow-hidden">
        <motion.div
          className="h-full bg-linear-to-r from-[#FF6B4A] to-[#F59E0B] origin-left"
          style={{ scaleX: motionEnabled ? smoothProgress : scrollYProgress }}
        />
      </div>

      <nav
        aria-label="Primary navigation"
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#1A1724]/92 backdrop-blur-md border-b border-[#261E35] py-3 shadow-lg'
            : 'bg-transparent py-4 sm:py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Monogram */}
          <a
            href="#home"
            className="flex items-center gap-3 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            aria-label="Mekala Manoj Kumar Home"
          >
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-[#FF6B4A] to-[#F59E0B] p-0.5 shadow-lg shadow-[#FF6B4A]/20 group-hover:shadow-[#FF6B4A]/40 transition-all duration-300">
              <div className="w-full h-full bg-[#0D0B12] rounded-[10px] flex items-center justify-center">
                <span className="font-mono font-black text-[#FF6B4A] text-lg tracking-wider">
                  {PERSONAL_INFO.monogram}
                </span>
              </div>
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-semibold tracking-wide text-[#F8FAFC] block">
                {PERSONAL_INFO.name}
              </span>
              <span className="text-[11px] font-mono text-[#FBBF24] block -mt-1">
                Portfolio
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 xl:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                    isActive
                      ? 'text-[#FF6B4A] bg-[#261E35] border border-[#FF6B4A]/25'
                      : 'text-[#F8FAFC]/80 hover:text-[#FF6B4A] hover:bg-[#261E35]/60 border border-transparent'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </div>

          {/* Actions & 3D Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMotion}
              className={`p-2.5 sm:px-3 sm:py-2 min-w-10 min-h-10 rounded-xl text-xs font-mono flex items-center justify-center gap-1.5 transition-all duration-200 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                motionEnabled
                  ? 'border-[#FF6B4A]/40 text-[#FF6B4A] bg-[#261E35] hover:bg-[#261E35]/80'
                  : 'border-[#261E35] text-slate-300 bg-[#1A1724] hover:bg-[#261E35]'
              }`}
              title={motionEnabled ? 'Disable 3D Motion (Conserves GPU)' : 'Enable 3D Motion'}
              aria-label={motionEnabled ? 'Disable 3D visual effects' : 'Enable 3D visual effects'}
              aria-pressed={motionEnabled}
            >
              {motionEnabled ? (
                <Eye className="w-4 h-4 text-[#FF6B4A]" />
              ) : (
                <EyeOff className="w-4 h-4 text-slate-300" />
              )}
              <span className="hidden md:inline">{motionEnabled ? '3D Active' : '3D Reduced'}</span>
            </button>

            {/* Mobile menu hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 min-w-10 min-h-10 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-[#261E35] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              title={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{
                opacity: 1,
                height: 'auto',
                transition: { duration: 0.3, ease: EASE_OUT_EXPO },
              }}
              exit={{
                opacity: 0,
                height: 0,
                transition: { duration: 0.22, ease: EASE_IN_OUT_CUBIC },
              }}
              className="lg:hidden overflow-hidden overflow-y-auto max-h-[calc(100dvh-5rem)] bg-[#1A1724]/95 backdrop-blur-md border-b border-[#261E35] mt-2"
            >
              <div className="px-4 pt-3 pb-5 space-y-1">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`block px-3 py-2.5 text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                        isActive
                          ? 'text-[#FF6B4A] bg-[#261E35]'
                          : 'text-[#F8FAFC]/80 hover:text-[#FF6B4A] hover:bg-[#261E35]'
                      }`}
                    >
                      {link.name}
                    </a>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
