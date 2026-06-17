export interface TattooArt {
  id: string;
  filename: string;
  url: string;
  createdAt: string;
}

export interface Placement {
  id: string;
  artId: string;
  position: [number, number, number];
  normal: [number, number, number];
  rotation: number;
  width: number;
  height: number;
}

export interface ShareData {
  id: string;
  createdAt: string;
  placements: Array<{
    id: string;
    art: { id: string; url: string };
    position: [number, number, number];
    normal: [number, number, number];
    rotation: number;
    width: number;
    height: number;
  }>;
}
