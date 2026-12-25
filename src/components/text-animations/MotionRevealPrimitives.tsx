import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, cappedStagger } from '../../utils/motion';
import { useRevealMotion } from './shared';

interface BaseTextProps {
  text: string;
  className?: string;
}

const FLAP_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&/';

/** 1. Split Flap — crisp mechanical flip settle for eyebrow badges and labels. */
export const SplitFlapText: React.FC<
  BaseTextProps & { replayOnHover?: boolean }
> = ({ text, className = '', replayOnHover = true }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [display, setDisplay] = useState(text);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reducedMotion || !shouldAnimate) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = 14;
    const id = window.setInterval(() => {
      frame += 1;
      const locked = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < locked) return ch;
          return FLAP_POOL[(frame * 5 + idx * 3) % FLAP_POOL.length];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        window.clearInterval(id);
        setDisplay(text);
      }
    }, 34);

    return () => window.clearInterval(id);
  }, [text, shouldAnimate, reducedMotion, cycle]);

  const words = display.split(' ');

  return (
    <span
      ref={ref}
      aria-label={text}
      onMouseEnter={replayOnHover ? () => setCycle((c) => c + 1) : undefined}
      className={`inline-flex flex-wrap items-center justify-center gap-x-[0.35em] gap-y-0.5 ${className}`}
    >
      <span aria-hidden="true" className="inline-flex flex-wrap items-center justify-center gap-x-[0.35em] gap-y-0.5">
        {words.map((word, wordIdx) => (
          <span key={wordIdx} className="inline-flex whitespace-nowrap gap-[0.04em]">
            {word.split('').map((ch, charIdx) => (
              <span
                key={charIdx}
                className="inline-block transition-transform duration-150"
              >
                {ch}
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
};

/** 4. Mask Rise — baseline slide-up inside overflow-hidden word masks. */
export const MaskRiseText: React.FC<
  BaseTextProps & { delay?: number; stagger?: number }
> = ({ text, className = '', delay = 0, stagger = 0.045 }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const words = text.split(' ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={ref} aria-label={text} className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
          <motion.span
            className="inline-block"
            initial={{ y: '108%', opacity: 0 }}
            animate={shouldAnimate ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
            transition={{
              duration: 0.52,
              delay: delay + cappedStagger(idx, stagger, 0.28),
              ease: EASE_OUT_EXPO,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

/** 6. Word Stagger — gentle vertical + blur entrance across narrative text. */
export const WordStaggerText: React.FC<
  BaseTextProps & { delay?: number }
> = ({ text, className = '', delay = 0 }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.15);
  const words = text.split(' ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={ref} aria-label={text} className={`inline ${className}`}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, y: 8 }}
            animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{
              duration: 0.36,
              delay: delay + cappedStagger(idx, 0.018, 0.36),
              ease: EASE_OUT_EXPO,
            }}
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
};

/** 11. Scroll Reveal — progressive muted-to-bright word ink reveal in view. */
export const ScrollRevealText: React.FC<BaseTextProps> = ({ text, className = '' }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.15);
  const words = text.split(' ');

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={ref} aria-label={text} className={`inline ${className}`}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0.22 }}
            animate={shouldAnimate ? { opacity: 1 } : { opacity: 0.22 }}
            transition={{
              duration: 0.35,
              delay: cappedStagger(idx, 0.02, 0.4),
              ease: 'easeOut',
            }}
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
};
