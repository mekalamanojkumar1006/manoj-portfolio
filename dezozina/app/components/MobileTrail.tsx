"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/* Same pool/order as the desktop SnakeTrail */
const POOL = [
  "/assets/avatars/frame3.png",
  "/assets/avatars/frame11.png",
  "/assets/avatars/frame15.png",
  "/assets/avatars/frame8.png",
  "/assets/avatars/frame12.png",
  "/assets/avatars/frame14.png",
  "/assets/avatars/frame5.png",
  "/assets/avatars/frame13.png",
  "/assets/avatars/frame9.png",
  "/assets/avatars/frame4.png",
  "/assets/avatars/frame6.png",
  "/assets/avatars/frame7.png",
  "/assets/avatars/frame10.png",
  "/assets/avatars/frame16.png",
];

/* Cards are a touch smaller on phones than the 80.9×108.3 desktop card */
const CARD_W = 66;
const CARD_H = 88;
/* Finger travel between spawns while drawing a trail */
const STEP = 54;
const LIFE_MS = 1100;

type Spawn = { id: number; src: string; x: number; y: number; rot: number };

/**
 * Touch-native version of the snake trail. There's no cursor on a phone, so the
 * interaction is built for fingers:
 *   • tap  → "plant" one builder avatar exactly where you touch (pop + fade)
 *   • drag → draw a trail of avatars that follow your finger
 * A light haptic tap confirms each plant, and a one-time hint invites the gesture.
 * The zone owns its touches (touch-action: none) so drawing never fights scroll.
 */
export default function MobileTrail() {
  const zoneRef = useRef<HTMLDivElement>(null);
  const [spawns, setSpawns] = useState<Spawn[]>([]);
  const [hinted, setHinted] = useState(false);
  const idRef = useRef(0);
  const seqRef = useRef(0);
  const lastPt = useRef<{ x: number; y: number } | null>(null);
  const accum = useRef(0);
  const reduced = useRef(false);
  const timers = useRef<Set<number>>(new Set());

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const captured = timers.current;
    return () => {
      captured.forEach((t) => window.clearTimeout(t));
      captured.clear();
    };
  }, []);

  const spawn = (x: number, y: number) => {
    const i = seqRef.current++;
    const id = idRef.current++;
    const src = POOL[i % POOL.length];
    const rot = ((i % 5) - 2) * 2.5; // -5°..+5°, cycling
    setSpawns((s) => [...s, { id, src, x, y, rot }]);
    const t = window.setTimeout(() => {
      setSpawns((s) => s.filter((sp) => sp.id !== id));
      timers.current.delete(t);
    }, LIFE_MS);
    timers.current.add(t);
  };

  const point = (e: React.PointerEvent) => {
    const rect = zoneRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onDown = (e: React.PointerEvent) => {
    if (!hinted) setHinted(true);
    const { x, y } = point(e);
    lastPt.current = { x, y };
    accum.current = 0;
    spawn(x, y);
    if (!reduced.current) navigator.vibrate?.(8);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!lastPt.current) return; // only while a finger is down (drawing)
    const { x, y } = point(e);
    accum.current += Math.hypot(x - lastPt.current.x, y - lastPt.current.y);
    lastPt.current = { x, y };
    const step = reduced.current ? STEP * 2.2 : STEP;
    if (accum.current >= step) {
      accum.current = 0;
      spawn(x, y);
    }
  };

  const onUp = () => {
    lastPt.current = null;
    accum.current = 0;
  };

  return (
    <div
      ref={zoneRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      className="relative w-full flex-1"
      style={{ minHeight: 220, touchAction: "none" }}
    >
      {/* soft glow so the zone reads as an interactive space */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 45%, rgba(120,90,180,0.16), transparent 72%)",
        }}
      />

      {/* one-time hint, fades out after the first touch */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500"
        style={{ opacity: hinted ? 0 : 1 }}
      >
        <span className="text-[13px] font-medium tracking-tight text-white/45">
          tap or drag to meet the builders
        </span>
      </div>

      {spawns.map((sp) => (
        <div
          key={sp.id}
          className="trail-card pointer-events-none absolute"
          style={
            {
              left: sp.x - CARD_W / 2,
              top: sp.y - CARD_H / 2,
              width: CARD_W,
              height: CARD_H,
              "--rot": `${sp.rot}deg`,
              "--life": `${LIFE_MS}ms`,
            } as React.CSSProperties
          }
        >
          <div className="relative h-full w-full overflow-hidden rounded-[3px] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
            <Image
              src={sp.src}
              alt=""
              fill
              sizes="66px"
              className="object-cover"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
