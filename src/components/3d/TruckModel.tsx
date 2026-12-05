"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function TruckBody({ tilt }: { tilt: number }) {
  const bed = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (bed.current) bed.current.rotation.z = THREE.MathUtils.damp(bed.current.rotation.z, -tilt * 0.17, 3.8, delta);
  });

  const tire = "#0d151e";
  const steel = "#3d4a57";
  return (
    <group>
      {/* Heavy-duty frame / axle / six tires. */}
      <mesh position={[0.36, -0.38, 0]} castShadow>
        <boxGeometry args={[7.0, 0.24, 1.78]} />
        <meshStandardMaterial color="#2b3947" metalness={0.73} roughness={0.35} />
      </mesh>
      {[-2.48, -1.72, 2.84].flatMap((x) => [-0.93, 0.93].map((z) => (
        <group key={x + ":" + z} position={[x, -0.76, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.49, 0.49, 0.2, 24]} />
            <meshStandardMaterial color={tire} metalness={0.1} roughness={0.89} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.215, 20]} />
            <meshStandardMaterial color="#a1b0bd" metalness={0.93} roughness={0.19} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.23, 16]} />
            <meshStandardMaterial color="#293642" metalness={0.8} roughness={0.36} />
          </mesh>
        </group>
      )))}
      {/* Cabin: white body panels, broad windows, orange lower panels. */}
      <mesh position={[2.75, 0.48, 0]} castShadow>
        <boxGeometry args={[1.9, 1.94, 1.8]} />
        <meshStandardMaterial color="#e8edf2" metalness={0.23} roughness={0.39} />
      </mesh>
      <mesh position={[2.79, -0.29, 0]} castShadow>
        <boxGeometry args={[2.04, 0.31, 1.86]} />
        <meshStandardMaterial color="#e96b1d" metalness={0.35} roughness={0.44} />
      </mesh>
      <mesh position={[3.73, 0.75, 0]}>
        <boxGeometry args={[0.03, 0.86, 1.48]} />
        <meshStandardMaterial color="#17334a" metalness={0.55} roughness={0.18} />
      </mesh>
      {[-0.91, 0.91].map((z) => (
        <group key={"cab-" + z}>
          <mesh position={[2.88, 0.72, z]}>
            <boxGeometry args={[1.43, 0.9, 0.032]} />
            <meshStandardMaterial color="#1d4058" metalness={0.58} roughness={0.19} />
          </mesh>
          <mesh position={[3.51, 0.11, z]}>
            <boxGeometry args={[0.3, 0.16, 0.055]} />
            <meshStandardMaterial color="#e96b1d" metalness={0.3} roughness={0.28} />
          </mesh>
          <mesh position={[3.19, 0.08, z + Math.sign(z) * 0.037]}>
            <boxGeometry args={[0.63, 0.2, 0.02]} />
            <meshBasicMaterial color="#ffebc9" />
          </mesh>
          <mesh position={[2.25, 0.17, z + Math.sign(z) * 0.03]}>
            <boxGeometry args={[0.6, 0.23, 0.02]} />
            <meshStandardMaterial color="#e66c1f" roughness={0.4} />
          </mesh>
          <mesh position={[2.0, 1.02, z + Math.sign(z) * 0.20]} castShadow>
            <boxGeometry args={[0.32, 0.14, 0.16]} />
            <meshStandardMaterial color={steel} metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[3.8, -0.06, 0]}>
        <boxGeometry args={[0.14, 0.6, 1.7]} />
        <meshStandardMaterial color="#a8b2ba" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[3.89, -0.03, 0]}>
        <boxGeometry args={[0.024, 0.33, 1.17]} />
        <meshStandardMaterial color="#222d39" metalness={0.65} roughness={0.36} />
      </mesh>
      {/* Bed is articulated to suggest hydraulic unloading. */}
      <group ref={bed} position={[-0.79, 0.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[4.88, 0.17, 1.83]} />
          <meshStandardMaterial color="#44505a" metalness={0.75} roughness={0.34} />
        </mesh>
        {[-0.64, 0.64].map((z) => (
          <mesh key={z} position={[0, 0.18, z]} castShadow>
            <boxGeometry args={[4.9, 0.19, 0.13]} />
            <meshStandardMaterial color="#afbac2" metalness={0.8} roughness={0.28} />
          </mesh>
        ))}
      </group>
      <mesh position={[-2.37, -0.14, 0]} rotation={[0, 0, -0.25]} castShadow>
        <boxGeometry args={[1.34, 0.25, 0.25]} />
        <meshStandardMaterial color="#c7d5df" metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh position={[1.1, 1.22, -0.65]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 1.4, 12]} />
        <meshStandardMaterial color="#ccd7df" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[1.1, 1.9, -0.65]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.95]} />
        <meshStandardMaterial color="#e8681f" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

