import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

function StarsField({ count = 1200 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null!);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const coral = new THREE.Color('#FF6B4A'); // Vibrant Coral
    const amber = new THREE.Color('#F59E0B'); // Warm Amber
    const gold = new THREE.Color('#FBBF24');  // Gold
    const warmWhite = new THREE.Color('#F8FAFC');

    for (let i = 0; i < count; i++) {
      const radius = 22 + Math.random() * 50;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);

      const rand = Math.random();
      let chosenColor = warmWhite;
      if (rand < 0.45) chosenColor = coral;
      else if (rand < 0.75) chosenColor = amber;
      else if (rand < 0.9) chosenColor = gold;

      col[i * 3] = chosenColor.r;
      col[i * 3 + 1] = chosenColor.g;
      col[i * 3 + 2] = chosenColor.b;
    }

    return [pos, col];
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.018;
      pointsRef.current.rotation.x += delta * 0.007;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

interface StarfieldBackgroundProps {
  motionEnabled?: boolean;
}

export const StarfieldBackground: React.FC<StarfieldBackgroundProps> = ({ motionEnabled = true }) => {
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!motionEnabled) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#0D0B12]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-[#261E35]/40 via-[#0D0B12]/80 to-[#0D0B12]" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <CanvasErrorBoundary
        fallback={
          <div className="absolute inset-0 bg-[#0D0B12]" />
        }
      >
        <Canvas
          camera={{ position: [0, 0, 20], fov: 60 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          dpr={isMobileViewport ? [1, 1.25] : [1, 1.5]}
          className="w-full h-full"
        >
          <StarsField count={isMobileViewport ? 550 : 1100} />
        </Canvas>
      </CanvasErrorBoundary>
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#0D0B12]/50 to-[#0D0B12]" />
    </div>
  );
};
