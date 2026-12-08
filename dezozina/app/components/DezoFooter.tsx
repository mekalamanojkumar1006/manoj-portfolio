"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MobileFooter from "./MobileFooter";
import SnakeTrail from "./SnakeTrail";
import WordmarkRipple from "./WordmarkRipple";

/* Design canvas dimensions from Figma (node 3362:145) */
const CANVAS_W = 1440;
const CANVAS_H = 1037;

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

export default function DezoFooter() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [wmSize, setWmSize] = useState(334);
  const wmTextRef = useRef<HTMLSpanElement>(null);
  const scaleRef = useRef(1);
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  /* Below 768px the fixed 1440 canvas would shrink to an unreadable sliver, so
     swap to a purpose-built stacked mobile layout instead of uniform scaling. */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  /* Scale the fixed 1440×1037 canvas to fit its container width */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      // Scale the fixed 1440 canvas to fill the viewport width at ANY size,
      // including screens wider than 1440 (no upper cap → no empty right edge).
      const s = w / CANVAS_W;
      scaleRef.current = s;
      setScale(s);
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [isMobile]);

  /* Scale the wordmark so its glyphs fill the box to the right margin
     (Figma box width = 1401.149 − 238 mark − 35.605 gap). Self-correcting:
     re-measures until it converges, so it stays exact even after the custom
     font swaps in or the viewport changes. */
  useEffect(() => {
    const el = wmTextRef.current;
    if (!el) return;
    const AVAIL = 1401.149 - 238 - 35.605;

    const fit = () => {
      const natural = el.offsetWidth; // canvas-unit glyph width, ignores transform
      if (natural <= 0) return;
      setWmSize((s) => {
        const next = s * (AVAIL / natural);
        return Math.abs(next - s) < 0.4 ? s : next; // converge, avoid loops
      });
    };

    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    // Explicitly wait for the display font, then re-fit — fonts.ready can resolve
    // against the fallback before the .otf swaps in (which is narrower).
    document.fonts?.load(`334px oskon`).then(fit).catch(() => {});
    const timers = [80, 250, 700, 1500].map((ms) => window.setTimeout(fit, ms));
    // Definitive catch-all: any change to the glyph width (font swap included)
    // re-runs the fit. The convergence guard above stops it from looping.
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      timers.forEach(window.clearTimeout);
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [isMobile]);

  // Avoid a hydration mismatch: render a neutral placeholder until the client
  // has measured the viewport, then commit to the mobile or desktop layout.
  if (isMobile === null) return <div className="min-h-screen w-full bg-black" />;
  if (isMobile) return <MobileFooter />;

  return (
    <div
      ref={wrapRef}
      style={{ height: CANVAS_H * scale }}
      className="relative w-full overflow-hidden"
    >
      <div
        ref={canvasRef}
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="absolute left-0 top-0 bg-black"
      >
        {/* noise texture */}
        <Image
          src="/assets/noise.png"
          alt=""
          fill
          priority
          sizes="1440px"
          className="pointer-events-none select-none object-cover opacity-60 mix-blend-screen"
        />
        {/* soft radial glow behind the avatar cluster */}
        <div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: 640,
            top: 40,
            width: 820,
            height: 520,
            background:
              "radial-gradient(closest-side, rgba(120,90,180,0.14), transparent 70%)",
            filter: "blur(8px)",
          }}
        />

        {/* ---------- Headline ---------- */}
        <h1
          className="absolute font-bold text-white"
          style={{
            left: 36,
            top: 71,
            width: 416,
            fontSize: 84,
            lineHeight: 1.1,
            letterSpacing: -2,
          }}
        >
          {["Helping", "Designers", "Build in", "Public."].map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <span
                className="block will-change-transform"
                style={{
                  animation: `rise-in 0.9s var(--ease-out-expo) both`,
                  animationDelay: `${0.05 + i * 0.09}s`,
                }}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        {/* ---------- Snake trail: avatars follow the cursor across the empty space ---------- */}
        <SnakeTrail canvasRef={canvasRef} scaleRef={scaleRef} />

        {/* ---------- Nav columns ---------- */}
        <nav
          className="absolute z-20 flex items-start justify-between"
          style={{ left: 29.5, top: 556, width: 1381 }}
        >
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
        <div
          className="absolute flex flex-col"
          style={{ left: 19.4, top: 718, width: 1401.149, gap: 29.321 }}
        >
          {/* wordmark row — fixed height so the detail row keeps its Figma slot */}
          <div
            className="flex w-full items-end overflow-visible will-change-transform"
            style={{
              height: 238,
              minHeight: 0,
              gap: 35.605,
              animation: "rise-in 1s var(--ease-out-expo) both",
              animationDelay: "0.7s",
            }}
          >
            <div
              className="relative shrink-0"
              style={{ width: 238, height: 238 }}
            >
              <Image
                src="/assets/brand-mark.svg"
                alt="Dezo-zina logo"
                fill
                sizes="238px"
                className="object-contain"
              />
            </div>
            <WordmarkRipple
              text="Dezo-zina"
              textRef={wmTextRef}
              fontSize={wmSize}
              className="wordmark min-w-0 flex-1 select-none whitespace-nowrap font-serif"
              style={{
                color: "#a3a3a3",
                fontSize: wmSize,
                letterSpacing: -2.914,
              }}
            />
          </div>

          {/* detail row */}
          <div className="flex w-full items-center" style={{ gap: 16.755 }}>
            <div
              className="relative shrink-0"
              style={{ width: 20.944, height: 20.944 }}
            >
              <Image
                src="/assets/logo.svg"
                alt=""
                fill
                sizes="21px"
                className="object-contain"
              />
            </div>
            <p
              className="min-w-0 flex-1 text-[14.661px]"
              style={{ color: "#a3a3a3", letterSpacing: -0.088 }}
            >
              2026 DEZO <span className="font-normal">©</span>{" "}
              <span className="font-medium">All rights reserved.</span>
            </p>
            {SOCIALS.map((s, i) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="group relative flex shrink-0 items-center justify-center rounded-full transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 focus-visible:outline-none"
                style={{
                  width: 20.944,
                  height: 20.944,
                  animation: "rise-in 0.6s var(--ease-out-expo) both",
                  animationDelay: `${0.95 + i * 0.06}s`,
                }}
              >
                <Image
                  src={s.src}
                  alt=""
                  width={20.944}
                  height={20.944}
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
