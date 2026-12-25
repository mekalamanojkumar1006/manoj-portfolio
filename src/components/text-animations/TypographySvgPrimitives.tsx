import React, { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, cappedStagger } from '../../utils/motion';
import { useRevealMotion } from './shared';

/** 5. Gradient Flow — animated Coral -> Amber -> Gold flowing letterform ink. */
export const GradientFlowText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { ref, reducedMotion } = useRevealMotion<HTMLSpanElement>(0.1);

  if (reducedMotion) {
    return (
      <span
        className={`bg-linear-to-r from-[#FF6B4A] via-[#F59E0B] to-[#FBBF24] bg-clip-text text-transparent ${className}`}
      >
        {text}
      </span>
    );
  }

  return (
    <motion.span
      ref={ref}
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(90deg, #FF6B4A 0%, #F59E0B 30%, #FBBF24 55%, #FF6B4A 80%, #F59E0B 100%)',
        backgroundSize: '220% 100%',
      }}
      animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
    >
      {text}
    </motion.span>
  );
};

/** 7. Variable Weight — Inter variable-weight wave ripple (300 -> 800) on hover or view. */
export const VariableWeightText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { ref, reducedMotion } = useRevealMotion<HTMLSpanElement>(0.2);
  const [hovered, setHovered] = useState(false);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={ref}
      aria-label={text}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`inline-flex flex-wrap ${className}`}
    >
      {text.split('').map((ch, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          className="inline-block"
          animate={
            hovered
              ? {
                  fontWeight: [400, 800, 500],
                  y: [0, -2, 0],
                }
              : { fontWeight: 600, y: 0 }
          }
          transition={{
            duration: 0.55,
            delay: hovered ? cappedStagger(idx, 0.025, 0.25) : 0,
            ease: EASE_OUT_EXPO,
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </span>
  );
};

/** 8. Marker Highlight — animated angled highlighter sweep behind key phrases. */
export const MarkerHighlightText: React.FC<{
  text: string;
  tone?: 'coral' | 'amber';
  className?: string;
}> = ({ text, tone = 'coral', className = '' }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const fill =
    tone === 'amber'
      ? 'linear-gradient(100deg, rgba(245,158,11,0.32), rgba(251,191,36,0.22))'
      : 'linear-gradient(100deg, rgba(255,107,74,0.32), rgba(245,158,11,0.22))';

  return (
    <span ref={ref} className={`relative inline-block px-1 -mx-0.5 ${className}`}>
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[0.06em] top-[0.14em] rounded-sm -skew-x-3 origin-left pointer-events-none"
        style={{ background: fill }}
        initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={reducedMotion || shouldAnimate ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_EXPO }}
      />
      <span className="relative z-10">{text}</span>
    </span>
  );
};

/** 12. Outline to Fill — crisp text-stroke outline that fills into ink on viewport entry. */
export const OutlineToFillText: React.FC<{
  text: string;
  strokeColor?: string;
  fillColor?: string;
  className?: string;
}> = ({
  text,
  strokeColor = '#FF6B4A',
  fillColor = '#FBBF24',
  className = '',
}) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.25);

  if (reducedMotion) {
    return (
      <span className={`text-gradient ${className}`}>{text}</span>
    );
  }

  return (
    <span ref={ref} className={`relative inline-block max-w-full wrap-break-word ${className}`}>
      <span
        aria-hidden="true"
        className="inline-block max-w-full whitespace-normal wrap-break-word"
        style={{
          color: 'transparent',
          WebkitTextStroke: `1.25px ${strokeColor}`,
        }}
      >
        {text}
      </span>
      <motion.span
        className="absolute inset-0 inline-block max-w-full overflow-hidden whitespace-normal wrap-break-word"
        style={{ color: fillColor }}
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={
          shouldAnimate
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT_EXPO }}
      >
        {text}
      </motion.span>
    </span>
  );
};

/** 15. Squiggle Underline — SVG wave stroke that draws beneath key words/links. */
export const SquiggleUnderlineText: React.FC<{
  text: string;
  strokeColor?: string;
  className?: string;
}> = ({ text, strokeColor = '#FF6B4A', className = '' }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [hovered, setHovered] = useState(false);

  return (
    <span
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-block pb-1.5 ${className}`}
    >
      <span>{text}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 10"
        preserveAspectRatio="none"
        className="absolute left-0 right-0 bottom-0 w-full h-1.75 pointer-events-none overflow-visible"
      >
        <motion.path
          d="M 0 6 Q 10 1 20 6 T 40 6 T 60 6 T 80 6 T 100 6 T 120 6"
          fill="none"
          stroke={hovered ? '#FBBF24' : strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={reducedMotion ? { pathLength: 1, opacity: 0.9 } : { pathLength: 0, opacity: 0 }}
          animate={
            reducedMotion || shouldAnimate
              ? { pathLength: 1, opacity: 0.95 }
              : { pathLength: 0, opacity: 0 }
          }
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        />
      </svg>
    </span>
  );
};

/** 14. Text on a Path — compact circular SVG typographic stamp badge. */
export const TextOnPathBadge: React.FC<{
  text: string;
  centerLabel?: string;
  className?: string;
}> = ({ text, centerLabel = 'MK', className = '' }) => {
  const { ref, reducedMotion } = useRevealMotion<HTMLDivElement>(0.1);
  const pathId = useId();

  return (
    <div
      ref={ref}
      aria-label={text}
      className={`relative w-24 h-24 select-none pointer-events-none ${className}`}
    >
      <motion.svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 22, repeat: Infinity, ease: 'linear' }
        }
      >
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="#FBBF24"
          fontSize="10.2"
          fontWeight="600"
          letterSpacing="2.2"
          className="font-mono uppercase"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </motion.svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-mono font-bold text-[#FF6B4A] bg-[#0D0B12]/90 border border-[#FF6B4A]/40 rounded-full w-8 h-8 flex items-center justify-center shadow-[0_0_12px_rgba(255,107,74,0.35)]">
          {centerLabel}
        </span>
      </div>
    </div>
  );
};
