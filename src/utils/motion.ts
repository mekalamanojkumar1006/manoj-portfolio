/**
 * Shared Motion Tokens & Easing Curves
 * Aligned with MOTION_PHYSICS_EASING_BIBLE.md:
 * - Out-curves for confident entrances (outExpo / outQuart / outQuad)
 * - InOutCubic for layout transitions and drawers
 * - InCubic for clean exits
 * - No overshoot on opacity, blur, color, or numeric readouts
 */

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_OUT_QUART = [0.25, 1, 0.5, 1] as const;
export const EASE_OUT_QUAD = [0.5, 1, 0.89, 1] as const;
export const EASE_IN_OUT_CUBIC = [0.65, 0, 0.35, 1] as const;
export const EASE_IN_CUBIC = [0.32, 0, 0.67, 0] as const;

export const MOTION_DURATION = {
  fast: 0.3,
  medium: 0.5,
  slow: 0.7,
  exit: 0.25,
  opacity: 0.22,
} as const;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.12,
} as const;

/**
 * Caps group stagger spread so large card grids (e.g. 17 projects)
 * never feel sluggish waiting for trailing cards.
 */
export function cappedStagger(index: number, step = 0.05, maxSpread = 0.28): number {
  return Math.min(index * step, maxSpread);
}
