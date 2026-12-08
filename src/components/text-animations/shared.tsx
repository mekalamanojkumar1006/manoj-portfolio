import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { useMotionPreference } from '../../context/MotionContext';

/**
 * Shared viewport and reduced-motion lifecycle hook for inline portfolio
 * typography animations. Triggers once when entering view and respects both
 * OS prefers-reduced-motion and the navbar 3D Reduced toggle.
 */
export function useRevealMotion<T extends HTMLElement = HTMLSpanElement>(
  amount: number | 'some' = 'some'
) {
  const ref = useRef<T>(null);
  const { motionEnabled } = useMotionPreference();
  const inView = useInView(ref, { once: true, amount });

  return {
    ref,
    reducedMotion: !motionEnabled,
    shouldAnimate: motionEnabled && inView,
    inView,
  };
}
