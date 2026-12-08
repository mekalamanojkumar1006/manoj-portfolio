import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { useMotionPreference } from '../context/MotionContext';

// Background subtle starry dots to match the user's reference image
function SubtleStars() {
  const points = useMemo(() => {
    const coords = new Float32Array(75 * 3);
    for (let i = 0; i < 75 * 3; i += 3) {
      coords[i] = (Math.random() - 0.5) * 8;
      coords[i + 1] = (Math.random() - 0.5) * 6;
      coords[i + 2] = (Math.random() - 0.5) * 4;
    }
    return coords;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length / 3}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#38BDF8"
        transparent
        opacity={0.65}
        sizeAttenuation
      />
    </points>
  );
}

function MiniCyberModel() {
  const groupRef = useRef<THREE.Group>(null!);
  const knotRef = useRef<THREE.Mesh>(null!);
  const ring1Ref = useRef<THREE.Mesh>(null!);
  const ring2Ref = useRef<THREE.Mesh>(null!);
  const ring3Ref = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    // Gentle overall knot spin
    if (knotRef.current) {
      knotRef.current.rotation.x += delta * 0.45;
      knotRef.current.rotation.y += delta * 0.55;
    }

    // Rings rotating on varied axes
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.4;
      ring1Ref.current.rotation.x += delta * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.35;
      ring2Ref.current.rotation.z -= delta * 0.2;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x -= delta * 0.3;
      ring3Ref.current.rotation.y += delta * 0.25;
    }

    // Floating orbit items rotate slowly
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y += delta * 0.25;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Central Electric Cyan / Blue Torus Knot */}
      <mesh ref={knotRef}>
        <torusKnotGeometry args={[0.78, 0.24, 128, 32, 2, 3]} />
        <meshStandardMaterial
          color="#00B4D8"
          emissive="#0284C7"
          emissiveIntensity={0.65}
          metalness={0.8}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {/* 2. Inner Glowing Lavender / Purple Sphere */}
      <mesh>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial
          color="#C084FC"
          emissive="#9333EA"
          emissiveIntensity={0.85}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* 3. Orbital Ring 1: Neon Magenta / Pink (tilted vertical) */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[1.35, 0.014, 16, 80]} />
        <meshStandardMaterial
          color="#E879F9"
          emissive="#C026D3"
          emissiveIntensity={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* 4. Orbital Ring 2: Electric Cyan (tilted) */}
      <mesh ref={ring2Ref} rotation={[-0.4, Math.PI / 4, 0.2]}>
        <torusGeometry args={[1.48, 0.014, 16, 80]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* 5. Orbital Ring 3: Deep Sky Blue */}
      <mesh ref={ring3Ref} rotation={[0.6, -0.5, 0.4]}>
        <torusGeometry args={[1.62, 0.014, 16, 80]} />
        <meshStandardMaterial
          color="#0284C7"
          emissive="#0369A1"
          emissiveIntensity={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* 6. Orbiting Symbols & Satellites (matching user image) */}
      <group ref={orbitGroupRef}>
        {/* Code Tag: < / > */}
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
          <Html position={[-1.75, 0.65, 0.2]} center pointerEvents="none">
            <div className="font-mono font-bold text-cyan-300 text-sm tracking-wider select-none drop-shadow-[0_0_8px_rgba(56,189,248,0.9)] bg-black/40 px-1.5 py-0.5 rounded border border-cyan-500/30">
              &lt; / &gt;
            </div>
          </Html>
        </Float>

        {/* AI Tag: { AI } */}
        <Float speed={2.5} rotationIntensity={0.2} floatIntensity={0.4}>
          <Html position={[1.25, 1.15, -0.2]} center pointerEvents="none">
            <div className="font-mono font-bold text-fuchsia-300 text-xs tracking-wider select-none drop-shadow-[0_0_8px_rgba(232,121,249,0.9)] bg-black/40 px-1.5 py-0.5 rounded border border-fuchsia-500/30">
              &#123; AI &#125;
            </div>
          </Html>
        </Float>

        {/* Python Tag: py */}
        <Float speed={1.8} rotationIntensity={0.15} floatIntensity={0.3}>
          <Html position={[-1.3, -0.85, 0.3]} center pointerEvents="none">
            <div className="flex items-center gap-1 font-mono font-bold text-fuchsia-300 text-[11px] select-none">
              <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-400 inline-block shadow-[0_0_6px_#E879F9]" />
              <span>py</span>
            </div>
          </Html>
        </Float>

        {/* Binary Tag: 0 */}
        <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.25}>
          <Html position={[1.3, -0.45, 0.2]} center pointerEvents="none">
            <div className="font-mono font-semibold text-cyan-400/90 text-xs select-none drop-shadow-[0_0_6px_rgba(56,189,248,0.7)]">
              0
            </div>
          </Html>
        </Float>

        {/* Satellite Cyan Sphere */}
        <mesh position={[1.35, 0.28, 0]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={1}
          />
        </mesh>
      </group>
    </group>
  );
}

interface MiniCyberCoreProps {
  motionEnabled?: boolean;
}

export const MiniCyberCore: React.FC<MiniCyberCoreProps> = ({ motionEnabled: motionProp }) => {
  const { motionEnabled: contextMotion } = useMotionPreference();
  const isMotionActive = motionProp ?? contextMotion;

  if (!isMotionActive) {
    return (
      <div className="w-full h-full flex items-center justify-center relative bg-[#0D0B12]/90">
        <div className="relative w-28 h-28 rounded-full border border-[#38BDF8]/40 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border border-[#E879F9]/40 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-linear-to-tr from-[#38BDF8]/30 to-[#C084FC]/40 border border-[#38BDF8]/50 flex items-center justify-center">
              <span className="font-mono text-[11px] font-bold text-[#38BDF8]">&lt;/&gt;</span>
            </div>
          </div>
          <span className="absolute -top-2 right-2 font-mono text-[10px] text-[#E879F9] bg-[#0D0B12] px-1 rounded">
            &#123; AI &#125;
          </span>
          <span className="absolute -bottom-2 left-2 font-mono text-[10px] text-[#38BDF8] bg-[#0D0B12] px-1 rounded">
            py
          </span>
        </div>
      </div>
    );
  }

  return (
    <CanvasErrorBoundary>
      <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 0, 4.2], fov: 45 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 1.5]}
        >
          <ambientLight intensity={0.9} />
          <pointLight position={[4, 4, 4]} intensity={1.6} color="#38BDF8" />
          <pointLight position={[-4, -4, -4]} intensity={1.4} color="#E879F9" />
          <SubtleStars />
          <MiniCyberModel />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
            maxPolarAngle={Math.PI / 1.5}
            minPolarAngle={Math.PI / 3}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
};
