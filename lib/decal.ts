import * as THREE from "three";

const dummy = new THREE.Object3D();

/**
 * Mirrors three.js's official decal example: orient a dummy object so its
 * forward axis points along the surface normal, then roll it in-plane.
 * Re-deriving the basis from this same Euler (via getDecalBasis) keeps the
 * decal mesh and its on-canvas handles perfectly in sync.
 */
export function computeDecalOrientation(
  position: [number, number, number],
  normal: [number, number, number],
  rotation: number,
): THREE.Euler {
  dummy.position.set(...position);
  const target = new THREE.Vector3(...position).add(
    new THREE.Vector3(...normal),
  );
  dummy.lookAt(target);
  dummy.rotation.z = rotation;
  return dummy.rotation.clone();
}

export function getDecalBasis(orientation: THREE.Euler) {
  const right = new THREE.Vector3(1, 0, 0).applyEuler(orientation);
  const up = new THREE.Vector3(0, 1, 0).applyEuler(orientation);
  return { right, up };
}

export const DECAL_DEPTH = 0.4;
