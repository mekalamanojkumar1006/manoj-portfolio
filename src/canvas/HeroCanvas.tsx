import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

function CyberCore() {
  const coreRef = useRef<THREE.Group>(null!);
  const innerRingRef = useRef<THREE.Mesh>(null!);
  const midRingRef = useRef<THREE.Mesh>(null!);
  const outerRingRef = useRef<THREE.Mesh>(null!);
  const torusKnotRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (coreRef.current) {
      const targetX = (state.pointer.x * Math.PI) / 8;
      const targetY = (-state.pointer.y * Math.PI) / 8;
      coreRef.current.rotation.y = THREE.MathUtils.lerp(coreRef.current.rotation.y, targetX, 0.05);
      coreRef.current.rotation.x = THREE.MathUtils.lerp(coreRef.current.rotation.x, targetY, 0.05);
    }

    if (torusKnotRef.current) {
      torusKnotRef.current.rotation.x += delta * 0.4;
      torusKnotRef.current.rotation.y += delta * 0.5;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.35;
      innerRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.3;
    }

    if (midRingRef.current) {
      midRingRef.current.rotation.y -= delta * 0.25;
      midRingRef.current.rotation.z += delta * 0.15;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += delta * 0.18;
      outerRingRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={coreRef}>
      {/* Central Quantum Torus Knot: Vibrant Coral & Amber */}
      <mesh ref={torusKnotRef}>
        <torusKnotGeometry args={[1.2, 0.35, 128, 32, 2, 3]} />
        <meshStandardMaterial
          color="#FF6B4A"
          emissive="#EA580C"
          emissiveIntensity={0.65}
          metalness={0.8}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {/* Inner Glowing Core Sphere: Warm Gold */}
      <mesh>
        <sphereGeometry args={[0.75, 32, 32]} />
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#D97706"
          emissiveIntensity={0.9}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* Inner Orbiting Wireframe Ring: Coral */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[2.2, 0.04, 16, 100]} />
        <meshStandardMaterial
          color="#FF6B4A"
          emissive="#FF6B4A"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Mid Geodesic Gyro Ring: Warm Amber */}
      <mesh ref={midRingRef}>
        <torusGeometry args={[2.9, 0.05, 16, 100]} />
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Outer Dotted Coordinate Ring: Obsidian Gold */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[3.6, 0.03, 16, 100]} />
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#F59E0B"
          emissiveIntensity={0.6}
          wireframe
        />
      </mesh>

      {/* Floating 3D Tech Tokens */}
      <Float speed={2.5} rotationIntensity={1.2} floatIntensity={1.8}>
        <group position={[-2.8, 1.8, 0.5]}>
          <Text
            fontSize={0.45}
            color="#FF6B4A"
            anchorX="center"
            anchorY="middle"
          >
            {"< / >"}
          </Text>
        </group>
      </Float>

      <Float speed={2.2} rotationIntensity={1.5} floatIntensity={2}>
        <group position={[2.7, 2.0, -0.5]}>
          <Text
            fontSize={0.42}
            color="#F59E0B"
            anchorX="center"
            anchorY="middle"
          >
            {"{ AI }"}
          </Text>
        </group>
      </Float>

      <Float speed={2.8} rotationIntensity={1.1} floatIntensity={1.6}>
        <group position={[-2.6, -1.9, 0.8]}>
          <Text
            fontSize={0.4}
            color="#FBBF24"
            anchorX="center"
            anchorY="middle"
          >
            {"py"}
          </Text>
        </group>
      </Float>

      <Float speed={2.1} rotationIntensity={1.3} floatIntensity={1.9}>
        <group position={[2.9, -1.8, 0.6]}>
          <Text
            fontSize={0.4}
            color="#FF6B4A"
            anchorX="center"
            anchorY="middle"
          >
            {"01"}
          </Text>
        </group>
      </Float>

      <Float speed={2.4} rotationIntensity={1.2} floatIntensity={1.5}>
        <group position={[0, 3.2, 0]}>
          <Text
            fontSize={0.38}
            color="#FBBF24"
            anchorX="center"
            anchorY="middle"
          >
            {"ts"}
          </Text>
        </group>
      </Float>

      {/* Orbiting Satellite Data Nodes */}
      <mesh position={[2.2, 0.5, 1.2]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#FF6B4A" emissive="#FF6B4A" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-1.9, -1.2, 1.5]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1} />
      </mesh>
      <mesh position={[0.8, -2.5, -1.0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

interface HeroCanvasProps {
  motionEnabled?: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({ motionEnabled = true }) => {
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
      <div className="w-full h-full min-h-85 sm:min-h-105 flex items-center justify-center relative">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-[#FF6B4A]/30 bg-linear-to-tr from-[#261E35] via-[#1A1724] to-[#0D0B12] flex items-center justify-center shadow-[0_0_50px_rgba(255,107,74,0.2)]">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full border border-[#F59E0B]/40 flex items-center justify-center">
            <span className="text-3xl sm:text-4xl font-black text-gradient font-mono">{"< MK />"}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-85 sm:min-h-105 lg:min-h-137.5 relative">
      <CanvasErrorBoundary
        fallback={
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-60 h-60 sm:w-64 sm:h-64 rounded-full border border-[#FF6B4A]/30 flex items-center justify-center">
              <span className="text-3xl font-mono text-[#FF6B4A]">{"< MK />"}</span>
            </div>
          </div>
        }
      >
        <Canvas
          camera={{ position: [0, 0, 7.5], fov: 48 }}
          gl={{ antialias: true, alpha: true }}
          dpr={isMobileViewport ? [1, 1.25] : [1, 1.5]}
          className="w-full h-full"
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 10, 5]} intensity={1.6} color="#FF6B4A" />
          <pointLight position={[-10, -10, -5]} intensity={1.3} color="#F59E0B" />
          <pointLight position={[0, 0, 3]} intensity={0.9} color="#FFFFFF" />
          <CyberCore />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
