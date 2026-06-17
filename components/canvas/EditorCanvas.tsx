"use client";

import * as THREE from "three";
import Viewer3D from "./Viewer3D";
import { useEditorStore } from "@/lib/store";

export default function EditorCanvas() {
  const arts = useEditorStore((s) => s.arts);
  const placements = useEditorStore((s) => s.placements);
  const placingArtId = useEditorStore((s) => s.placingArtId);
  const selectedPlacementId = useEditorStore((s) => s.selectedPlacementId);
  const addPlacement = useEditorStore((s) => s.addPlacement);
  const selectPlacement = useEditorStore((s) => s.selectPlacement);

  const decals = placements
    .map((placement) => {
      const art = arts.find((a) => a.id === placement.artId);
      return art ? { placement, artUrl: art.url } : null;
    })
    .filter((d): d is { placement: typeof placements[number]; artUrl: string } => d !== null);

  function handleBodyClick(point: THREE.Vector3, normal: THREE.Vector3) {
    if (placingArtId) {
      addPlacement({
        artId: placingArtId,
        position: point.toArray() as [number, number, number],
        normal: normal.toArray() as [number, number, number],
        rotation: 0,
      });
    } else {
      selectPlacement(null);
    }
  }

  return (
    <Viewer3D
      decals={decals}
      selectedId={selectedPlacementId}
      onSelectDecal={selectPlacement}
      onBodyClick={handleBodyClick}
    />
  );
}
