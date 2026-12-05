"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type DumpsterSceneProps = {
  rotation: number;
  reducedMotion: boolean;
  accent: string;
  active: boolean;
};

export function RollOffDumpster({ accent }: { accent: string }) {
  const branding = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(7,12,20,0.74)";
      ctx.fillRect(0, 25, 1024, 264);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 139px Arial, sans-serif";
      ctx.fillText("DAN'S CANS", 512, 129);
      ctx.fillStyle = "#ffca8a";
      ctx.font = "800 39px Arial, sans-serif";
      ctx.fillText("DUMPSTER RENTAL  •  CONNECTICUT", 512, 235);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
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
      {/* Reflective strips and a subtle silhouette break up the orange paint. */}
      {[-0.975, 0.975].map((z) => (
        <group key={"reflective-" + z}>
          <mesh position={[0, -0.35, z]}>
            <boxGeometry args={[2.94, 0.05, 0.015]} />
            <meshStandardMaterial color="#ffd996" metalness={0.2} roughness={0.33} emissive="#b55b11" emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, 0.15, z + Math.sign(z) * 0.004]} rotation={[0, z < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[2.67, 0.82]} />
            <meshBasicMaterial map={branding} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HeroModel(props: DumpsterSceneProps) {
  const pivot = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!pivot.current) return;
    const time = clock.getElapsedTime();
    pivot.current.rotation.y = THREE.MathUtils.damp(
      pivot.current.rotation.y,
      props.rotation + (props.reducedMotion ? 0 : Math.sin(time * 0.4) * 0.14),
      3, delta
    );
    pivot.current.position.y = props.reducedMotion ? 0 : Math.sin(time * 1.25) * 0.035;
  });

  return (
    <group ref={pivot} rotation={[0, -0.4, 0]} scale={0.99}>
      <RollOffDumpster accent={props.accent} />
    </group>
  );
}

export default function DumpsterScene(props: DumpsterSceneProps) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [5.4, 2.75, 6.8], fov: 35, near: 0.1, far: 65 }}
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
