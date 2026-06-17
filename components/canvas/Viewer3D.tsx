"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three";
import Mannequin from "./Mannequin";
import PlacedDecal from "./PlacedDecal";
import { BodyMeshesProvider } from "./body-meshes-context";
import type { Placement } from "@/lib/types";

export interface DecalEntry {
  placement: Placement;
  artUrl: string;
}

interface Viewer3DProps {
  decals: DecalEntry[];
  selectedId?: string | null;
  onSelectDecal?: (id: string) => void;
  onBodyClick?: (point: THREE.Vector3, normal: THREE.Vector3) => void;
  readOnly?: boolean;
}

export default function Viewer3D({
  decals,
  selectedId = null,
  onSelectDecal,
  onBodyClick,
  readOnly = false,
}: Viewer3DProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 1, 3.6], fov: 35 }}
      className="touch-none"
    >
      <color attach="background" args={["#15171c"]} />
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[2, 4, 3]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Suspense fallback={null}>
        <Environment preset="city" />
        <BodyMeshesProvider>
          <Mannequin onBodyClick={onBodyClick} />
          {decals.map(({ placement, artUrl }) => (
            <PlacedDecal
              key={placement.id}
              placement={placement}
              artUrl={artUrl}
              selected={selectedId === placement.id}
              readOnly={readOnly}
              onSelect={() => onSelectDecal?.(placement.id)}
            />
          ))}
        </BodyMeshesProvider>
      </Suspense>
      <OrbitControls
        target={[0, 1, 0]}
        minDistance={1}
        maxDistance={5}
        enablePan={false}
      />
    </Canvas>
  );
}
