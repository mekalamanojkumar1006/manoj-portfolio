import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionPreference } from '../context/MotionContext';

export interface StarCursorConfig {
  /** Multicolor palette sampled for spawned star particles */
  palette: readonly string[];
  /** Base number of stars emitted per pointer sample */
  baseEmitCount: number;
  /** Minimum pointer travel (px) before emitting next burst */
  emissionDistance: number;
  /** Minimum particle outer radius (px) */
  minSize: number;
  /** Maximum particle outer radius (px) */
  maxSize: number;
  /** Canvas glow blur intensity */
  glowIntensity: number;
  /** Radial spread around cursor path (px) */
  trailSpread: number;
  /** Sensitivity factor converting pointer velocity into extra particles & drift */
  movementSensitivity: number;
  /** Particle lifetime in milliseconds */
  particleLifetimeMs: number;
  /** Portion of lifetime at the end used for smooth fade-out (ms) */
  fadeOutDurationMs: number;
  /** Sinusoidal twinkle amplitude (0 - 1) */
  twinkleIntensity: number;
  /** Hard cap on simultaneous active particles (pre-allocated pool) */
  maxParticles: number;
  /** Enable on fine-pointer desktop viewports */
  enableDesktop: boolean;
  /** Enable on coarse/touch devices */
  enableMobileTouch: boolean;
}

export const DEFAULT_STAR_CURSOR_CONFIG: StarCursorConfig = {
  palette: [
    '#FF6B4A', // Coral
    '#F59E0B', // Amber
    '#FBBF24', // Warm Gold
    '#38BDF8', // Sky Cyan
    '#A855F7', // Vivid Violet
    '#EC4899', // Rose Pink
    '#34D399', // Mint Emerald
    '#F8FAFC', // Crisp Starlight
  ],
  baseEmitCount: 2,
  emissionDistance: 6,
  minSize: 3.5,
  maxSize: 10.5,
  glowIntensity: 14,
  trailSpread: 14,
  movementSensitivity: 0.22,
  particleLifetimeMs: 850,
  fadeOutDurationMs: 360,
  twinkleIntensity: 0.4,
  maxParticles: 110,
  enableDesktop: true,
  enableMobileTouch: false,
};

interface PooledStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  ageMs: number;
  lifetimeMs: number;
  twinklePhase: number;
  points: 4 | 5;
}

export interface StarParticleCursorProps {
  /** Override any subset of the centralized cursor settings */
  config?: Partial<StarCursorConfig>;
  /** External enable flag (automatically combined with MotionContext & pointer capability) */
  enabled?: boolean;
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  points: 4 | 5,
  rotation: number
) {
  const innerRadius = points === 4 ? outerRadius * 0.34 : outerRadius * 0.44;
  const step = Math.PI / points;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();

  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const StarParticleCursor: React.FC<StarParticleCursorProps> = ({
  config,
  enabled = true,
}) => {
  const { motionEnabled } = useMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canRenderCanvas, setCanRenderCanvas] = useState(true);

  const mergedConfig = useMemo<StarCursorConfig>(
    () => ({ ...DEFAULT_STAR_CURSOR_CONFIG, ...config }),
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

    // Pre-allocate fixed particle pool to prevent GC pressure during fast cursor sweeps
    const pool: PooledStar[] = Array.from(
      { length: mergedConfig.maxParticles },
      () => ({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 5,
        rotation: 0,
        rotationSpeed: 0,
        color: mergedConfig.palette[0],
        ageMs: 0,
        lifetimeMs: mergedConfig.particleLifetimeMs,
        twinklePhase: 0,
        points: 4,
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

    const spawnStar = (x: number, y: number, vx: number, vy: number) => {
      const slot = pool[poolCursor];
      poolCursor = (poolCursor + 1) % pool.length;

      if (!slot.active) {
        activeCount += 1;
      }

      const angle = Math.random() * Math.PI * 2;
      const scatter = Math.random() * mergedConfig.trailSpread * 0.5;
      const speedScale = Math.min(1.6, mergedConfig.movementSensitivity);

      slot.active = true;
      slot.x = x + Math.cos(angle) * scatter;
      slot.y = y + Math.sin(angle) * scatter;
      slot.vx = Math.cos(angle) * (0.35 + Math.random() * 0.65) + vx * speedScale * 0.3;
      slot.vy = Math.sin(angle) * (0.35 + Math.random() * 0.65) + vy * speedScale * 0.3 + 0.15;
      slot.size =
        mergedConfig.minSize +
        Math.random() * (mergedConfig.maxSize - mergedConfig.minSize);
      slot.rotation = Math.random() * Math.PI * 2;
      slot.rotationSpeed = (Math.random() - 0.5) * 0.06;
      slot.color =
        mergedConfig.palette[
          Math.floor(Math.random() * mergedConfig.palette.length)
        ];
      slot.ageMs = 0;
      slot.lifetimeMs =
        mergedConfig.particleLifetimeMs * (0.78 + Math.random() * 0.44);
      slot.twinklePhase = Math.random() * Math.PI * 2;
      slot.points = Math.random() > 0.35 ? 4 : 5;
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
        const star = pool[i];
        if (!star.active) continue;

        star.ageMs += dt;
        if (star.ageMs >= star.lifetimeMs) {
          star.active = false;
          continue;
        }

        nextActiveCount += 1;
        star.x += star.vx * dtFactor;
        star.y += star.vy * dtFactor;
        star.vx *= 0.96;
        star.vy = star.vy * 0.96 + 0.025 * dtFactor;
        star.rotation += star.rotationSpeed * dtFactor;

        const remainingMs = star.lifetimeMs - star.ageMs;
        const fadeWindow = Math.min(mergedConfig.fadeOutDurationMs, star.lifetimeMs * 0.65);
        const fadeAlpha =
          remainingMs < fadeWindow ? Math.max(0, remainingMs / fadeWindow) : 1;
        const birthScale = Math.min(1, star.ageMs / 90);
        const twinkle =
          1 -
          mergedConfig.twinkleIntensity *
            0.5 *
            (1 + Math.sin(star.ageMs * 0.018 + star.twinklePhase));

        const alpha = Math.max(0, Math.min(1, fadeAlpha * twinkle));
        const radius = star.size * birthScale * (0.65 + 0.35 * fadeAlpha);

        if (alpha <= 0.01 || radius <= 0.4) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.color;
        ctx.shadowColor = star.color;
        ctx.shadowBlur = mergedConfig.glowIntensity * alpha;

        drawStarShape(ctx, star.x, star.y, radius, star.points, star.rotation);

        // Bright pinpoint core highlight
        if (radius > 4.2) {
          ctx.globalAlpha = alpha * 0.72;
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowBlur = 0;
          drawStarShape(
            ctx,
            star.x,
            star.y,
            radius * 0.36,
            star.points,
            star.rotation
          );
        }
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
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
      if (e.pointerType && e.pointerType !== 'mouse' && !mergedConfig.enableMobileTouch) {
        return;
      }

      const now = performance.now();
      const x = e.clientX;
      const y = e.clientY;

      if (lastX === null || lastY === null) {
        lastX = x;
        lastY = y;
        spawnStar(x, y, 0, 0);
        ensureLoopRunning();
        return;
      }

      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist < mergedConfig.emissionDistance && now - lastEmitTime < 14) {
        return;
      }

      const speedBoost = Math.min(
        4,
        Math.floor((dist * mergedConfig.movementSensitivity) / 5)
      );
      const count = mergedConfig.baseEmitCount + speedBoost;

      for (let i = 0; i < count; i += 1) {
        const t = count > 1 ? i / count : 0;
        const px = lastX + dx * t;
        const py = lastY + dy * t;
        spawnStar(px, py, dx * 0.14, dy * 0.14);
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
