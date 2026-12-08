import React from 'react';
import { motion } from 'framer-motion';
import { useMotionPreference } from '../context/MotionContext';

/**
 * Glowing vertical circuit/timeline connector that bridges consecutive
 * collapsible portfolio cards (Skills -> Experience -> Projects -> Certifications -> Services).
 */
export const SectionConnector: React.FC = () => {
  const { motionEnabled } = useMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="relative z-20 flex flex-col items-center justify-center pointer-events-none select-none"
    >
      {/* Top node pin */}
      <span className="w-2.5 h-2.5 rounded-full bg-[#0D0B12] border-2 border-[#FF6B4A] shadow-[0_0_10px_rgba(255,107,74,0.75)] -mt-1.25" />

      {/* Vertical glowing connector stem */}
      <div className="relative w-0.5 h-16 sm:h-20 bg-linear-to-b from-[#FF6B4A] via-[#F59E0B] to-[#FF6B4A] opacity-75 shadow-[0_0_14px_rgba(255,107,74,0.45)] overflow-hidden">
        {motionEnabled && (
          <motion.span
            className="absolute left-0 right-0 h-5 bg-linear-to-b from-transparent via-white to-transparent opacity-80"
            animate={{ y: [-20, 84] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}
      </div>

      {/* Bottom node pin */}
      <span className="w-2.5 h-2.5 rounded-full bg-[#0D0B12] border-2 border-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.75)] -mb-1.25" />
    </div>
  );
};
