"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";

/* The pool of builder avatars, in reveal order (from Figma) */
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

const CARD_W = 80.892;
const CARD_H = 108.351;

/* Active zone (canvas units) — the empty space above the footer nav (y=556) */
const ZONE_BOTTOM = 530;
/* Cursor travel between spawns — the smaller this is, the denser the trail */
const STEP = 78;
/* How long each card lives before it fades out */
const LIFE_MS = 900;
/* The image shown by default on entry (before the user interacts) */
const DEFAULT_SRC = "/assets/avatars/frame11.png";
/* Where the default (first) image sits before the user interacts */
const DEFAULT_POS = { x: 960, y: 250 };

type Spawn = { id: number; src: string; x: number; y: number; rot: number };

type Props = {
  canvasRef: RefObject<HTMLDivElement | null>;
  scaleRef: RefObject<number>;
};

export default function SnakeTrail({ canvasRef, scaleRef }: Props) {
  const [spawns, setSpawns] = useState<Spawn[]>([]);
  /* One image is visible by default on entry; it fades out once the user
     starts trailing, handing off to the live snake trail. */
  const [defaultGone, setDefaultGone] = useState(false);
  const [defaultLeaving, setDefaultLeaving] = useState(false);
  const idRef = useRef(0);
  const seqRef = useRef(0);
  const lastPt = useRef<{ x: number; y: number } | null>(null);
  const accum = useRef(0);
  const reduced = useRef(false);
  const timers = useRef<Set<number>>(new Set());
  const started = useRef(false);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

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

    // fade the default image out the first time the trail starts
    const handoffDefault = () => {
      if (started.current) return;
      started.current = true;
      setDefaultLeaving(true);
      const t = window.setTimeout(() => setDefaultGone(true), 520);
      timers.current.add(t);
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const s = scaleRef.current || 1;
      const x = (e.clientX - rect.left) / s;
      const y = (e.clientY - rect.top) / s;

      // Only trail across the empty space, never over the footer/nav
      if (y < 0 || y > ZONE_BOTTOM) {
        lastPt.current = { x, y };
        return;
      }
      if (lastPt.current) {
        accum.current += Math.hypot(x - lastPt.current.x, y - lastPt.current.y);
      }
      lastPt.current = { x, y };

      const step = reduced.current ? STEP * 2.2 : STEP;
      if (accum.current >= step) {
        accum.current = 0;
        handoffDefault();
        spawn(x, y);
      }
    };
    const reset = () => {
      lastPt.current = null;
      accum.current = 0;
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointerdown", onMove);
    const captured = timers.current;
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("pointerdown", onMove);
      captured.forEach((t) => window.clearTimeout(t));
      captured.clear();
    };
  }, [canvasRef, scaleRef]);

  return (
    <div className="pointer-events-none absolute inset-0 z-5">
      {/* default image — visible on entry, fades on first trail */}
      {!defaultGone && (
        <div
          className={`trail-default absolute ${defaultLeaving ? "trail-leaving" : ""}`}
          style={{
            left: DEFAULT_POS.x - CARD_W / 2,
            top: DEFAULT_POS.y - CARD_H / 2,
            width: CARD_W,
            height: CARD_H,
          }}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[3px] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
            <Image
              src={DEFAULT_SRC}
              alt=""
              fill
              sizes="82px"
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* live snake trail */}
      {spawns.map((sp) => (
        <div
          key={sp.id}
          className="trail-card absolute"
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
          <div className="relative h-full w-full overflow-hidden rounded-[3px] shadow-[0_16px_36px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
            <Image
              src={sp.src}
              alt=""
              fill
              sizes="82px"
              className="object-cover"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
