"use client";

import { useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { registerBodyMesh, useBodyMeshes } from "./body-meshes-context";

const MATERIAL_PROPS = {
  color: "#d8d2c4",
  roughness: 0.6,
  metalness: 0.05,
};

interface MannequinProps {
  onBodyClick?: (point: THREE.Vector3, normal: THREE.Vector3) => void;
}

export default function Mannequin({ onBodyClick }: MannequinProps) {
  const bodyMeshesRef = useBodyMeshes();
  const groupRef = useRef<THREE.Group>(null);

  function handleClick(event: ThreeEvent<MouseEvent>) {
    if (!onBodyClick || !event.face) return;
    event.stopPropagation();
    const normal = event.face.normal
      .clone()
      .transformDirection(event.object.matrixWorld);
    onBodyClick(event.point.clone(), normal);
  }

  const register = (mesh: THREE.Mesh | null) =>
    registerBodyMesh(bodyMeshesRef, mesh);

  return (
    <group ref={groupRef} onClick={handleClick}>
      {/* base */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[0.45, 0.5, 0.06, 32]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.8} />
      </mesh>

      {/* legs */}
      {[-0.13, 0.13].map((x) => (
        <mesh
          key={`leg-${x}`}
          ref={register}
          position={[x, 0.5, 0]}
          castShadow
        >
          <capsuleGeometry args={[0.1, 0.7, 8, 16]} />
          <meshStandardMaterial {...MATERIAL_PROPS} />
        </mesh>
      ))}

      {/* torso */}
      <mesh ref={register} position={[0, 1.28, 0]} castShadow>
        <capsuleGeometry args={[0.24, 0.55, 8, 16]} />
        <meshStandardMaterial {...MATERIAL_PROPS} />
      </mesh>

      {/* arms */}
      {[-0.36, 0.36].map((x) => (
        <mesh
          key={`arm-${x}`}
          ref={register}
          position={[x, 1.25, 0]}
          castShadow
        >
          <capsuleGeometry args={[0.07, 0.6, 8, 16]} />
          <meshStandardMaterial {...MATERIAL_PROPS} />
        </mesh>
      ))}

      {/* neck */}
      <mesh ref={register} position={[0, 1.66, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.1, 16]} />
        <meshStandardMaterial {...MATERIAL_PROPS} />
      </mesh>

      {/* head */}
      <mesh ref={register} position={[0, 1.84, 0]} castShadow>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial {...MATERIAL_PROPS} />
      </mesh>
    </group>
  );
}
