"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RollOffDumpster } from "./DumpsterScene";

type DeliverySequenceProps = {
  progress: number;
  accent: string;
  reducedMotion: boolean;
  active: boolean;
};

function TruckBody({ tilt }: { tilt: number }) {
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

function DeliveryRig({ progress, accent, reducedMotion }: DeliverySequenceProps) {
  const truck = useRef<THREE.Group>(null);
  const dumpster = useRef<THREE.Group>(null);
  const clamp = THREE.MathUtils.clamp;
  const ease = (t: number) => t * t * (3 - 2 * t);

  useFrame((_, delta) => {
    if (!truck.current || !dumpster.current) return;
    const p = reducedMotion ? 1 : clamp(progress, 0, 1);
    const arrived = ease(clamp(p / 0.28, 0, 1));
    const lowered = ease(clamp((p - 0.29) / 0.36, 0, 1));
    const departed = ease(clamp((p - 0.66) / 0.34, 0, 1));
    const truckX = -6.0 * (1 - arrived) + 8.2 * departed;
    const binX = p < 0.29 ? truckX - 0.95 : THREE.MathUtils.lerp(-0.95, -2.5, lowered);
    const binY = THREE.MathUtils.lerp(1.14, -0.16, lowered);
    const unloadingTilt = Math.sin(lowered * Math.PI) * 0.16;

    const smoothing = 4.5;
    truck.current.position.x = THREE.MathUtils.damp(truck.current.position.x, truckX, smoothing, delta);
    dumpster.current.position.x = THREE.MathUtils.damp(dumpster.current.position.x, binX, smoothing, delta);
    dumpster.current.position.y = THREE.MathUtils.damp(dumpster.current.position.y, binY, smoothing, delta);
    dumpster.current.rotation.z = THREE.MathUtils.damp(dumpster.current.rotation.z, unloadingTilt, smoothing, delta);
  });

  const p = reducedMotion ? 1 : clamp(progress, 0, 1);
  const unload = clamp((p - 0.29) / 0.36, 0, 1);

  return (
    <>
      <group ref={truck} position={[-6.0, 0, 0]}>
        <TruckBody tilt={Math.sin(unload * Math.PI)} />
      </group>
      <group ref={dumpster} position={[-6.95, 1.14, 0]}>
        <RollOffDumpster accent={accent} />
      </group>
    </>
  );
}

export default function DeliverySequence(props: DeliverySequenceProps) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "demand"}
      dpr={[1, 1.4]}
      camera={{ position: [6.5, 3.7, 11.5], fov: 41, near: 0.1, far: 100 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      shadows
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.55} />
      <hemisphereLight args={["#adc3e1", "#101f2a", 1.45]} />
      <directionalLight position={[5, 9, 5]} intensity={3.0} color="#fbd2a4" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 2, 3]} color="#7bb6ee" intensity={12} distance={12} />
      <pointLight position={[1, 2, -4]} color="#ff8c39" intensity={12} distance={12} />
      <DeliveryRig {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.13, 0]} receiveShadow>
        <planeGeometry args={[36, 30]} />
        <meshStandardMaterial color="#142332" transparent opacity={0.38} roughness={1} />
      </mesh>
    </Canvas>
  );
}
