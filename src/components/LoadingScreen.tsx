import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASE_OUT_EXPO } from '../utils/motion';

interface LoadingScreenProps {
  isLoading: boolean;
  onDismiss?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ isLoading, onDismiss }) => {
  useEffect(() => {
    if (!isLoading || !onDismiss) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, onDismiss]);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.button
          type="button"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
          onClick={onDismiss}
          aria-label="Skip intro loading screen"
          className="fixed inset-0 z-50 w-full h-full flex flex-col items-center justify-center bg-[#0D0B12] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF6B4A]"
        >
          <span role="status" className="sr-only">
            Loading Mekala Manoj Kumar portfolio
          </span>

          <div className="relative flex items-center justify-center pointer-events-none">
            {/* Spinning ambient rings with Coral & Warm Amber */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }}
              className="w-28 h-28 rounded-full border-t-2 border-b-2 border-[#FF6B4A]"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 3.4, ease: 'linear' }}
              className="absolute w-20 h-20 rounded-full border-r-2 border-l-2 border-[#F59E0B]"
            />
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-black font-mono tracking-tighter text-[#FF6B4A]">
                MK
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO, delay: 0.08 }}
            className="mt-8 text-center pointer-events-none"
          >
            <p className="text-xs tracking-widest text-[#FBBF24] font-mono uppercase font-semibold">
              Initializing 3D Workspace
            </p>
            <p className="text-xs text-[#F8FAFC]/75 mt-1 font-mono">
              Mekala Manoj Kumar Portfolio
            </p>
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
