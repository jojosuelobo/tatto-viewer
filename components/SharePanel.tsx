"use client";

import { useState } from "react";
import { useEditorStore } from "@/lib/store";

export default function SharePanel() {
  const placements = useEditorStore((s) => s.placements);
  const selectedPlacementId = useEditorStore((s) => s.selectedPlacementId);
  const removePlacement = useEditorStore((s) => s.removePlacement);
  const placingArtId = useEditorStore((s) => s.placingArtId);

  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleShare() {
    setError(null);
    setSharing(true);
    setShareUrl(null);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placements }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Falha ao compartilhar");
      }
      const data: { id: string } = await res.json();
      setShareUrl(`${window.location.origin}/share/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao compartilhar");
    } finally {
      setSharing(false);
    }
  }

  return (
    <aside className="relative flex h-full w-72 flex-col gap-4 border-l border-neutral-800 bg-neutral-950 p-4">
      <h2 className="text-sm font-semibold text-neutral-300">Posicionar arte</h2>

      {placingArtId && (
        <p className="rounded-md bg-cyan-950/40 p-2 text-xs text-cyan-200">
          Clique em um ponto do modelo 3D para posicionar a arte selecionada.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {placements.length === 0 && (
          <p className="text-xs text-neutral-500">
            Nenhuma tatuagem posicionada ainda. Selecione uma arte à esquerda e
            clique no manequim.
          </p>
        )}
        {placements.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center justify-between rounded-md border px-2 py-1.5 text-xs ${
              selectedPlacementId === p.id
                ? "border-cyan-400 text-cyan-200"
                : "border-neutral-800 text-neutral-400"
            }`}
          >
            <span>Posicionamento {i + 1}</span>
            <button
              type="button"
              onClick={() => removePlacement(p.id)}
              className="text-neutral-500 hover:text-red-400"
            >
              remover
            </button>
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {shareUrl && (
        <div className="rounded-md border border-emerald-700 bg-emerald-950/40 p-2 text-xs text-emerald-200">
          <p className="mb-1">Link gerado:</p>
          <input
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded bg-black/30 px-1.5 py-1 text-[11px] text-emerald-100"
          />
        </div>
      )}

      <button
        type="button"
        onClick={handleShare}
        disabled={sharing || placements.length === 0}
        className="absolute bottom-4 right-4 left-4 rounded-full bg-cyan-500 px-4 py-2 text-sm font-medium text-black shadow-lg transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {sharing ? "Compartilhando..." : "Compartilhar Posicionamento"}
      </button>
    </aside>
  );
}
