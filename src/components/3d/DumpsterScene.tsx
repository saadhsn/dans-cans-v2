"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type DumpsterSceneProps = {
  rotation: number;
  reducedMotion: boolean;
  accent: string;
};

function Dumpster({ rotation, reducedMotion, accent }: DumpsterSceneProps) {
  const group = useRef<THREE.Group>(null);
  const decal = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 146px Arial, sans-serif";
      ctx.fillText("DANS CANS", 512, 130);
      ctx.fillStyle = "#fff";
      ctx.font = "700 28px Arial, sans-serif";
      ctx.fillText("LOCAL  •  RELIABLE  •  DRIVEWAY SAFE", 512, 222);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, []);

  useEffect(() => () => decal.dispose(), [decal]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const time = clock.getElapsedTime();
    const target = rotation + (reducedMotion ? 0 : time * 0.07);
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y, target, 2.7, delta
    );
    group.current.position.y = reducedMotion ? 0 : Math.sin(time * 1.35) * 0.035;
  });

  const beam = "#b9470d";
  const body = accent;
  const steel = "#26313b";
  const ribs = [-1.56, -1.12, -0.68, -0.24, 0.2, 0.64, 1.08, 1.52];

  return (
    <group ref={group} rotation={[0.05, -0.2, -0.025]} scale={0.91}>
      {/* The bin is deliberately open: visible floor and internal walls. */}
      <mesh position={[0, -0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.88, 0.16, 1.94]} />
        <meshStandardMaterial color={steel} metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.06, 0.9]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 1.27, 0.095]} />
        <meshStandardMaterial color={body} metalness={0.44} roughness={0.39} />
      </mesh>
      <mesh position={[0, 0.06, -0.9]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 1.27, 0.095]} />
        <meshStandardMaterial color={body} metalness={0.44} roughness={0.39} />
      </mesh>
      {[-1.91, 1.91].map((x) => (
        <mesh key={"end"+x} position={[x, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, 1.28, 1.81]} />
          <meshStandardMaterial color={body} metalness={0.44} roughness={0.38} />
        </mesh>
      ))}
      {/* Rolled steel upper rim and reinforcing posts. */}
      {[-0.91, 0.91].map((z) => (
        <group key={"long"+z}>
          <mesh position={[0, 0.74, z]} castShadow>
            <boxGeometry args={[4.09, 0.16, 0.2]} />
            <meshStandardMaterial color={beam} metalness={0.5} roughness={0.38} />
          </mesh>
          {ribs.map((x) => (
            <mesh key={x} position={[x, 0.08, z + Math.sign(z) * 0.063]} castShadow>
              <boxGeometry args={[0.105, 1.24, 0.11]} />
              <meshStandardMaterial color={beam} metalness={0.45} roughness={0.44} />
            </mesh>
          ))}
        </group>
      ))}
      {[-1.93, 1.93].map((x) => (
        <mesh key={"short"+x} position={[x, 0.74, 0]} castShadow>
          <boxGeometry args={[0.18, 0.16, 2.06]} />
          <meshStandardMaterial color={beam} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {/* Twin loading rails / rollers under the dumpster. */}
      {[-0.67, 0.67].map((z) => (
        <mesh key={"rail"+z} position={[0, -0.78, z]} castShadow>
          <boxGeometry args={[4.15, 0.13, 0.18]} />
          <meshStandardMaterial color="#17212b" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      {[-1.5, 1.5].flatMap((x) => [-0.68, 0.68].map((z) => (
        <group key={x+"-"+z} position={[x, -0.91, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.23, 0.23, 0.18, 20]} />
            <meshStandardMaterial color="#111820" metalness={0.35} roughness={0.7} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.185, 16]} />
            <meshStandardMaterial color="#9babb9" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      )))}
      {/* Brand paint is generated locally, so no external model or texture is required. */}
      <mesh position={[0, 0.13, 0.953]}>
        <planeGeometry args={[2.5, 0.65]} />
        <meshBasicMaterial map={decal} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.13, -0.953]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.5, 0.65]} />
        <meshBasicMaterial map={decal} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function DumpsterScene(props: DumpsterSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [5.4, 2.9, 6.1], fov: 36, near: 0.1, far: 70 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      shadows
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={1.6} />
      <hemisphereLight args={["#e3edff", "#1a1a20", 2.1]} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={4.2}
        color="#ffd5aa"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-4, 2, 1]} intensity={18} color="#67b8ff" distance={9} />
      <pointLight position={[1, 2, -3]} intensity={14} color="#ff923f" distance={7} />
      <Dumpster {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.08, 0]} receiveShadow>
        <circleGeometry args={[4.9, 50]} />
        <meshStandardMaterial color="#101a27" transparent opacity={0.2} roughness={1} />
      </mesh>
    </Canvas>
  );
}
