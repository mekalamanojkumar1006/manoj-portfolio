import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASE_OUT_EXPO } from '../../utils/motion';
import { useRevealMotion } from './shared';

/** 2. Typewriter — smooth cadence typing with synchronized Coral cursor. */
export const TypewriterText: React.FC<{
  text: string;
  className?: string;
  speedMs?: number;
  startDelayMs?: number;
}> = ({ text, className = '', speedMs = 24, startDelayMs = 220 }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [count, setCount] = useState(reducedMotion ? text.length : 0);
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setCount(text.length);
      setDone(true);
      return;
    }
    if (!shouldAnimate) return;

    setCount(0);
    setDone(false);

    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setCount((prev) => {
          if (prev + 1 >= text.length) {
            if (intervalId) window.clearInterval(intervalId);
            setDone(true);
            return text.length;
          }
          return prev + 1;
        });
      }, speedMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [text, speedMs, startDelayMs, shouldAnimate, reducedMotion]);

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={ref} aria-label={text} className={`inline ${className}`}>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      <span
        aria-hidden="true"
        className={`inline-block w-[0.55em] h-[1.05em] align-middle ml-0.5 bg-[#FF6B4A] rounded-xs ${
          done ? 'animate-pulse opacity-60' : 'opacity-95'
        }`}
      />
    </span>
  );
};

const CIPHER_GLYPHS = '!@#$%&*<>?01_/+';

/** 3. Scramble Decode — decodes cipher glyphs into readable text on view or hover. */
export const ScrambleDecodeText: React.FC<{
  text: string;
  className?: string;
  replayOnHover?: boolean;
}> = ({ text, className = '', replayOnHover = true }) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [output, setOutput] = useState(text);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reducedMotion || !shouldAnimate) {
      setOutput(text);
      return;
    }

    let step = 0;
    const totalSteps = Math.max(12, text.length + 4);
    const id = window.setInterval(() => {
      step += 1;
      const revealed = Math.floor((step / totalSteps) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealed) return ch;
          return CIPHER_GLYPHS[(step * 3 + idx * 7) % CIPHER_GLYPHS.length];
        })
        .join('');
      setOutput(next);
      if (step >= totalSteps) {
        window.clearInterval(id);
        setOutput(text);
      }
    }, 32);

    return () => window.clearInterval(id);
  }, [text, shouldAnimate, reducedMotion, cycle]);

  return (
    <span
      ref={ref}
      aria-label={text}
      onMouseEnter={replayOnHover ? () => setCycle((c) => c + 1) : undefined}
      className={className}
    >
      <span aria-hidden="true">{output}</span>
    </span>
  );
};

/** 9. Number Count-Up — tabular smooth counter from start to target value. */
export const NumberCountUpText: React.FC<{
  target: number;
  start?: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  className?: string;
}> = ({
  target,
  start = 0,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 1000,
  className = '',
}) => {
  const { ref, reducedMotion, shouldAnimate } = useRevealMotion<HTMLSpanElement>(0.2);
  const [value, setValue] = useState(reducedMotion ? target : start);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!shouldAnimate) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(start + (target - start) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, start, durationMs, shouldAnimate, reducedMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

/** 10. Rotating Word — cycles cleanly through professional role titles. */
export const RotatingWordText: React.FC<{
  words: readonly string[];
  intervalMs?: number;
  className?: string;
}> = ({ words, intervalMs = 2800, className = '' }) => {
  const { ref, reducedMotion } = useRevealMotion<HTMLSpanElement>(0.1);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion || words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [words.length, intervalMs, reducedMotion]);

  const current = words[index] ?? words[0] ?? '';

  if (reducedMotion) {
    return <span className={className}>{words[0]}</span>;
  }

  return (
    <span
      ref={ref}
      className={`inline-flex items-center overflow-hidden align-middle ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={current}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="inline-block"
        >
          {current}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};
