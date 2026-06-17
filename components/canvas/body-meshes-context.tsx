import {
  createContext,
  useContext,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import type * as THREE from "three";

type BodyMeshesRef = MutableRefObject<THREE.Mesh[]>;

const BodyMeshesContext = createContext<BodyMeshesRef | null>(null);

export function BodyMeshesProvider({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Mesh[]>([]);
  return (
    <BodyMeshesContext.Provider value={ref}>
      {children}
    </BodyMeshesContext.Provider>
  );
}

export function useBodyMeshes() {
  const ctx = useContext(BodyMeshesContext);
  if (!ctx) {
    throw new Error("useBodyMeshes must be used within BodyMeshesProvider");
  }
  return ctx;
}

export function registerBodyMesh(ref: BodyMeshesRef, mesh: THREE.Mesh | null) {
  if (!mesh) return;
  if (!ref.current.includes(mesh)) {
    ref.current.push(mesh);
  }
}
