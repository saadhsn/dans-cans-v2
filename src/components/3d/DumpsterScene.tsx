"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TruckBody } from "./TruckModel";

export type DumpsterSceneProps = {
  rotation: number;
  reducedMotion: boolean;
  accent: string;
  active: boolean;
  mode: "truck" | "inspect";
};

export function RollOffDumpster({ accent }: { accent: string }) {
  const branding = useMemo(() => {
    // Large, high-contrast signage; intentionally mounted OUTSIDE the steel ribs.
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 500;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 1600, 500);
      gradient.addColorStop(0, "#07111f");
      gradient.addColorStop(1, "#172b3e");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1600, 500);
      ctx.strokeStyle = "#ff872f";
      ctx.lineWidth = 22;
      ctx.strokeRect(13, 13, 1574, 474);
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = "900 246px Arial, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("DANS", 495, 221);
      ctx.fillStyle = "#ff822b";
      ctx.fillText("CANS", 1120, 221);
      ctx.fillStyle = "#f7e8d4";
      ctx.font = "800 73px Arial, sans-serif";
      ctx.fillText("DUMPSTER RENTAL", 800, 397);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, []);

  useEffect(() => () => branding.dispose(), [branding]);

  const posts = [-1.72, -1.24, -0.76, -0.28, 0.2, 0.68, 1.16, 1.64];
  const steel = "#263441";
  const rim = "#b6430d";

  return (
    <group>
      {/* This is deliberately hollow, with an interior, instead of a solid box. */}
      <mesh position={[0, -0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[4, 0.13, 1.92]} />
        <meshStandardMaterial color={steel} metalness={0.61} roughness={0.47} />
      </mesh>
      {[-0.91, 0.91].map((z) => (
        <group key={z}>
          <mesh position={[0, 0.06, z]} castShadow receiveShadow>
            <boxGeometry args={[4.05, 1.28, 0.09]} />
            <meshStandardMaterial color={accent} metalness={0.48} roughness={0.39} />
          </mesh>
          <mesh position={[0, 0.72, z]} castShadow>
            <boxGeometry args={[4.2, 0.17, 0.19]} />
            <meshStandardMaterial color={rim} metalness={0.58} roughness={0.36} />
          </mesh>
          <mesh position={[0, -0.54, z + Math.sign(z) * 0.06]} castShadow>
            <boxGeometry args={[4.12, 0.14, 0.12]} />
            <meshStandardMaterial color={rim} metalness={0.55} roughness={0.43} />
          </mesh>
          {posts.map((x) => (
            <group key={x}>
              <mesh position={[x, 0.06, z + Math.sign(z) * 0.068]} castShadow>
                <boxGeometry args={[0.105, 1.23, 0.11]} />
                <meshStandardMaterial color={rim} metalness={0.6} roughness={0.39} />
              </mesh>
              {[0.56, -0.47].map((y) => (
                <mesh
                  key={y}
                  position={[x, y, z + Math.sign(z) * 0.125]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.032, 0.032, 0.02, 8]} />
                  <meshStandardMaterial color="#d6a36b" metalness={0.9} roughness={0.23} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
      {[-1.98, 1.98].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 1.28, 1.85]} />
            <meshStandardMaterial color={accent} metalness={0.47} roughness={0.42} />
          </mesh>
          <mesh position={[x, 0.72, 0]} castShadow>
            <boxGeometry args={[0.2, 0.16, 2.08]} />
            <meshStandardMaterial color={rim} metalness={0.55} roughness={0.39} />
          </mesh>
          {[-0.67, 0.67].map((z) => (
            <mesh key={z} position={[x + Math.sign(x) * 0.075, -0.01, z]} castShadow>
              <boxGeometry args={[0.09, 1.07, 0.1]} />
              <meshStandardMaterial color={rim} metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Underbody rails, reinforced corners, and industrial loading rollers. */}
      {[-0.68, 0.68].map((z) => (
        <mesh key={z} position={[0, -0.79, z]} castShadow>
          <boxGeometry args={[4.28, 0.17, 0.18]} />
          <meshStandardMaterial color="#1b2632" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      {[-1.56, 1.56].flatMap((x) => [-0.69, 0.69].map((z) => (
        <group key={x + ":" + z} position={[x, -0.9, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.17, 20]} />
            <meshStandardMaterial color="#101923" metalness={0.28} roughness={0.72} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.19, 16]} />
            <meshStandardMaterial color="#c8d3db" metalness={0.87} roughness={0.25} />
          </mesh>
        </group>
      )))}
      {/* Outer side billboard is raised in front of ribs for legible branding. */}
      {[-1, 1].map((side) => (
        <group key={"brand-" + side} position={[0, 0.14, side * 1.105]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.42, 0.99, 0.06]} />
            <meshStandardMaterial color="#111f2c" metalness={0.4} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.037]}>
            <planeGeometry args={[3.36, 0.93]} />
            <meshBasicMaterial map={branding} toneMapped={false} />
          </mesh>
          {[-1.57, 1.57].flatMap((x) => [-0.39, 0.39].map((y) => (
            <mesh key={x + ":" + y} position={[x, y, 0.046]}>
              <circleGeometry args={[0.026, 12]} />
              <meshStandardMaterial color="#d8e1e8" metalness={0.88} roughness={0.3} />
            </mesh>
          )))}
        </group>
      ))}
      {/* Reflective lower rails and small painted safety markers. */}
      {[-0.985, 0.985].map((z) => (
        <mesh key={"reflective-" + z} position={[0, -0.43, z]}>
          <boxGeometry args={[3.2, 0.065, 0.019]} />
          <meshStandardMaterial color="#ffd996" metalness={0.15} roughness={0.33} emissive="#b55b11" emissiveIntensity={0.12} />
        </mesh>
      ))}
    </group>
  );
}

function HeroModel({ rotation, reducedMotion, accent, mode }: DumpsterSceneProps) {
  const truck = useRef<THREE.Group>(null);
  const container = useRef<THREE.Group>(null);
  const truckPivot = useRef<THREE.Group>(null);

  useFrame(({ clock, camera }, delta) => {
    if (!truck.current || !container.current || !truckPivot.current) return;
    const inspect = mode === "inspect";
    const t = clock.getElapsedTime();
    const arrival = Math.min(1, t / 2.1);
    const eased = 1 - Math.pow(1 - arrival, 3);
    const truckX = inspect ? 8.4 : (reducedMotion ? 0 : -7.4 * (1 - eased));
    const x = inspect ? 0 : truckX - 0.85;
    const y = inspect ? 0 : 1.19;
    const turn = inspect ? rotation : -0.16;
    truck.current.position.x = THREE.MathUtils.damp(truck.current.position.x, truckX, 3.2, delta);
    container.current.position.x = THREE.MathUtils.damp(container.current.position.x, x, 3.2, delta);
    container.current.position.y = THREE.MathUtils.damp(container.current.position.y, y, 3.2, delta);
    container.current.rotation.y = THREE.MathUtils.damp(container.current.rotation.y, turn, 3, delta);
    const scale = inspect ? 1.08 : 0.92;
    container.current.scale.setScalar(THREE.MathUtils.damp(container.current.scale.x, scale, 3, delta));
    if (inspect && !reducedMotion) {
      container.current.position.y += Math.sin(t * 1.7) * 0.013;
    }
    // Keep the 3D container's label facing the viewer during the inspection.
    truckPivot.current.rotation.y = THREE.MathUtils.damp(
      truckPivot.current.rotation.y, inspect ? 0 : -0.1, 2.7, delta
    );
    const target = inspect
      ? new THREE.Vector3(5.8, 2.9, 6.9)
      : new THREE.Vector3(8.7, 3.8, 11.7);
    camera.position.lerp(target, 1 - Math.exp(-2.6 * delta));
    camera.lookAt(0, 0.12, 0);
  });

  return (
    <group ref={truckPivot}>
      <group ref={truck} position={[-7.4, 0, 0]}>
        <TruckBody tilt={0} />
      </group>
      <group ref={container} position={[-8.25, 1.19, 0]} scale={0.92}>
        <RollOffDumpster accent={accent} />
      </group>
    </group>
  );
}

export default function DumpsterScene(props: DumpsterSceneProps) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [8.7, 3.8, 11.7], fov: 36, near: 0.1, far: 65 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      shadows
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.0} />
      <hemisphereLight args={["#cfe2ff", "#172433", 1.7]} />
      <directionalLight position={[5, 8, 4]} intensity={3.7} color="#ffd3a0" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 2, -2]} intensity={15} color="#4e93dc" distance={11} />
      <pointLight position={[2, 2, -4]} intensity={13} color="#f49043" distance={9} />
      <HeroModel {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.11, 0]} receiveShadow>
        <circleGeometry args={[4.5, 48]} />
        <meshStandardMaterial color="#16212d" transparent opacity={0.2} roughness={1} />
      </mesh>
    </Canvas>
  );
}
