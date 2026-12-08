import React from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT_EXPO } from '../../utils/motion';
import { useMotionPreference } from '../../context/MotionContext';

interface SectionRevealContainerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Lightweight directional viewport transition wrapper using once:true so fast
 * bi-directional scrolling never triggers jarring repeated animations or scroll lock.
 */
export const SectionRevealContainer: React.FC<SectionRevealContainerProps> = ({
  children,
  className = '',
}) => {
  const { motionEnabled } = useMotionPreference();

  if (!motionEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
