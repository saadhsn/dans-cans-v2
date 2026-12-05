"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const smooth = (x: number) => {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

function House() {
  return (
    <group position={[0, 0, -7.7]}>
      {/* Architectural context: residential house, garage and welcoming front door. */}
      <mesh position={[-1.7, 0.64, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 3.5, 4.8]} />
        <meshStandardMaterial color="#d4d5cc" roughness={0.88} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[-1.7, 2.66, -0.5 + side * 1.28]} rotation={[side * 0.43, 0, 0]} castShadow>
          <boxGeometry args={[9.35, 0.22, 3.25]} />
          <meshStandardMaterial color="#344354" metalness={0.25} roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[3.76, 0.40, -0.4]} castShadow>
        <boxGeometry args={[5, 3.1, 4.7]} />
        <meshStandardMaterial color="#adb8bf" roughness={0.84} />
      </mesh>
      <mesh position={[3.77, 2.13, -0.4]} castShadow>
        <boxGeometry args={[5.35, 0.26, 5.15]} />
        <meshStandardMaterial color="#344351" roughness={0.8} />
      </mesh>
      <mesh position={[3.93, 0.11, 1.983]}>
        <boxGeometry args={[4.05, 2.28, 0.09]} />
        <meshStandardMaterial color="#f2f0e9" roughness={0.75} />
      </mesh>
      {[0.72, 0.2, -0.34, -0.88].map((y) => (
        <mesh key={y} position={[3.93, y, 2.04]}>
          <boxGeometry args={[4.05, 0.054, 0.05]} />
          <meshStandardMaterial color="#a7b1b8" metalness={0.3} roughness={0.65} />
        </mesh>
      ))}
      {/* Door, glass panes, porch, shutters. */}
      <mesh position={[-2.1, 0.24, 1.97]}>
        <boxGeometry args={[1.03, 2.31, 0.1]} />
        <meshStandardMaterial color="#2e596e" metalness={0.25} roughness={0.46} />
      </mesh>
      <mesh position={[-1.71, 0.15, 2.04]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#ffdc8e" metalness={0.75} roughness={0.24} />
      </mesh>
      {[-4.55, -0.04].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.95, 1.96]}>
            <boxGeometry args={[1.45, 1.35, 0.075]} />
            <meshStandardMaterial color="#182d3e" metalness={0.35} roughness={0.28} />
          </mesh>
          <mesh position={[x, 0.95, 2.012]}>
            <boxGeometry args={[0.095, 1.4, 0.09]} />
            <meshStandardMaterial color="#f7f2e5" roughness={0.75} />
          </mesh>
          <mesh position={[x, 0.95, 2.012]}>
            <boxGeometry args={[1.48, 0.095, 0.09]} />
            <meshStandardMaterial color="#f7f2e5" roughness={0.75} />
          </mesh>
          {[-0.86, 0.86].map((s) => (
            <mesh key={s} position={[x + s, 0.95, 2.03]}>
              <boxGeometry args={[0.27, 1.46, 0.085]} />
              <meshStandardMaterial color="#3d6073" roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[-2.09, -1.08, 2.5]} receiveShadow>
        <boxGeometry args={[1.95, 0.17, 1.07]} />
        <meshStandardMaterial color="#8d969a" roughness={0.85} />
      </mesh>
      <pointLight position={[-2.98, 1.56, 2.3]} color="#ffb96f" intensity={6} distance={6} />
      <mesh position={[-2.98, 1.6, 2.02]}>
        <boxGeometry args={[0.16, 0.35, 0.12]} />
        <meshStandardMaterial color="#ffc775" emissive="#ffb45c" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function Tree({ x, z, size = 1 }: { x: number; z: number; size?: number }) {
  return (
    <group position={[x, -1.09, z]} scale={size}>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.28, 2.9, 8]} />
        <meshStandardMaterial color="#6e5341" roughness={0.97} />
      </mesh>
      {[[0, 3.05, 0], [0.6, 2.85, -0.15], [-0.5, 2.83, 0.12], [0, 3.74, 0]].map((xyz, i) => (
        <mesh key={i} position={xyz as [number, number, number]} castShadow>
          <icosahedronGeometry args={[1.12 - i * 0.09, 1]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#365d4c" : "#4d7a55"} roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function DrivewayEnvironment() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.17, -1]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#355243" roughness={1} />
      </mesh>
      {/* A wide, neutral-grey driveway physically leading to the house. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, -1.135, -1.8]} receiveShadow>
        <planeGeometry args={[16.3, 10.8]} />
        <meshStandardMaterial color="#87939b" roughness={0.97} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, -1.119, -1.8]} receiveShadow>
        <planeGeometry args={[15.5, 10.2]} />
        <meshStandardMaterial color="#a8afb1" roughness={1} />
      </mesh>
      {[-1.8, 1.8].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0.9, -1.1, z]} receiveShadow>
          <planeGeometry args={[15.3, 0.04]} />
          <meshStandardMaterial color="#e4e6db" roughness={1} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.122, 5.28]} receiveShadow>
        <planeGeometry args={[50, 3.7]} />
        <meshStandardMaterial color="#283642" roughness={0.98} />
      </mesh>
      {/* Driveway entry edging and lawn strips. */}
      {[-8.15, 9.05].map((x) => (
        <mesh key={x} position={[x, -1.02, -1.8]}>
          <boxGeometry args={[0.13, 0.2, 10.85]} />
          <meshStandardMaterial color="#d5d6ce" roughness={0.91} />
        </mesh>
      ))}
      <House />
      <Tree x={-10.1} z={-7.4} size={1.1} />
      <Tree x={11.8} z={-8.9} size={1.25} />
      <Tree x={-12.1} z={2.8} size={0.9} />
      {[[-7.9, -4.1],[-7.95, -5.2],[-8.1, -3.0],[9.7,-4],[9.85,-5.1],[10.1,-3]].map(([x,z],i)=>(
        <mesh key={i} position={[x, -0.85, z]} castShadow>
          <icosahedronGeometry args={[0.48 + (i % 2) * 0.12, 1]} />
          <meshStandardMaterial color={i % 2 ? "#49775a" : "#365c4a"} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/** Stylized avatars for the storyboard, not real employees or customers. */
export function LoadingPerson({
  progress, index, crew,
}: { progress: number; index: number; crew: boolean }) {
  const person = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const carried = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!person.current || !leftLeg.current || !rightLeg.current || !arm.current || !carried.current) return;
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const start = 0.43 + index * 0.048;
    const t = THREE.MathUtils.clamp((p - start) / 0.225, 0, 1);
    const approach = smooth(t / 0.56);
    const withdraw = smooth((t - 0.73) / 0.27);
    const x = THREE.MathUtils.lerp(3.2 + index * 1.25, -0.95 + index * 0.48, approach) + withdraw * (4.25 + index * .68);
    person.current.position.x = THREE.MathUtils.damp(person.current.position.x, x, 7.5, delta);
    const standing = p >= start && p < 0.765;
    person.current.visible = standing;
    person.current.position.z = 1.55 + index * 0.67;
    person.current.rotation.y = THREE.MathUtils.damp(person.current.rotation.y, withdraw > .05 ? 0 : Math.PI, 6, delta);
    const gait = (approach > .02 && approach < .97) || (withdraw > .02 && withdraw < .97);
    const step = gait ? Math.sin(clock.elapsedTime * 12 + index * 1.8) * 0.42 : 0;
    leftLeg.current.rotation.z = step;
    rightLeg.current.rotation.z = -step;
    arm.current.rotation.z = THREE.MathUtils.damp(arm.current.rotation.z, t > .55 && t < .83 ? -0.92 : -0.25, 8, delta);
    carried.current.visible = t < .76;
    carried.current.position.y = t > .52 ? THREE.MathUtils.lerp(0, .36, smooth((t-.52)/.28)) : 0;
  });
  const shirt = crew ? (index ? "#e76a1e" : "#e9b658") : (index ? "#54789a" : "#2f5e8b");
  return (
    <group ref={person} position={[3.2 + index * 1.25, -1.08, 1.55 + index * 0.67]} scale={0.88}>
      <mesh position={[0, 1.79, 0]} castShadow>
        <sphereGeometry args={[0.27, 14, 12]} />
        <meshStandardMaterial color={index ? "#a76b45" : "#dba783"} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.01, -0.04]}>
        <sphereGeometry args={[0.255, 12, 8, 0, Math.PI * 2, 0, Math.PI * .4]} />
        <meshStandardMaterial color="#252b34" roughness={0.96} />
      </mesh>
      <mesh position={[0, 1.17, 0]} castShadow>
        <capsuleGeometry args={[0.30, 0.60, 3, 8]} />
        <meshStandardMaterial color={shirt} roughness={0.86} />
      </mesh>
      {[-0.18, 0.18].map((x, n)=>(
        <group key={x} position={[x, .76, 0]} ref={n === 0 ? leftLeg : rightLeg}>
          <mesh position={[0, -0.29, 0]} castShadow>
            <capsuleGeometry args={[0.13, 0.5, 2, 7]} />
            <meshStandardMaterial color="#283342" roughness={.9} />
          </mesh>
          <mesh position={[0, -0.66, 0.09]}>
            <boxGeometry args={[.29,.12,.46]} />
            <meshStandardMaterial color="#151f2d" roughness={.84}/>
          </mesh>
        </group>
      ))}
      <mesh position={[-0.42, 1.15, 0]} rotation={[0,0,-.4]} castShadow>
        <capsuleGeometry args={[.115,.5,2,7]} />
        <meshStandardMaterial color={shirt} roughness={.89}/>
      </mesh>
      <group ref={arm} position={[.35,1.43,0]}>
        <mesh position={[.13,-.28,0]} rotation={[0,0,-.15]} castShadow>
          <capsuleGeometry args={[.115,.55,2,7]} />
          <meshStandardMaterial color={shirt} roughness={.9}/>
        </mesh>
      </group>
      <group ref={carried} position={[0,1.15,.45]}>
        {index === 0 ? (
          <mesh castShadow>
            <boxGeometry args={[.65,.52,.59]}/>
            <meshStandardMaterial color="#a67743" roughness={.95}/>
          </mesh>
        ) : (
          <mesh castShadow>
            <icosahedronGeometry args={[.43,1]}/>
            <meshStandardMaterial color="#24252a" roughness={.94} flatShading/>
          </mesh>
        )}
      </group>
    </group>
  );
}

/** Visible trash accumulates incrementally during the loading stage. */
export function DumpsterContents({ progress }: { progress: number }) {
  const items: { x: number; z: number; y: number; kind: "box" | "bag" | "plank"; color: string }[] = [
    { x:-1.22, z:-.34,y:.12,kind:"box",color:"#976f4b" },
    { x:-.38, z:.39,y:.10,kind:"bag",color:"#20232b" },
    { x:.62, z:-.25,y:.22,kind:"box",color:"#c39557" },
    { x:1.37, z:.23,y:.12,kind:"bag",color:"#333a3e" },
    { x:-1.38, z:.32,y:.54,kind:"plank",color:"#806c56" },
    { x:-.07, z:-.29,y:.53,kind:"bag",color:"#3f4545" },
    { x:.88, z:.35,y:.58,kind:"box",color:"#ac8049" },
    { x:1.38, z:-.34,y:.53,kind:"plank",color:"#bd925d" },
    { x:-.85,z:.21,y:.77,kind:"bag",color:"#252933" },
  ];
  const fill = smooth((progress - .43)/.29);
  return (
    <group>
      {items.map((item, i) => {
        const visible = THREE.MathUtils.clamp((fill*items.length - i) * 1.7, 0, 1);
        return (
          <group key={i} position={[item.x, item.y + .43 * (1-visible), item.z]} scale={Math.max(.001, visible)}>
            {item.kind === "bag" ? (
              <mesh castShadow rotation={[.2, i*.5, -.12]}>
                <icosahedronGeometry args={[.4,1]}/>
                <meshStandardMaterial color={item.color} roughness={.96} flatShading />
              </mesh>
            ) : (
              <mesh castShadow rotation={[.06, i*.27, item.kind==="plank" ? .25 : 0]}>
                <boxGeometry args={item.kind==="plank" ? [1.16,.14,.28] : [.68,.48,.53]}/>
                <meshStandardMaterial color={item.color} roughness={.93}/>
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
