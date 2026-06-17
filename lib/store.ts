import { create } from "zustand";
import type { Placement, TattooArt } from "@/lib/types";

interface EditorState {
  arts: TattooArt[];
  setArts: (arts: TattooArt[]) => void;
  addArt: (art: TattooArt) => void;
  removeArt: (id: string) => void;

  placingArtId: string | null;
  startPlacing: (artId: string) => void;
  cancelPlacing: () => void;

  placements: Placement[];
  selectedPlacementId: string | null;
  addPlacement: (
    placement: Omit<Placement, "id" | "width" | "height">,
  ) => void;
  updatePlacement: (id: string, patch: Partial<Placement>) => void;
  removePlacement: (id: string) => void;
  selectPlacement: (id: string | null) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  arts: [],
  setArts: (arts) => set({ arts }),
  addArt: (art) => set((s) => ({ arts: [art, ...s.arts] })),
  removeArt: (id) =>
    set((s) => ({
      arts: s.arts.filter((a) => a.id !== id),
      placements: s.placements.filter((p) => p.artId !== id),
    })),

  placingArtId: null,
  startPlacing: (artId) => set({ placingArtId: artId }),
  cancelPlacing: () => set({ placingArtId: null }),

  placements: [],
  selectedPlacementId: null,
  addPlacement: (placement) =>
    set((s) => ({
      placements: [
        ...s.placements,
        { ...placement, id: crypto.randomUUID(), width: 0.3, height: 0.3 },
      ],
      placingArtId: null,
      selectedPlacementId: null,
    })),
  updatePlacement: (id, patch) =>
    set((s) => ({
      placements: s.placements.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    })),
  removePlacement: (id) =>
    set((s) => ({
      placements: s.placements.filter((p) => p.id !== id),
      selectedPlacementId:
        s.selectedPlacementId === id ? null : s.selectedPlacementId,
    })),
  selectPlacement: (id) => set({ selectedPlacementId: id }),
}));
