import tours from "@/data/tours.json";

export interface TourScene {
  id: string; name: string; faceSize: number;
  levels: { tileSize: number; size: number; fallbackOnly?: boolean }[];
  view: { yaw: number; pitch: number; fov: number };
  links: { yaw: number; pitch: number; target: string }[];
}
export const BHKS = [
  { id: "2-5-bhk", label: "2.5 BHK" },
  { id: "3-bhk", label: "3 BHK" },
] as const;

export const getScenes = (bhk: string) => (tours as Record<string, TourScene[]>)[bhk];

// Link targets are scene ids from the export; return every dangling one so a test can fail on it.
export const danglingLinks = (scenes: TourScene[]) =>
  scenes.flatMap((s) => s.links.filter((l) => !scenes.some((t) => t.id === l.target)).map((l) => `${s.id}->${l.target}`));
