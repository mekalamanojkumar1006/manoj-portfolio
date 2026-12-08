import React, { useState, useEffect, Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Certifications } from './components/Certifications';
import { Services } from './components/Services';
import { SectionConnector } from './components/SectionConnector';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { StarParticleCursor } from './components/StarParticleCursor';
import { SectionRevealContainer } from './components/scroll-nav/SectionRevealContainer';
import { ScrollNextNavigation } from './components/scroll-nav/ScrollNextNavigation';
import { MotionProvider, useMotionPreference } from './context/MotionContext';
import { ToastProvider } from './context/ToastContext';

const LazyStarfieldBackground = lazy(() =>
  import('./canvas/StarfieldBackground').then((mod) => ({
    default: mod.StarfieldBackground,
  }))
);

function PortfolioShell() {
  const { motionEnabled, toggleMotion } = useMotionPreference();
  const [isLoading, setIsLoading] = useState(() => motionEnabled);

  useEffect(() => {
    if (!motionEnabled) {
      setIsLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [motionEnabled]);

  return (
    <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'}>
      <ToastProvider>
        <div className="relative min-h-screen bg-[#0D0B12] text-[#F8FAFC] overflow-x-hidden selection:bg-[#FF6B4A] selection:text-[#0D0B12]">
          {/* Initial loading screen (skips immediately when reduced motion is active) */}
          <LoadingScreen isLoading={isLoading} onDismiss={() => setIsLoading(false)} />

          {/* 3D Ambient Starfield Particles (lazy-loaded to prioritize main content) */}
          <Suspense fallback={<div className="fixed inset-0 pointer-events-none z-0 bg-[#0D0B12]" />}>
            <LazyStarfieldBackground motionEnabled={motionEnabled} />
          </Suspense>

          {/* Interactive Color Star Particle Cursor Trail (sits between ambient backdrop z-0 and UI z-10) */}
          <StarParticleCursor enabled={motionEnabled} />

          {/* Main Layout */}
          <Navbar motionEnabled={motionEnabled} toggleMotion={toggleMotion} />

          <main className="relative z-10">
            <Hero motionEnabled={motionEnabled} />
            <SectionRevealContainer>
              <About />
            </SectionRevealContainer>
            <div className="py-12">
              <SectionRevealContainer>
                <Skills />
              </SectionRevealContainer>
              <SectionConnector />
              <SectionRevealContainer>
                <Experience />
              </SectionRevealContainer>
              <SectionConnector />
              <SectionRevealContainer>
                <Projects />
              </SectionRevealContainer>
              <SectionConnector />
              <SectionRevealContainer>
                <Certifications />
              </SectionRevealContainer>
              <SectionConnector />
              <SectionRevealContainer>
                <Services />
              </SectionRevealContainer>
            </div>
            <SectionRevealContainer>
              <Contact />
            </SectionRevealContainer>
          </main>

          <ScrollNextNavigation />

          <Footer />
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}

export function App() {
  return (
    <MotionProvider>
      <PortfolioShell />
    </MotionProvider>
  );
}

export default App;
