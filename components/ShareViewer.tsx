"use client";

import dynamic from "next/dynamic";
import type { ShareData } from "@/lib/types";

const Viewer3D = dynamic(() => import("./canvas/Viewer3D"), { ssr: false });

export default function ShareViewer({ data }: { data: ShareData }) {
  const decals = data.placements.map((p) => ({
    placement: {
      id: p.id,
      artId: p.art.id,
      position: p.position,
      normal: p.normal,
      rotation: p.rotation,
      width: p.width,
      height: p.height,
    },
    artUrl: p.art.url,
  }));

  return (
    <div className="flex h-screen w-full flex-col bg-neutral-900 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-sm font-semibold text-neutral-200">
          Posicionamento de tatuagem compartilhado
        </h1>
        <p className="text-xs text-neutral-500">
          Arraste para girar o modelo e visualizar de todos os ângulos.
        </p>
      </header>
      <main className="relative flex-1">
        <Viewer3D decals={decals} readOnly />
      </main>
    </div>
  );
}
