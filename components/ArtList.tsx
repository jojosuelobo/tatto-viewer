"use client";

import Image from "next/image";
import { useEditorStore } from "@/lib/store";
import ArtUploader from "./ArtUploader";

export default function ArtList() {
  const arts = useEditorStore((s) => s.arts);
  const placingArtId = useEditorStore((s) => s.placingArtId);
  const startPlacing = useEditorStore((s) => s.startPlacing);
  const cancelPlacing = useEditorStore((s) => s.cancelPlacing);
  const removeArt = useEditorStore((s) => s.removeArt);

  async function handleRemove(id: string) {
    removeArt(id);
    await fetch(`/api/arts/${id}`, { method: "DELETE" });
  }

  return (
    <aside className="flex h-full w-72 flex-col gap-3 border-r border-neutral-800 bg-neutral-950 p-4">
      <h2 className="text-sm font-semibold text-neutral-300">
        Artes enviadas pelo tatuador
      </h2>
      <ArtUploader />
      <div className="grid grid-cols-2 gap-3 overflow-y-auto">
        {arts.map((art) => {
          const active = placingArtId === art.id;
          return (
            <div
              key={art.id}
              className={`group relative rounded-lg border p-1.5 transition ${
                active
                  ? "border-cyan-400 bg-cyan-950/30"
                  : "border-neutral-800 hover:border-neutral-600"
              }`}
            >
              <button
                type="button"
                onClick={() => (active ? cancelPlacing() : startPlacing(art.id))}
                className="block w-full text-left"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-md bg-neutral-800">
                  <Image
                    src={art.url}
                    alt="Arte de tatuagem"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
                <p className="mt-1 truncate text-[11px] text-neutral-400">
                  {active ? "Clique no modelo 3D" : "Posicionar arte"}
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleRemove(art.id)}
                className="absolute right-1 top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-black/70 text-xs text-white group-hover:flex"
                aria-label="Remover arte"
              >
                ×
              </button>
            </div>
          );
        })}
        {arts.length === 0 && (
          <p className="col-span-2 text-xs text-neutral-500">
            Nenhuma arte enviada ainda.
          </p>
        )}
      </div>
    </aside>
  );
}
