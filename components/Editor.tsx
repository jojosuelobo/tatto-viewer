"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import ArtList from "./ArtList";
import SharePanel from "./SharePanel";
import { useEditorStore } from "@/lib/store";
import type { TattooArt } from "@/lib/types";

const EditorCanvas = dynamic(() => import("./canvas/EditorCanvas"), {
  ssr: false,
});

export default function Editor() {
  const setArts = useEditorStore((s) => s.setArts);

  useEffect(() => {
    fetch("/api/arts")
      .then((res) => res.json())
      .then((arts: TattooArt[]) => setArts(arts))
      .catch(() => {});
  }, [setArts]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-neutral-900 text-white">
      <ArtList />
      <main className="relative flex-1">
        <EditorCanvas />
      </main>
      <SharePanel />
    </div>
  );
}
