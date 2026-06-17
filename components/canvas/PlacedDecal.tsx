"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { computeDecalOrientation, getDecalBasis, DECAL_DEPTH } from "@/lib/decal";
import { useEditorStore } from "@/lib/store";
import { useBodyMeshes } from "./body-meshes-context";
import type { Placement } from "@/lib/types";

type DragMode = "move" | "resize" | "rotate" | null;

interface PlacedDecalProps {
  placement: Placement;
  artUrl: string;
  selected: boolean;
  readOnly?: boolean;
  onSelect?: () => void;
}

export default function PlacedDecal({
  placement,
  artUrl,
  selected,
  readOnly = false,
  onSelect,
}: PlacedDecalProps) {
  const texture = useTexture(artUrl, (loaded) => {
    const t = Array.isArray(loaded) ? loaded[0] : loaded;
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
  });

  const bodyMeshesRef = useBodyMeshes();
  const { camera, raycaster, gl } = useThree();
  const updatePlacement = useEditorStore((s) => s.updatePlacement);

  const placementRef = useRef(placement);
  useEffect(() => {
    placementRef.current = placement;
  }, [placement]);

  const dragMode = useRef<DragMode>(null);

  const orientation = useMemo(
    () =>
      computeDecalOrientation(
        placement.position,
        placement.normal,
        placement.rotation,
      ),
    [placement.position, placement.normal, placement.rotation],
  );
  const { right, up } = useMemo(() => getDecalBasis(orientation), [orientation]);

  const center = useMemo(
    () => new THREE.Vector3(...placement.position),
    [placement.position],
  );
  const normalVec = useMemo(
    () => new THREE.Vector3(...placement.normal),
    [placement.normal],
  );

  const [geometries, setGeometries] = useState<THREE.BufferGeometry[]>([]);
  useEffect(() => {
    const size = new THREE.Vector3(placement.width, placement.height, DECAL_DEPTH);
    const geos = bodyMeshesRef.current
      .map((mesh) => new DecalGeometry(mesh, center, orientation, size))
      .filter((g) => (g.attributes.position?.count ?? 0) > 0);
    setGeometries(geos);
  }, [bodyMeshesRef, center, orientation, placement.width, placement.height]);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        side: THREE.DoubleSide,
      }),
    [texture],
  );

  useEffect(() => {
    if (readOnly) return;

    function getHit(clientX: number, clientY: number) {
      const rect = gl.domElement.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      return raycaster.intersectObjects(bodyMeshesRef.current, false)[0] ?? null;
    }

    function onMove(e: PointerEvent) {
      const mode = dragMode.current;
      if (!mode) return;
      const hit = getHit(e.clientX, e.clientY);
      if (!hit || !hit.face) return;

      const current = placementRef.current;
      const point = hit.point;

      if (mode === "move") {
        const normalWorld = hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld);
        updatePlacement(current.id, {
          position: point.toArray() as [number, number, number],
          normal: normalWorld.toArray() as [number, number, number],
        });
        return;
      }

      const c = new THREE.Vector3(...current.position);
      const n = new THREE.Vector3(...current.normal);

      if (mode === "resize") {
        const o = computeDecalOrientation(current.position, current.normal, current.rotation);
        const basis = getDecalBasis(o);
        const rel = point.clone().sub(c);
        const halfW = Math.max(0.05, Math.abs(rel.dot(basis.right)));
        const halfH = Math.max(0.05, Math.abs(rel.dot(basis.up)));
        updatePlacement(current.id, { width: halfW * 2, height: halfH * 2 });
        return;
      }

      if (mode === "rotate") {
        const o0 = computeDecalOrientation(current.position, current.normal, 0);
        const basis0 = getDecalBasis(o0);
        const rel = point.clone().sub(c).projectOnPlane(n);
        const angle = Math.atan2(rel.dot(basis0.right), rel.dot(basis0.up));
        updatePlacement(current.id, { rotation: angle });
      }
    }

    function onUp() {
      dragMode.current = null;
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [readOnly, camera, raycaster, gl, bodyMeshesRef, updatePlacement]);

  const halfW = placement.width / 2;
  const halfH = placement.height / 2;
  const lift = normalVec.clone().multiplyScalar(0.03);

  const corners = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].map(([sx, sy]) =>
    center
      .clone()
      .add(right.clone().multiplyScalar(sx * halfW))
      .add(up.clone().multiplyScalar(sy * halfH))
      .add(lift),
  );

  const rotateHandlePos = center
    .clone()
    .add(up.clone().multiplyScalar(halfH + 0.08))
    .add(lift);

  const startDrag = useCallback(
    (mode: DragMode) => (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect?.();
      if (!readOnly) dragMode.current = mode;
    },
    [onSelect, readOnly],
  );

  return (
    <group>
      {geometries.map((geometry, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={material}
          onPointerDown={startDrag("move")}
          onClick={(e) => e.stopPropagation()}
        />
      ))}

      {selected && !readOnly && (
        <>
          {corners.map((pos, i) => (
            <mesh
              key={i}
              position={pos}
              onPointerDown={startDrag("resize")}
              onClick={(e) => e.stopPropagation()}
            >
              <sphereGeometry args={[0.018, 12, 12]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
          ))}
          <mesh
            position={rotateHandlePos}
            onPointerDown={startDrag("rotate")}
            onClick={(e) => e.stopPropagation()}
          >
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
        </>
      )}
    </group>
  );
}
