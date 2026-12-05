"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RollOffDumpster } from "./DumpsterScene";
import { TruckBody } from "./TruckModel";
import { DrivewayEnvironment, LoadingPerson, DumpsterContents } from "./DrivewayEnvironment";

export type StoryService = "rental" | "junk";

type DeliverySequenceProps = {
  progress: number;
  accent: string;
  reducedMotion: boolean;
  active: boolean;
  service: StoryService;
};

const clamp01 = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const eased = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

function ResidentialDelivery({ progress, accent, service }: DeliverySequenceProps) {
  const truck = useRef<THREE.Group>(null);
  const dumpster = useRef<THREE.Group>(null);
  const binContents = useRef<THREE.Group>(null);
  const truckWheels = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (!truck.current || !dumpster.current || !binContents.current || !truckWheels.current) return;

    const p = clamp01(progress);
    const arrive = eased(p / .18);
    const unload = eased((p - .18) / .22);
    const exit = eased((p - .40) / .085);
    const returnForPickup = eased((p - .71) / .115);
    const reload = eased((p - .825) / .105);
    const depart = eased((p - .93) / .07);

    // Real driveway: the truck drives in, leaves the dumpster, later backs in for pickup.
    let truckX = -9.2 + 9.2 * arrive;
    if (p > .40) truckX = 9.4 * exit;
    if (p > .71) truckX = 9.4 * (1 - returnForPickup);
    if (p > .93) truckX = 9.4 * depart;

    let binX: number;
    let binY: number;
    let tilt: number;
    if (p <= .18) {
      binX = truckX - .92;
      binY = 1.16;
      tilt = 0;
    } else if (p <= .40) {
      binX = THREE.MathUtils.lerp(-.92, -2.1, unload);
      binY = THREE.MathUtils.lerp(1.16, -.01, unload);
      tilt = Math.sin(unload * Math.PI) * .19;
    } else if (p <= .825) {
      binX = -2.1;
      binY = -.01;
      tilt = 0;
    } else if (p <= .93) {
      binX = THREE.MathUtils.lerp(-2.1, -.92, reload);
      binY = THREE.MathUtils.lerp(-.01, 1.16, reload);
      tilt = -Math.sin(reload * Math.PI) * .17;
    } else {
      binX = truckX - .92;
      binY = 1.16;
      tilt = 0;
    }

    const k = 9;
    truck.current.position.x = THREE.MathUtils.damp(truck.current.position.x, truckX, k, dt);
    dumpster.current.position.x = THREE.MathUtils.damp(dumpster.current.position.x, binX, k, dt);
    dumpster.current.position.y = THREE.MathUtils.damp(dumpster.current.position.y, binY, k, dt);
    dumpster.current.rotation.z = THREE.MathUtils.damp(dumpster.current.rotation.z, tilt, k, dt);
    truckWheels.current.rotation.y = 0; // truck retains a stable forward orientation while maneuvering

    // Keep all contents parented inside the container during pickup and departure.
    binContents.current.visible = p >= .425;
  });

  return (
    <>
      <DrivewayEnvironment />
      <group ref={truck} position={[-9.2, 0, 0]}>
        <group ref={truckWheels}>
          <TruckBody tilt={Math.max(
            Math.sin(eased((progress - .18) / .22) * Math.PI) * .75,
            Math.sin(eased((progress - .825) / .105) * Math.PI) * .75,
          )} />
        </group>
      </group>
      <group ref={dumpster} position={[-10.12, 1.16, 0]}>
        <RollOffDumpster accent={accent} />
        <group ref={binContents}>
          <DumpsterContents progress={progress} />
        </group>
      </group>
      <LoadingPerson progress={progress} index={0} crew={service === "junk"} />
      <LoadingPerson progress={progress} index={1} crew={service === "junk"} />
    </>
  );
}

function ResidentialCamera() {
  useFrame(({ camera, size }, delta) => {
    const narrow = size.width < 690;
    const destination = narrow
      ? new THREE.Vector3(11.0, 8.1, 22.6)
      : new THREE.Vector3(10.4, 6.15, 16.4);
    camera.position.lerp(destination, 1 - Math.exp(-3 * delta));
    camera.lookAt(0, 0.25, -2.25);
  });
  return null;
}

export default function DeliverySequence(props: DeliverySequenceProps) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "demand"}
      dpr={[1, 1.35]}
      camera={{ position: [10.4, 6.15, 16.4], fov: 43, near: 0.1, far: 125 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      shadows
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#111d2c"]} />
      <fog attach="fog" args={["#142638", 20, 54]} />
      <ambientLight intensity={1.6} />
      <hemisphereLight args={["#e7eefb", "#294035", 2]} />
      <directionalLight
        position={[2, 10, 5]}
        color="#ffddae"
        intensity={3.0}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-17}
        shadow-camera-right={17}
        shadow-camera-top={17}
        shadow-camera-bottom={-17}
      />
      <pointLight position={[-7, 3, 2]} color="#78b6f5" intensity={8} distance={17} />
      <pointLight position={[8, 3, 1]} color="#ff9b51" intensity={9} distance={16} />
      <ResidentialCamera />
      <ResidentialDelivery {...props} />
    </Canvas>
  );
}
