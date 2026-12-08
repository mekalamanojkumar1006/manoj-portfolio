"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Service } from "./data";
import { easeEditorial, easeSoft, springLayout, springSettle } from "./tokens";

interface Props {
  service: Service;
  isActive: boolean;
  isExpanded: boolean;
  reduced: boolean;
  coarse: boolean; // touch / coarse pointer — enables inline preview-below (§15)
  onActivate: () => void; // hover / focus → activeIndex = N
  onClick: () => void; // click / Enter → expand arbitration (FSM handles it)
  children?: React.ReactNode; // mobile inline preview slot (§15)
}

export default function ServiceRow({
  service,
  isActive,
  isExpanded,
  reduced,
  coarse,
  onActivate,
  onClick,
  children,
}: Props) {
  const tween = (
    duration: number,
    ease: [number, number, number, number] = easeEditorial,
    delay = 0
  ) => (reduced ? { duration: 0 } : { duration, ease, delay });

  return (
    <div className="relative">
      <motion.button
        type="button"
        layout={reduced ? false : "position"}
        transition={reduced ? { duration: 0 } : springLayout}
        onMouseEnter={onActivate}
        onFocus={onActivate}
        onClick={onClick}
        aria-expanded={isExpanded}
        aria-pressed={isActive}
        className="group relative block w-full cursor-none text-left outline-none focus-visible:ring-2 focus-visible:ring-black/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      >
        {/* Charcoal panel — scaleX(0→1) origin-left, compositor-safe (§8). Never width. */}
        <motion.span
          aria-hidden
          className="absolute inset-0 z-0 origin-left bg-panel"
          initial={false}
          animate={{ scaleX: isActive ? 1 : 0 }}
          transition={tween(0.42)}
        />

        <span className="relative z-10 flex flex-col gap-2 px-5 py-6 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,468px)] lg:items-center lg:gap-10 lg:px-10 lg:py-6">
          {/* Left: number + title */}
          <span className="flex items-baseline gap-8 whitespace-nowrap lg:gap-20">
            <span
              className={`text-[20px] leading-[1.45] transition-colors duration-200 lg:text-[24px] ${
                isActive ? "text-num-on" : "text-num"
              }`}
            >
              {service.number}
            </span>
            <motion.span
              initial={false}
              animate={{
                x: isActive ? 12 : 0,
                // Content (editorial) title letter-spacing pulse on activation (§9)
                letterSpacing:
                  isActive && service.reveal === "editorial" && !reduced
                    ? ["-0.025em", "0.015em", "-0.025em"]
                    : "-0.025em",
              }}
              transition={{
                x: tween(0.38),
                letterSpacing: reduced ? { duration: 0 } : { duration: 0.5, ease: easeSoft },
              }}
              className={`text-[30px] font-medium leading-[1.08] tracking-tight transition-colors duration-200 sm:text-[34px] lg:text-[40px] ${
                isActive ? "text-white" : "text-black"
              }`}
            >
              {service.title}
            </motion.span>
          </span>

          {/* Right: description — fades + slides up on activation (opacity/translateY, §3) */}
          <motion.span
            initial={false}
            animate={{ y: isActive ? 0 : 4, opacity: isActive ? 1 : 0.9 }}
            transition={tween(0.32, easeSoft, 0.06)}
            className={`max-w-117 text-[16px] leading-[1.35] transition-colors duration-200 lg:text-[20px] ${
              isActive ? "text-desc-on" : "text-desc"
            }`}
          >
            {service.description}
          </motion.span>
        </span>

        {/* Thin white progress line — draws L→R at the row's bottom edge (§8) */}
        <motion.span
          aria-hidden
          className="absolute bottom-0 left-0 z-10 h-0.5 w-full origin-left bg-white/80"
          initial={false}
          animate={{ scaleX: isActive ? 1 : 0 }}
          transition={tween(0.5)}
        />
      </motion.button>

      {/* Click-expanded detail — interpolated height via layout, sits OUTSIDE the button
          so the CTA link isn't nested in interactive content (§10, a11y). */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="detail"
            layout={reduced ? false : true}
            initial={reduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduced ? { duration: 0 } : springLayout}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-5 px-5 pb-8 pt-2 sm:px-6 lg:px-10 lg:pl-37.5">
              <ul className="flex flex-col gap-2">
                {service.detail.points.map((p) => (
                  <motion.li
                    key={p}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduced ? { duration: 0 } : springSettle}
                    className="flex items-start gap-3 text-[15px] leading-[1.4] text-desc lg:text-[17px]"
                  >
                    <span aria-hidden className="mt-2.25 h-1.25 w-1.25 shrink-0 rounded-full bg-black/70" />
                    {p}
                  </motion.li>
                ))}
              </ul>
              <a
                href={service.detail.ctaHref}
                className="group/cta inline-flex w-fit cursor-none items-center gap-2 rounded-full bg-black px-6 py-3 text-[15px] font-medium text-white outline-none transition-transform duration-200 hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-black/70 focus-visible:ring-offset-2"
              >
                {service.detail.ctaLabel}
                <motion.span aria-hidden className="inline-block transition-transform duration-200 group-hover/cta:translate-x-1">
                  →
                </motion.span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile inline preview slot — appears BELOW the active row (§15) */}
      {coarse && children}
    </div>
  );
}
