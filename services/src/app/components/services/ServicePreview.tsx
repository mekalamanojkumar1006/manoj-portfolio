"use client";

import Image from "next/image";
import { AnimatePresence, motion, type MotionValue, type Variants } from "motion/react";
import type { RevealType, Service } from "./data";
import { easeEditorial, easeSoft, springPop, springSettle } from "./tokens";

// ── Per-service reveal geometry (§9). Differentiate via geometry+easing, not decoration. ──
// `reveal` layer owns clip-path (one-shot). `scale` layer owns scale + rotateZ / translateX.

type Geometry = { reveal: Variants; scale: Variants };

const GEOMETRY: Record<RevealType, Geometry> = {
  // Brand — pop: inset(6%)→0, scale 0.90→1 springPop, rotateZ -2→0
  pop: {
    reveal: {
      hidden: { clipPath: "inset(6% 6% 6% 6%)" },
      show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.36, ease: easeEditorial } },
      exit: { transition: { duration: 0.28 } },
    },
    scale: {
      hidden: { scale: 0.9, rotateZ: -2 },
      show: { scale: 1, rotateZ: 0, transition: springPop },
      exit: { scale: 0.96, opacity: 0, transition: { duration: 0.28, ease: easeSoft } },
    },
  },
  // Campaign — wipe: inset(0 100% 0 0)→0 (L→R), translateX -8→0, scale 0.94→1
  wipe: {
    reveal: {
      hidden: { clipPath: "inset(0% 100% 0% 0%)" },
      show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.52, ease: easeEditorial } },
      exit: { transition: { duration: 0.28 } },
    },
    scale: {
      hidden: { x: -8, scale: 0.94 },
      show: { x: 0, scale: 1, transition: springSettle },
      exit: { scale: 0.96, opacity: 0, transition: { duration: 0.28, ease: easeSoft } },
    },
  },
  // Content — editorial: inset(12%)→0 + scale 1.06→1 Ken-Burns settle, 600ms ease-soft
  editorial: {
    reveal: {
      hidden: { clipPath: "inset(12% 12% 12% 12%)" },
      show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.6, ease: easeSoft } },
      exit: { transition: { duration: 0.28 } },
    },
    scale: {
      hidden: { scale: 1.06 },
      show: { scale: 1, transition: { duration: 0.6, ease: easeSoft } },
      exit: { scale: 0.96, opacity: 0, transition: { duration: 0.28, ease: easeSoft } },
    },
  },
  // AI design — scan: inset(0 0 100% 0)→0 (top→bottom), 560ms ease-soft
  scan: {
    reveal: {
      hidden: { clipPath: "inset(0% 0% 100% 0%)" },
      show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.56, ease: easeSoft } },
      exit: { transition: { duration: 0.28 } },
    },
    scale: {
      hidden: { scale: 0.97 },
      show: { scale: 1, transition: springSettle },
      exit: { scale: 0.96, opacity: 0, transition: { duration: 0.28, ease: easeSoft } },
    },
  },
};

// Reduced-motion: reveals collapse to a 120ms opacity fade, no geometry (§16).
const REDUCED: Geometry = {
  reveal: {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: 0.12 } },
    exit: { opacity: 0, transition: { duration: 0.12 } },
  },
  scale: { hidden: {}, show: {}, exit: {} },
};

interface Props {
  service: Service;
  reduced: boolean;
  expanded: boolean;
  // continuous pointer channels (motion values — never React state)
  trackerX: MotionValue<number>;
  trackerY: MotionValue<number>;
  tiltX: MotionValue<number>; // rotateX
  tiltY: MotionValue<number>; // rotateY
}

export default function ServicePreview({
  service,
  reduced,
  expanded,
  trackerX,
  trackerY,
  tiltX,
  tiltY,
}: Props) {
  const geo = reduced ? REDUCED : GEOMETRY[service.reveal];
  const showScan = service.reveal === "scan" && !reduced;

  return (
    <div className="preview-viewport pointer-events-none absolute left-1/2 -top-14.5 z-40 hidden w-60 -translate-x-1/2 lg:block xl:w-70">
      {/* tracker — owns translateX/Y (continuous pointer follow) */}
      <motion.div className="preview-tracker" style={{ x: trackerX, y: trackerY }}>
        {/* tilt — owns rotateX/Y (continuous pointer tilt) */}
        <motion.div
          className="preview-tilt"
          style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
        >
          {/* grow — owns the click-expand scale (~1.06×, §10). Its own writer. */}
          <motion.div
            className="preview-grow"
            animate={{ scale: expanded ? 1.06 : 1 }}
            transition={reduced ? { duration: 0 } : { duration: 0.42, ease: easeEditorial }}
          >
            <AnimatePresence mode="sync" initial={false}>
              {/* reveal — owns clip-path (one-shot). Keyed so each switch replays geometry. */}
              <motion.div
                key={service.index}
                className={`preview-reveal absolute inset-0 ${
                  service.reveal === "scan" ? "preview-glow" : ""
                }`}
                variants={geo.reveal}
                initial="hidden"
                animate="show"
                exit="exit"
              >
                {/* scale — owns scale + rotateZ (one-shot settle). Static shadow on the media. */}
                <motion.div className="preview-scale h-full w-full" variants={geo.scale}>
                  <div className="preview-media relative h-66.5 w-full overflow-hidden rounded-[14px] xl:h-75">
                    {service.media.type === "image" ? (
                      <Image
                        src={service.media.src}
                        alt={service.media.alt}
                        fill
                        sizes="280px"
                        priority={service.index === 0}
                        className="select-none object-contain p-6"
                      />
                    ) : (
                      <video
                        key={service.media.src}
                        src={service.media.src}
                        poster={service.media.poster}
                        muted
                        loop
                        playsInline
                        autoPlay
                        preload="auto"
                        className="h-full w-full object-contain p-6"
                      />
                    )}

                    {/* Scan bar — single 2px element, transform-only, tracks the reveal edge. */}
                    {showScan && (
                      <motion.span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-white/90 shadow-[0_0_10px_2px_rgba(255,255,255,0.6)]"
                        initial={{ y: 0, opacity: 0 }}
                        animate={{ y: [0, 264, 264], opacity: [0, 1, 0] }}
                        transition={{ duration: 0.56, ease: easeSoft, times: [0, 0.85, 1] }}
                      />
                    )}
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Keeps the rig from collapsing to 0 height while previews are absolutely stacked. */}
            <div className="h-66.5 w-full xl:h-75" aria-hidden />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
