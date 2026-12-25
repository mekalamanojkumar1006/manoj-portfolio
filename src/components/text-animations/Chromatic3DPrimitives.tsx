import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASE_OUT_EXPO } from '../../utils/motion';
import { useRevealMotion } from './shared';

/** 13. RGB Glitch — crisp at rest, triggers chromatic RGB split on hover/focus. */
export const RGBGlitchText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { reducedMotion } = useRevealMotion<HTMLSpanElement>(0.1);
  const [hovered, setHovered] = useState(false);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-block ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none transition-all duration-150"
        style={{
          color: '#FF6B4A',
          opacity: hovered ? 0.75 : 0,
          transform: hovered ? 'translate(-2px, 1px)' : 'translate(0, 0)',
        }}
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none transition-all duration-150"
        style={{
          color: '#38BDF8',
          opacity: hovered ? 0.75 : 0,
          transform: hovered ? 'translate(2px, -1px)' : 'translate(0, 0)',
        }}
      >
        {text}
      </span>
      <span className="relative z-10">{text}</span>
    </span>
  );
};

/** 16. 3D Extrude — stacked isometric shadow depth with subtle hover lift. */
export const ThreeDExtrudeText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { reducedMotion } = useRevealMotion<HTMLSpanElement>(0.1);
  const [hovered, setHovered] = useState(false);

  const shadowStack = [
    '1px 1px 0 rgba(255,107,74,0.45)',
    '2px 2px 0 rgba(245,158,11,0.35)',
    '3px 3px 0 rgba(38,30,53,0.9)',
    '4px 4px 0 rgba(13,11,18,0.95)',
  ].join(', ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`inline-block transition-transform duration-200 ${className}`}
      style={{
        textShadow: shadowStack,
        transform: hovered ? 'translate(-1px, -2px)' : 'translate(0, 0)',
      }}
    >
      {text}
    </span>
  );
};

/** 17. Text Mask — animated plasma backdrop clipped inside letterforms. */
export const TextMaskText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { reducedMotion } = useRevealMotion<HTMLSpanElement>(0.1);

  const maskGradient =
    'radial-gradient(circle at 25% 40%, #FF6B4A 0%, transparent 52%), radial-gradient(circle at 75% 60%, #FBBF24 0%, transparent 55%), linear-gradient(110deg, #F8FAFC 0%, #FF6B4A 45%, #F59E0B 100%)';

  if (reducedMotion) {
    return (
      <span
        className={`bg-clip-text text-transparent ${className}`}
        style={{ backgroundImage: maskGradient }}
      >
        {text}
      </span>
    );
  }

  return (
    <motion.span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: maskGradient,
        backgroundSize: '180% 180%',
      }}
      animate={{ backgroundPosition: ['0% 30%', '100% 70%', '0% 30%'] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
    >
      {text}
    </motion.span>
  );
};

/** 18. Strike & Replace — strikes old tagline in place and swaps to replacement in one spot. */
export const StrikeReplaceText: React.FC<{
  fromText: string;
  toText: string;
  className?: string;
}> = ({ fromText, toText, className = '' }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [phase, setPhase] = useState<'from' | 'strike' | 'to'>(reducedMotion ? 'to' : 'from');
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setPhase('to');
      return;
    }
    if (!shouldAnimate) return;

    setPhase('from');
    const strikeTimer = window.setTimeout(() => setPhase('strike'), 500);
    const replaceTimer = window.setTimeout(() => setPhase('to'), 1150);

    return () => {
      window.clearTimeout(strikeTimer);
      window.clearTimeout(replaceTimer);
    };
  }, [shouldAnimate, reducedMotion, replayCount]);

  return (
    <span
      ref={ref}
      onMouseEnter={() => {
        if (!reducedMotion && phase === 'to') {
          setReplayCount((c) => c + 1);
        }
      }}
      className={`inline-flex max-w-full flex-wrap sm:flex-nowrap items-center align-middle overflow-hidden sm:whitespace-nowrap wrap-break-word ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {phase !== 'to' ? (
          <motion.span
            key="from-phrase"
            initial={{ opacity: 0.9, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="relative inline-block max-w-full text-[#F8FAFC]/75"
          >
            <span>{fromText}</span>
            <motion.span
              aria-hidden="true"
              className="absolute left-0 right-0 top-1/2 h-0.5 bg-[#FF6B4A] origin-left rounded-full"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: phase === 'strike' ? 1 : 0 }}
              transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            />
          </motion.span>
        ) : (
          <motion.span
            key="to-phrase"
            initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="inline-block max-w-full text-[#FBBF24] font-semibold"
          >
            {toText}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};
