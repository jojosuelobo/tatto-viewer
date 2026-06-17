"use client";

import { useRef, useState } from "react";
import { useEditorStore } from "@/lib/store";
import type { TattooArt } from "@/lib/types";

export default function ArtUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const addArt = useEditorStore((s) => s.addArt);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/arts", { method: "POST", body: formData });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Falha no upload");
      }
      const art: TattooArt = await res.json();
      addArt(art);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no upload");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full rounded-md border border-dashed border-neutral-600 px-3 py-2 text-sm text-neutral-300 hover:border-neutral-400 hover:text-white disabled:opacity-50"
      >
        {uploading ? "Enviando..." : "+ Enviar arte (PNG)"}
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
