"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { SERVICES } from "./services/data";
import {
  clamp,
  easeEditorial,
  easeSoft,
  FOLLOW_CLAMP,
  springCursor,
  TILT_RANGE,
} from "./services/tokens";
import ServiceRow from "./services/ServiceRow";
import ServicePreview from "./services/ServicePreview";
import CustomCursor, { type CursorVariant } from "./services/CustomCursor";
import Loader from "./services/Loader";
import Atmosphere from "./services/Atmosphere";

const PREVIEW_H = 300; // preview box height used for pointer normalization + zone tests
const PREVIEW_TOP = -58; // preview viewport top offset within the rows container
const SHOWCASE_MS = 1500;

export default function ServicesSection() {
  // Reduced-motion must not diverge server↔client on first paint (hydration), so it
  // stays `false` until mounted. Loader logic reads the media query directly (below).
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const reduced = mounted ? !!prefersReduced : false;

  // ── FSM state (§5) ──
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<"idle" | "showcase">("idle");

  // ── Environment / lifecycle ──
  const [coarse, setCoarse] = useState(false);
  const [ready, setReady] = useState(false); // entrance plays once true
  const [showLoader, setShowLoader] = useState(false);

  // ── Cursor channels ──
  const [cursorVariant, setCursorVariant] = useState<CursorVariant>("idle");
  const [cursorVisible, setCursorVisible] = useState(false);

  const activeService = SERVICES[activeIndex];

  // Refs
  const listWrapRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // ── Pointer motion values (never React state) ──
  const txTarget = useMotionValue(0);
  const tyTarget = useMotionValue(0);
  const rxTarget = useMotionValue(0);
  const ryTarget = useMotionValue(0);
  const cxTarget = useMotionValue(0);
  const cyTarget = useMotionValue(0);

  const trackerX = useSpring(txTarget, springCursor);
  const trackerY = useSpring(tyTarget, springCursor);
  const tiltX = useSpring(rxTarget, springCursor);
  const tiltY = useSpring(ryTarget, springCursor);
  const cursorX = useSpring(cxTarget, springCursor);
  const cursorY = useSpring(cyTarget, springCursor);

  // ── Decide loader + coarse pointer on mount ──
  // These reads depend on window / sessionStorage, unavailable during SSR, so they
  // must run in an effect. One-time mount sync — cascading render cost is negligible.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setMounted(true);
    const coarseMq = window.matchMedia("(pointer: coarse)");
    setCoarse(coarseMq.matches);
    const onChange = () => setCoarse(coarseMq.matches);
    coarseMq.addEventListener("change", onChange);

    const prefersReducedNow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Play the loader on every fresh page load / refresh (desktop + mobile).
    // Only the reduced-motion path skips it.
    if (prefersReducedNow) {
      setReady(true); // skip loader (§11 reduced-motion path)
    } else {
      setShowLoader(true);
    }
    return () => coarseMq.removeEventListener("change", onChange);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const onLoaderDone = useCallback(() => {
    setShowLoader(false);
    setReady(true);
  }, []);

  // ── Showcase tick (§14) — cycle activeIndex every 1500ms ──
  useEffect(() => {
    if (mode !== "showcase") return;
    const id = setInterval(() => {
      setActiveIndex((a) => (a + 1) % SERVICES.length);
    }, SHOWCASE_MS);
    return () => clearInterval(id);
  }, [mode]);

  // ── Pointer loop (fine pointer only) — physics + cursor variant ──
  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (coarse) return;
      const list = listWrapRef.current;
      if (!list) return;
      const r = list.getBoundingClientRect();
      const pcx = r.left + r.width / 2;
      const previewTop = r.top + PREVIEW_TOP;
      const pcy = previewTop + PREVIEW_H / 2;

      // Normalize offset from preview center → drive follow + tilt
      const nx = clamp((e.clientX - pcx) / (r.width / 2), -1, 1);
      const ny = clamp((e.clientY - pcy) / (PREVIEW_H / 2), -1, 1);

      if (!reduced) {
        txTarget.set(clamp(nx * FOLLOW_CLAMP, -FOLLOW_CLAMP, FOLLOW_CLAMP));
        tyTarget.set(clamp(ny * FOLLOW_CLAMP, -FOLLOW_CLAMP, FOLLOW_CLAMP));
        rxTarget.set(clamp(-ny * TILT_RANGE, -TILT_RANGE, TILT_RANGE));
        ryTarget.set(clamp(nx * TILT_RANGE, -TILT_RANGE, TILT_RANGE));
      }

      // Cursor position (per-frame, no state) + label variant (low-frequency state)
      cxTarget.set(e.clientX);
      cyTarget.set(e.clientY);

      const inPreview =
        e.clientX > pcx - 140 &&
        e.clientX < pcx + 140 &&
        e.clientY > previewTop &&
        e.clientY < previewTop + PREVIEW_H;
      const inRows =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;

      setCursorVariant(inPreview ? "preview" : inRows ? "row" : "idle");
    },
    [coarse, reduced, txTarget, tyTarget, rxTarget, ryTarget, cxTarget, cyTarget]
  );

  // ── FSM transitions (§5) ──
  const activate = useCallback(
    (n: number) => {
      if (mode !== "idle") return; // showcase ignores hover
      if (expandedIndex !== null) return; // expanded row stays the star
      setActiveIndex(n);
    },
    [mode, expandedIndex]
  );

  const rowClick = useCallback(
    (n: number) => {
      if (mode === "showcase") return; // rows suppressed while cycling
      setExpandedIndex((cur) => (cur === n ? null : n));
      setActiveIndex(n);
    },
    [mode]
  );

  const toggleShowcase = useCallback(() => {
    setMode((m) => (m === "showcase" ? "idle" : "showcase"));
    setExpandedIndex(null);
  }, []);

  // ── Mobile swipe on preview (§15) ──
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      setActiveIndex((a) =>
        dx < 0
          ? (a + 1) % SERVICES.length
          : (a - 1 + SERVICES.length) % SERVICES.length
      );
    }
    touchStartX.current = null;
  };

  // ── Entrance helper (§7) — gated on `ready`. `initial` is deterministic (no reduced
  // branch) so SSR matches hydration; reduced-motion just collapses the transition to 0. ──
  const entrance = useMemo(
    () =>
      (delay: number, y = 20) => ({
        initial: { opacity: 0, y },
        animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y },
        transition: {
          duration: reduced ? 0 : 0.42,
          ease: easeEditorial,
          delay: reduced ? 0 : delay,
        },
      }),
    [ready, reduced]
  );

  const headlineLine = (text: string, delay: number) => (
    <span className="block overflow-hidden">
      <motion.span
        className="block"
        initial={{ y: "108%" }}
        animate={ready ? { y: 0 } : { y: "108%" }}
        transition={{ duration: reduced ? 0 : 0.46, ease: easeEditorial, delay: reduced ? 0 : delay }}
      >
        {text}
      </motion.span>
    </span>
  );

  return (
    <>
      {showLoader && <Loader onDone={onLoaderDone} />}

      {!coarse && !reduced && (
        <CustomCursor x={cursorX} y={cursorY} variant={cursorVariant} visible={cursorVisible} />
      )}

      <motion.section
        className="services-section relative w-full overflow-hidden bg-white py-16 sm:py-20 lg:py-22.5"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: reduced ? 0 : 0.52, ease: easeEditorial }}
        onPointerMove={onPointerMove}
        onPointerEnter={() => !coarse && setCursorVisible(true)}
        onPointerLeave={() => {
          setCursorVisible(false);
          setCursorVariant("idle");
        }}
      >
        <Atmosphere />

        {/* Generous outer padding keeps the rules inset from the screen edges;
            the inner padding guarantees content never crowds the rules. */}
        <div className="relative z-10 mx-auto w-full max-w-[1560px] px-6 sm:px-10 lg:px-16 xl:px-24">
          <div className="relative border-x border-hair px-6 sm:px-8 lg:px-10">
            {/* ── Header ── */}
            <header className="w-full max-w-187">
              <motion.p
                initial={{ opacity: 0, rotate: -1.5 }}
                animate={ready ? { opacity: 1, rotate: 0 } : { opacity: 0, rotate: -1.5 }}
                transition={{ duration: reduced ? 0 : 0.4, ease: easeEditorial, delay: reduced ? 0 : 0.1 }}
                className="font-hand text-[clamp(16px,2.2vw,20px)] tracking-[1px] text-eyebrow"
              >
                Services i offer
              </motion.p>

              <h1
                className="mt-4.5 cursor-none select-none font-sans text-[clamp(44px,8.2vw,90px)] font-bold leading-[0.98] tracking-[-0.022em] text-black"
                onDoubleClick={toggleShowcase}
                title="Double-click for auto-preview"
              >
                {headlineLine("Turning heads and", 0.24)}
                {headlineLine("conquering hearts", 0.36)}
              </h1>

              <motion.p
                {...entrance(0.56, 12)}
                className="mt-5 max-w-135 text-[clamp(18px,2.6vw,26px)] leading-[1.45] text-lede"
              >
                We are transforming your vision into a stunning reality with a
                seamless, strategic, and collaborative design process.
              </motion.p>
            </header>

            {/* ── Services list ── */}
            <div ref={listWrapRef} className="relative mt-12 sm:mt-16 lg:mt-19">
              {/* Table top border draws in */}
              <motion.span
                aria-hidden
                className="absolute left-0 top-0 z-10 h-px w-full origin-left bg-hair"
                initial={{ scaleX: 0 }}
                animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: reduced ? 0 : 0.5, ease: easeEditorial, delay: reduced ? 0 : 0.6 }}
              />

              {/* Floating preview — desktop centerpiece (§4). Mounts once entrance is ready. */}
              {ready && !coarse && (
                <ServicePreview
                  service={activeService}
                  reduced={reduced}
                  expanded={expandedIndex !== null}
                  trackerX={trackerX}
                  trackerY={trackerY}
                  tiltX={tiltX}
                  tiltY={tiltY}
                />
              )}

              {/* Handwritten annotation (§12) — desktop only */}
              {!coarse && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute right-2 -top-7.5 z-40 hidden font-hand text-[15px] text-eyebrow/70 lg:block"
                  initial={{ opacity: 0 }}
                  animate={ready ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 1 }}
                >
                  hover to reveal ↖
                </motion.span>
              )}

              {/* Showcase label (§14) */}
              <AnimatePresence>
                {mode === "showcase" && (
                  <motion.span
                    className="absolute right-0 -top-7.5 z-40 rounded-full bg-black px-3 py-1 text-[12px] font-medium text-white"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: easeSoft }}
                  >
                    Auto-preview mode
                  </motion.span>
                )}
              </AnimatePresence>

              <ul className="relative flex flex-col">
                {SERVICES.map((s, i) => (
                  <motion.li
                    key={s.id}
                    className="relative border-b border-hair"
                    {...entrance(0.66 + i * 0.08)}
                  >
                    <ServiceRow
                      service={s}
                      isActive={activeIndex === i}
                      isExpanded={expandedIndex === i}
                      reduced={reduced}
                      coarse={coarse}
                      onActivate={() => activate(i)}
                      onClick={() => rowClick(i)}
                    >
                      {/* Mobile inline preview (§15) — appears below the active row */}
                      {coarse && activeIndex === i && (
                        <div
                          className="px-6 pb-6 sm:px-8"
                          onTouchStart={onTouchStart}
                          onTouchEnd={onTouchEnd}
                        >
                          <motion.div
                            key={activeIndex}
                            className="relative h-55 w-full overflow-hidden rounded-[14px] bg-black/3"
                            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={reduced ? { duration: 0.12 } : { duration: 0.4, ease: easeSoft }}
                          >
                            {s.media.type === "video" ? (
                              <video
                                src={s.media.src}
                                poster={s.media.poster}
                                muted
                                loop
                                playsInline
                                autoPlay
                                preload="auto"
                                className="h-full w-full object-contain p-6"
                              />
                            ) : (
                              <Image
                                src={s.media.src}
                                alt={s.media.alt}
                                fill
                                sizes="100vw"
                                className="object-contain p-8"
                              />
                            )}
                          </motion.div>
                        </div>
                      )}
                    </ServiceRow>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.section>
    </>
  );
}
