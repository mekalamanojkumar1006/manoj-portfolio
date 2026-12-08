"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MobileTrail from "./MobileTrail";
import WordmarkRipple from "./WordmarkRipple";

const NAV = [
  {
    title: "Services",
    links: ["Consistency", "Building in public", "Showing up daily"],
  },
  { title: "Resources", links: ["Blog", "Events", "Product demos"] },
  {
    title: "Solutions",
    links: ["Sales Enablement", "Performance Analytics", "Conversion Tracking"],
  },
  { title: "Company", links: ["About Us", "Careers", "Contact"] },
];

const SOCIALS = [
  { src: "/assets/facebook.svg", label: "Facebook" },
  { src: "/assets/instagram.svg", label: "Instagram" },
  { src: "/assets/twitter.svg", label: "X (Twitter)" },
];

const HEADLINE = ["Helping", "Designers", "Build in", "Public."];

/**
 * Phone layout (< 768px). Instead of uniformly shrinking the 1440-wide desktop
 * canvas — which collapses everything to an unreadable sliver — this stacks the
 * footer vertically in real, fluid units so type stays legible at any width.
 */
export default function MobileFooter() {
  const wmRowRef = useRef<HTMLDivElement>(null);
  const wmTextRef = useRef<HTMLSpanElement>(null);
  const [wmSize, setWmSize] = useState(88);

  /* Fit the "Dezo-zina" wordmark to the row's available width (mark + gap). */
  useEffect(() => {
    const row = wmRowRef.current;
    const el = wmTextRef.current;
    if (!row || !el) return;

    const fit = () => {
      const avail = row.clientWidth - 64 - 14; // mark (64) + gap (14)
      const natural = el.offsetWidth;
      if (natural <= 0 || avail <= 0) return;
      setWmSize((s) => {
        const next = s * (avail / natural);
        return Math.abs(next - s) < 0.4 ? s : next; // converge, avoid loops
      });
    };

    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    const timers = [80, 250, 700, 1500].map((ms) => window.setTimeout(fit, ms));
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    return () => {
      timers.forEach(window.clearTimeout);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-black px-6 pb-8 pt-12">
      {/* noise texture */}
      <Image
        src="/assets/noise.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none select-none object-cover opacity-60 mix-blend-screen"
      />

      {/* ---------- Headline ---------- */}
      <h1
        className="relative z-10 font-bold text-white"
        style={{
          fontSize: "clamp(40px, 13vw, 68px)",
          lineHeight: 1.05,
          letterSpacing: -1.5,
        }}
      >
        {HEADLINE.map((line, i) => (
          <span key={line} className="block overflow-hidden">
            <span
              className="block will-change-transform"
              style={{
                animation: "rise-in 0.9s var(--ease-out-expo) both",
                animationDelay: `${0.05 + i * 0.09}s`,
              }}
            >
              {line}
            </span>
          </span>
        ))}
      </h1>

      {/* ---------- Touch trail: tap/drag to reveal builders ---------- */}
      <div className="relative z-10 my-6 flex flex-1">
        <MobileTrail />
      </div>

      {/* ---------- Nav (2-column grid) ---------- */}
      <nav className="relative z-10 grid grid-cols-2 gap-x-6 gap-y-8">
        {NAV.map((col, ci) => (
          <div key={col.title} className="flex flex-col gap-3">
            <span
              className="text-[14px] font-medium leading-5 text-white will-change-transform"
              style={{
                letterSpacing: -0.084,
                animation: "rise-in 0.6s var(--ease-out-expo) both",
                animationDelay: `${0.5 + ci * 0.06}s`,
              }}
            >
              {col.title}
            </span>
            {col.links.map((link, li) => (
              <a
                key={link}
                href="#"
                className="group inline-flex w-fit items-center text-[14px] font-medium leading-5 text-[#5c5c5c] transition-colors duration-200 ease-out hover:text-white focus-visible:text-white focus-visible:outline-none"
                style={{
                  letterSpacing: -0.084,
                  animation: "rise-in 0.6s var(--ease-out-expo) both",
                  animationDelay: `${0.56 + ci * 0.06 + li * 0.04}s`,
                }}
              >
                <span className="transition-transform duration-200 ease-out group-hover:translate-x-1">
                  {link}
                </span>
              </a>
            ))}
          </div>
        ))}
      </nav>

      {/* ---------- Wordmark + detail block ---------- */}
      <div className="relative z-10 mt-12 flex flex-col gap-6">
        <div
          ref={wmRowRef}
          className="flex w-full items-end overflow-visible will-change-transform"
          style={{
            gap: 14,
            animation: "rise-in 1s var(--ease-out-expo) both",
            animationDelay: "0.7s",
          }}
        >
          <div className="relative h-16 w-16 shrink-0">
            <Image
              src="/assets/brand-mark.svg"
              alt="Dezo-zina logo"
              fill
              sizes="64px"
              className="object-contain"
            />
          </div>
          <WordmarkRipple
            text="Dezo-zina"
            textRef={wmTextRef}
            fontSize={wmSize}
            className="wordmark min-w-0 flex-1 select-none whitespace-nowrap font-serif leading-none"
            style={{
              color: "#a3a3a3",
              fontSize: wmSize,
              letterSpacing: -1.5,
            }}
          />
        </div>

        {/* detail row */}
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-3">
          <div className="relative h-5.25 w-5.25 shrink-0">
            <Image
              src="/assets/logo.svg"
              alt=""
              fill
              sizes="21px"
              className="object-contain"
            />
          </div>
          <p
            className="min-w-0 flex-1 text-[13px]"
            style={{ color: "#a3a3a3", letterSpacing: -0.088 }}
          >
            2026 DEZO <span className="font-normal">©</span>{" "}
            <span className="font-medium">All rights reserved.</span>
          </p>
          <div className="flex shrink-0 items-center gap-4">
            {SOCIALS.map((s, i) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="group relative flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 focus-visible:outline-none"
                style={{
                  animation: "rise-in 0.6s var(--ease-out-expo) both",
                  animationDelay: `${0.95 + i * 0.06}s`,
                }}
              >
                <Image
                  src={s.src}
                  alt=""
                  width={21}
                  height={21}
                  className="opacity-70 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
