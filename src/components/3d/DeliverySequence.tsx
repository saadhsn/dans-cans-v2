"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RollOffDumpster } from "./DumpsterScene";
import { TruckBody } from "./TruckModel";

type DeliverySequenceProps = {
  progress: number;
  accent: string;
  reducedMotion: boolean;
  active: boolean;
};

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
