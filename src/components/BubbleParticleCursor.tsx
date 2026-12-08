import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionPreference } from '../context/MotionContext';

export interface BubbleCursorConfig {
  /** Base translucent tint palette */
  palette: readonly string[];
  /** Base number of bubbles emitted per sample */
  baseEmitCount: number;
  /** Minimum pointer travel (px) before emitting next bubbles */
  emissionDistance: number;
  /** Minimum bubble radius (px) */
  minSize: number;
  /** Maximum bubble radius (px) */
  maxSize: number;
  /** Base opacity multiplier (0 - 1) for sheer glass look */
  opacity: number;
  /** Upward floating speed multiplier */
  buoyancy: number;
  /** Gentle horizontal sinusoidal drift amplitude */
  wobbleAmplitude: number;
  /** Soft glow blur intensity on bubble rims */
  glowIntensity: number;
  /** Radial spawn spread around cursor (px) */
  trailSpread: number;
  /** Sensitivity converting pointer speed into extra bubbles & velocity */
  movementSensitivity: number;
  /** Bubble lifetime in milliseconds */
  particleLifetimeMs: number;
  /** Fade-out tail duration in milliseconds */
  fadeOutDurationMs: number;
  /** Hard cap on simultaneous bubbles (pre-allocated pool) */
  maxParticles: number;
  /** Enable on fine-pointer desktop screens */
  enableDesktop: boolean;
  /** Enable on coarse/touch screens */
  enableMobileTouch: boolean;
}

export const DEFAULT_BUBBLE_CURSOR_CONFIG: BubbleCursorConfig = {
  palette: ['#FF6B4A', '#F59E0B', '#FBBF24', '#F8FAFC'],
  baseEmitCount: 1,
  emissionDistance: 9,
  minSize: 2.4,
  maxSize: 7.5,
  opacity: 0.42,
  buoyancy: 0.62,
  wobbleAmplitude: 0.28,
  glowIntensity: 5,
  trailSpread: 11,
  movementSensitivity: 0.16,
  particleLifetimeMs: 920,
  fadeOutDurationMs: 360,
  maxParticles: 80,
  enableDesktop: true,
  enableMobileTouch: false,
};

interface ContextBubbleProfile {
  palette: readonly string[];
  buoyancyScale: number;
  wobbleScale: number;
}

const PROJECT_CATEGORY_PROFILES: Record<string, ContextBubbleProfile> = {
  'AI & ML': {
    palette: ['#38BDF8', '#A855F7', '#E2E8F0'],
    buoyancyScale: 1.2,
    wobbleScale: 1.25,
  },
  'Full-Stack & Web': {
    palette: ['#FF6B4A', '#FBBF24', '#F8FAFC'],
    buoyancyScale: 1.0,
    wobbleScale: 1.0,
  },
  'Data & Optimization': {
    palette: ['#34D399', '#38BDF8', '#E2E8F0'],
    buoyancyScale: 0.9,
    wobbleScale: 0.85,
  },
  'Mobile & Apps': {
    palette: ['#EC4899', '#F59E0B', '#F8FAFC'],
    buoyancyScale: 1.15,
    wobbleScale: 1.15,
  },
};

const SECTION_PROFILES: Record<string, ContextBubbleProfile> = {
  home: {
    palette: ['#FF6B4A', '#F59E0B', '#FBBF24', '#F8FAFC'],
    buoyancyScale: 1.0,
    wobbleScale: 1.0,
  },
  about: {
    palette: ['#FBBF24', '#FF6B4A', '#F8FAFC'],
    buoyancyScale: 0.95,
    wobbleScale: 0.95,
  },
  skills: {
    palette: ['#38BDF8', '#34D399', '#FBBF24'],
    buoyancyScale: 1.05,
    wobbleScale: 1.05,
  },
  experience: {
    palette: ['#FF6B4A', '#F59E0B', '#FBBF24'],
    buoyancyScale: 0.95,
    wobbleScale: 0.9,
  },
  projects: {
    palette: ['#38BDF8', '#FF6B4A', '#A855F7', '#34D399'],
    buoyancyScale: 1.05,
    wobbleScale: 1.05,
  },
  certifications: {
    palette: ['#FBBF24', '#38BDF8', '#E2E8F0'],
    buoyancyScale: 0.9,
    wobbleScale: 0.9,
  },
  services: {
    palette: ['#FF6B4A', '#38BDF8', '#F8FAFC'],
    buoyancyScale: 1.0,
    wobbleScale: 1.0,
  },
  contact: {
    palette: ['#FF6B4A', '#F59E0B', '#34D399', '#F8FAFC'],
    buoyancyScale: 0.95,
    wobbleScale: 1.0,
  },
};

interface PooledBubble {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  ageMs: number;
  lifetimeMs: number;
  wobblePhase: number;
  wobbleFreq: number;
  wobbleScale: number;
  buoyancyScale: number;
}

export interface BubbleParticleCursorProps {
  config?: Partial<BubbleCursorConfig>;
  enabled?: boolean;
}

function resolveContextProfile(
  target: EventTarget | null,
  fallbackPalette: readonly string[]
): ContextBubbleProfile {
  const el = target instanceof Element ? target : null;
  if (el) {
    const projectCard = el.closest<HTMLElement>('[data-project-category]');
    const category = projectCard?.dataset.projectCategory;
    if (category && PROJECT_CATEGORY_PROFILES[category]) {
      return PROJECT_CATEGORY_PROFILES[category];
    }

    const section = el.closest<HTMLElement>('section[id]');
    const sectionId = section?.id;
    if (sectionId && SECTION_PROFILES[sectionId]) {
      return SECTION_PROFILES[sectionId];
    }
  }

  return {
    palette: fallbackPalette,
    buoyancyScale: 1.0,
    wobbleScale: 1.0,
  };
}

function drawSheerGlassBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  glowIntensity: number
) {
  const gradient = ctx.createRadialGradient(
    x - r * 0.28,
    y - r * 0.28,
    r * 0.08,
    x,
    y,
    r
  );
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.01)');
  gradient.addColorStop(0.86, `${color}1A`);
  gradient.addColorStop(1, `${color}45`);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Thin sheer iridescent border
  ctx.lineWidth = Math.max(0.65, r * 0.11);
  ctx.strokeStyle = `${color}A8`;
  ctx.shadowColor = color;
  ctx.shadowBlur = glowIntensity * alpha;
  ctx.stroke();

  // Subtle top-left specular crescent glint
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, Math.PI * 1.1, Math.PI * 1.45);
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.52 * alpha})`;
  ctx.lineWidth = Math.max(0.6, r * 0.12);
  ctx.lineCap = 'round';
  ctx.stroke();

  if (r >= 4.2) {
    ctx.beginPath();
    ctx.arc(x - r * 0.34, y - r * 0.34, Math.max(0.7, r * 0.1), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.65 * alpha})`;
    ctx.fill();
  }

  ctx.restore();
}

export const BubbleParticleCursor: React.FC<BubbleParticleCursorProps> = ({
  config,
  enabled = true,
}) => {
  const { motionEnabled } = useMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canRenderCanvas, setCanRenderCanvas] = useState(true);

  const mergedConfig = useMemo<BubbleCursorConfig>(
    () => ({ ...DEFAULT_BUBBLE_CURSOR_CONFIG, ...config }),
    [config]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !enabled || !motionEnabled) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }

    if (!ctx) {
      setCanRenderCanvas(false);
      return;
    }

    const finePointerMq = window.matchMedia('(pointer: fine)');
    const isDeviceEligible = () =>
      finePointerMq.matches
        ? mergedConfig.enableDesktop
        : mergedConfig.enableMobileTouch;

    if (!isDeviceEligible()) {
      return;
    }

    const pool: PooledBubble[] = Array.from(
      { length: mergedConfig.maxParticles },
      () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: 4,
        color: mergedConfig.palette[0],
        ageMs: 0,
        lifetimeMs: mergedConfig.particleLifetimeMs,
        wobblePhase: 0,
        wobbleFreq: 0.008,
        wobbleScale: 1,
        buoyancyScale: 1,
      })
    );

    let poolCursor = 0;
    let activeCount = 0;
    let rafId: number | null = null;
    let lastFrameTime = performance.now();
    let lastX: number | null = null;
    let lastY: number | null = null;
    let lastEmitTime = 0;
    let viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    let viewportHeight = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      viewportHeight = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewportWidth * dpr));
      canvas.height = Math.max(1, Math.floor(viewportHeight * dpr));
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const spawnBubble = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      profile: ContextBubbleProfile
    ) => {
      const slot = pool[poolCursor];
      poolCursor = (poolCursor + 1) % pool.length;

      if (!slot.active) {
        activeCount += 1;
      }

      const angle = Math.random() * Math.PI * 2;
      const scatter = Math.random() * mergedConfig.trailSpread * 0.5;
      const sens = Math.min(1.2, mergedConfig.movementSensitivity);

      slot.active = true;
      slot.x = x + Math.cos(angle) * scatter;
      slot.y = y + Math.sin(angle) * scatter;
      slot.vx = (Math.random() - 0.5) * 0.5 + vx * sens * 0.22;
      slot.vy =
        -(0.38 + Math.random() * 0.6) * mergedConfig.buoyancy * profile.buoyancyScale +
        vy * sens * 0.14;
      slot.radius =
        mergedConfig.minSize +
        Math.random() * (mergedConfig.maxSize - mergedConfig.minSize);
      slot.color =
        profile.palette[Math.floor(Math.random() * profile.palette.length)];
      slot.ageMs = 0;
      slot.lifetimeMs =
        mergedConfig.particleLifetimeMs * (0.78 + Math.random() * 0.44);
      slot.wobblePhase = Math.random() * Math.PI * 2;
      slot.wobbleFreq = 0.0055 + Math.random() * 0.006;
      slot.wobbleScale = profile.wobbleScale;
      slot.buoyancyScale = profile.buoyancyScale;
    };

    const renderFrame = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(48, Math.max(4, now - lastFrameTime));
      lastFrameTime = now;

      ctx.clearRect(0, 0, viewportWidth, viewportHeight);

      let nextActiveCount = 0;
      const dtFactor = dt / 16.67;

      for (let i = 0; i < pool.length; i += 1) {
        const bubble = pool[i];
        if (!bubble.active) continue;

        bubble.ageMs += dt;
        if (bubble.ageMs >= bubble.lifetimeMs) {
          bubble.active = false;
          continue;
        }

        nextActiveCount += 1;

        const wobble =
          Math.sin(bubble.ageMs * bubble.wobbleFreq + bubble.wobblePhase) *
          mergedConfig.wobbleAmplitude *
          bubble.wobbleScale;
        bubble.x += (bubble.vx + wobble) * dtFactor;
        bubble.y += bubble.vy * dtFactor;
        bubble.vx *= 0.97;
        bubble.vy =
          bubble.vy * 0.985 -
          0.012 * mergedConfig.buoyancy * bubble.buoyancyScale * dtFactor;

        const progress = bubble.ageMs / bubble.lifetimeMs;
        const remainingMs = bubble.lifetimeMs - bubble.ageMs;
        const fadeWindow = Math.min(
          mergedConfig.fadeOutDurationMs,
          bubble.lifetimeMs * 0.65
        );
        const fadeAlpha =
          remainingMs < fadeWindow ? Math.max(0, remainingMs / fadeWindow) : 1;
        const birthScale = Math.min(1, bubble.ageMs / 90);
        const swellScale = 1 + progress * 0.14;

        const alpha = Math.max(
          0,
          Math.min(mergedConfig.opacity, fadeAlpha * birthScale * mergedConfig.opacity)
        );
        const r = bubble.radius * birthScale * swellScale;

        if (alpha <= 0.01 || r <= 0.4) continue;

        drawSheerGlassBubble(
          ctx,
          bubble.x,
          bubble.y,
          r,
          bubble.color,
          alpha,
          mergedConfig.glowIntensity
        );
      }

      activeCount = nextActiveCount;

      if (activeCount > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const ensureLoopRunning = () => {
      if (rafId === null && !document.hidden) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (document.hidden || !isDeviceEligible()) return;
      if (
        e.pointerType &&
        e.pointerType !== 'mouse' &&
        !mergedConfig.enableMobileTouch
      ) {
        return;
      }

      const now = performance.now();
      const x = e.clientX;
      const y = e.clientY;
      const profile = resolveContextProfile(e.target, mergedConfig.palette);

      if (lastX === null || lastY === null) {
        lastX = x;
        lastY = y;
        spawnBubble(x, y, 0, 0, profile);
        ensureLoopRunning();
        return;
      }

      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist < mergedConfig.emissionDistance && now - lastEmitTime < 16) {
        return;
      }

      const speedBoost = Math.min(
        2,
        Math.floor((dist * mergedConfig.movementSensitivity) / 7)
      );
      const count = mergedConfig.baseEmitCount + speedBoost;

      for (let i = 0; i < count; i += 1) {
        const t = count > 1 ? i / count : 0;
        spawnBubble(
          lastX + dx * t,
          lastY + dy * t,
          dx * 0.1,
          dy * 0.1,
          profile
        );
      }

      lastX = x;
      lastY = y;
      lastEmitTime = now;
      ensureLoopRunning();
    };

    const handlePointerLeave = () => {
      lastX = null;
      lastY = null;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx?.clearRect(0, 0, viewportWidth, viewportHeight);
      } else if (activeCount > 0) {
        ensureLoopRunning();
      }
    };

    const handlePointerMediaChange = () => {
      if (!isDeviceEligible()) {
        for (let i = 0; i < pool.length; i += 1) {
          pool[i].active = false;
        }
        activeCount = 0;
        ctx?.clearRect(0, 0, viewportWidth, viewportHeight);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('mouseleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', resizeCanvas, { passive: true });
    finePointerMq.addEventListener?.('change', handlePointerMediaChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', resizeCanvas);
      finePointerMq.removeEventListener?.('change', handlePointerMediaChange);
    };
  }, [enabled, motionEnabled, mergedConfig]);

  if (!enabled || !motionEnabled || !canRenderCanvas) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-5 block"
    />
  );
};
