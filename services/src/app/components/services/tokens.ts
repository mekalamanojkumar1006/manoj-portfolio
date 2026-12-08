// Motion tokens — §3 of services-interaction-spec.md.
// These are the ONLY values the section is allowed to use. Do not invent new ones.

import type { Transition } from "motion/react";

// ── Easing (cubic-beziers as tuples for Framer) ──
type Bezier = [number, number, number, number];
export const easeEditorial: Bezier = [0.22, 1, 0.36, 1]; // wipes, entrance, row slide
export const easeSoft: Bezier = [0.65, 0, 0.35, 1]; // cross-fades, editorial reveal

// ── Springs ──
export const springSettle: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 0.9,
}; // default preview settle (near-zero overshoot)

export const springPop: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 16,
  mass: 0.9,
}; // Brand only — visible bounce

export const springLayout: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 34,
}; // click-expand layout

export const springCursor: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 40,
}; // custom cursor + preview pointer-follow

// ── Pointer physics ranges ──
export const FOLLOW_CLAMP = 12; // ±12px translate on preview-tracker
export const TILT_RANGE = 6; // ±6deg rotateX/rotateY on preview-tilt
export const FOLLOW_LERP = 0.1; // matched by the spring stiffness above

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
