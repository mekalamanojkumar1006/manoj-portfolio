"use client";

// Background atmosphere (§12) — all subtle, all decorative, aria-hidden, below text.

export default function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Faint radial gradient behind the preview center */}
      <div className="absolute left-1/2 top-[6%] h-105 w-130 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05),transparent_70%)] blur-2xl" />

      {/* Grain / noise overlay — ≤4% opacity */}
      <div className="services-grain absolute inset-0 opacity-[0.035]" />
    </div>
  );
}
