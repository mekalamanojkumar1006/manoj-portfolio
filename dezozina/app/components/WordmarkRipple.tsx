"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from "react";

const smoothstep = (e: number) => e * e * (3 - 2 * e);

/**
 * Renders the "Dezo-zina" wordmark as individual letters and ripples them under
 * the cursor: letters near the pointer lift with a decaying sinusoidal ripple
 * (a central peak + side ridges = a water-like wave through the text) and brighten
 * toward white. Driven entirely by a ref-based rAF loop — no per-move re-renders.
 */
export default function WordmarkRipple({
  text,
  textRef,
  className,
  style,
  fontSize,
}: {
  text: string;
  textRef: RefObject<HTMLSpanElement | null>;
  className?: string;
  style?: CSSProperties;
  /** current wordmark font-size — re-measures letter geometry when it changes */
  fontSize: number;
}) {
  const letters = useMemo(() => Array.from(text), [text]);
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const cursorX = useRef<number | null>(null);
  const centers = useRef<number[]>([]);
  const cur = useRef<number[]>([]);
  const radius = useRef(1);
  const amp = useRef(18);
  const rafId = useRef(0);
  const reduced = useRef(false);

  // measure resting letter centers (in client px, transform-independent geometry)
  const measure = () => {
    const rects = spanRefs.current.map((s) => s?.getBoundingClientRect());
    centers.current = rects.map((r) => (r ? r.left + r.width / 2 : 0));
    const valid = rects.filter(Boolean) as DOMRect[];
    if (valid.length) {
      const left = valid[0].left;
      const right = valid[valid.length - 1].right;
      radius.current = Math.max(1, (right - left) / 3);
      amp.current = valid[0].height * 0.1;
    }
  };

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;

    // remeasure after the font settles / on resize
    measure();
    const t = window.setTimeout(measure, 300);
    window.addEventListener("resize", measure);

    const loop = () => {
      const now = performance.now();
      const R = radius.current;
      const A = amp.current;
      for (let i = 0; i < spanRefs.current.length; i++) {
        const span = spanRefs.current[i];
        if (!span) continue;
        let target = 0;
        let env = 0;
        if (cursorX.current != null) {
          const d = Math.abs(cursorX.current - centers.current[i]);
          env = Math.max(0, 1 - d / R);
          env = smoothstep(env);
          const wave = Math.cos((d / (R * 0.5)) * Math.PI - now * 0.006);
          target = -A * env * (0.7 + 0.3 * wave);
        }
        const c = (cur.current[i] ?? 0) + (target - (cur.current[i] ?? 0)) * 0.2;
        cur.current[i] = c;
        const rise = A > 0 ? -c / A : 0; // 0..~1
        span.style.transform = `translateY(${c.toFixed(2)}px) scale(${(1 + rise * 0.08).toFixed(3)})`;
        const l = Math.round(163 + 92 * Math.min(1, Math.max(0, env)));
        span.style.color = `rgb(${l},${l},${l})`;
      }
      rafId.current = requestAnimationFrame(loop);
    };
    rafId.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId.current);
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // re-measure when the fitted font-size changes
  useEffect(() => {
    if (reduced.current) return;
    const id = window.setTimeout(measure, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSize]);

  const onMove = (e: PointerEvent<HTMLParagraphElement>) => {
    cursorX.current = e.clientX;
  };
  const onLeave = () => {
    cursorX.current = null;
  };

  return (
    <p
      className={className}
      style={style}
      onPointerEnter={onMove}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span ref={textRef} className="inline-block">
        {letters.map((ch, i) => (
          <span
            key={i}
            ref={(n) => {
              spanRefs.current[i] = n;
            }}
            className="wm-letter"
          >
            {ch}
          </span>
        ))}
      </span>
    </p>
  );
}
