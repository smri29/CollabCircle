"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import styles from "./kinetic-orbital-core.module.css";

type OrbitalMode = "intro" | "hero";

type KineticOrbitalCoreProps = {
  activeStage?: number | null;
  mode?: OrbitalMode;
  onActivate?: () => void;
};

type RingDefinition = {
  color: string;
  rotation: [number, number, number];
  orbitSpeed: number;
};

const rings: RingDefinition[] = [
  { color: "#67e8f9", rotation: [0.2, 0.18, 0], orbitSpeed: 0.16 },
  { color: "#60a5fa", rotation: [1.08, -0.3, Math.PI / 2], orbitSpeed: -0.12 },
  { color: "#5eead4", rotation: [0.62, 0.72, Math.PI], orbitSpeed: 0.1 },
  { color: "#bae6fd", rotation: [-0.58, 0.32, (Math.PI * 3) / 2], orbitSpeed: -0.14 },
];

function ParticleField() {
  const positions = useMemo(() => {
    const values: number[] = [];
    for (let index = 0; index < 150; index += 1) {
      const angle = index * 2.399963;
      const height = ((index * 37) % 100) / 100 * 2 - 1;
      const radius = Math.sqrt(1 - height * height) * (1.1 + (index % 9) * 0.07);
      values.push(Math.cos(angle) * radius, height * (1.1 + (index % 5) * 0.08), Math.sin(angle) * radius);
    }
    return new Float32Array(values);
  }, []);
  const points = useRef<THREE.Points>(null);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.1;
  });

  return (
    <points ref={points} rotation={[0.15, 0, -0.24]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#a5f3fc" size={0.014} transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function OrbitalRing({ active, definition }: { active: boolean; definition: RingDefinition }) {
  const ring = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ring.current) ring.current.rotation.z += delta * definition.orbitSpeed;
  });

  return (
    <group
      ref={ring}
      rotation={definition.rotation}
    >
      <mesh position={[1.03, 0, 0]} scale={active ? 1.55 : 1}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial color="#f5feff" blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position={[1.03, 0, 0]} scale={active ? 2 : 1.5}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial color={definition.color} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0.68, 0.12, 0]}>
        <sphereGeometry args={[0.014, 12, 12]} />
        <meshBasicMaterial color="#dffcff" transparent opacity={0.72} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position={[0.68, 0.12, 0]} scale={1.6}>
        <sphereGeometry args={[0.014, 12, 12]} />
        <meshBasicMaterial color={definition.color} transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OrbitalScene({ activeStage, mode, onActivate }: { activeStage?: number | null; mode: OrbitalMode; onActivate?: () => void }) {
  const core = useRef<THREE.Group>(null);
  const scale = mode === "intro" ? 1.2 : 1.08;

  useFrame((state, delta) => {
    if (!core.current) return;
    const targetX = state.pointer.y * 0.16;
    const targetY = state.pointer.x * 0.22;
    core.current.rotation.x = THREE.MathUtils.lerp(core.current.rotation.x, targetX, 0.035);
    core.current.rotation.y = THREE.MathUtils.lerp(core.current.rotation.y, targetY, 0.035);
    core.current.rotation.z += delta * 0.025;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.025;
    core.current.scale.setScalar(scale * pulse);
  });

  return (
    <group ref={core}>
      <pointLight color="#06b6d4" intensity={2.8} distance={4.2} />
      <pointLight color="#3b82f6" intensity={1.4} distance={3} position={[0.8, -0.5, 0.6]} />
      <mesh onClick={(event) => { event.stopPropagation(); onActivate?.(); }}>
        <sphereGeometry args={[0.43, 32, 32]} />
        <meshStandardMaterial color="#082c42" emissive="#087a98" emissiveIntensity={1.5} roughness={0.2} metalness={0.55} transparent opacity={0.72} toneMapped={false} />
      </mesh>
      <mesh rotation={[0.2, 0.3, 0]} scale={1.08}>
        <icosahedronGeometry args={[0.54, 1]} />
        <meshBasicMaterial color="#67e8f9" wireframe transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-0.4, 0.2, 0.3]} scale={1.18}>
        <octahedronGeometry args={[0.52, 1]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshBasicMaterial color="#dffcff" transparent opacity={0.64} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {rings.map((ring, index) => <OrbitalRing active={activeStage === index} definition={ring} key={index} />)}
      <ParticleField />
    </group>
  );
}

export function KineticOrbitalCore({ activeStage = null, mode = "hero", onActivate }: KineticOrbitalCoreProps) {
  return (
    <div className={`${styles.scene} ${mode === "intro" ? styles.introScene : styles.heroScene}`} aria-label="Kinetic Orbital Core visualization" role="img">
      <Canvas camera={{ position: [0, 0, mode === "intro" ? 3.6 : 4.2], fov: 42 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.32} />
        <OrbitalScene activeStage={activeStage} mode={mode} onActivate={onActivate} />
        <OrbitControls autoRotate={mode === "hero"} autoRotateSpeed={0.5} enablePan={false} enableZoom={false} makeDefault />
      </Canvas>
    </div>
  );
}
