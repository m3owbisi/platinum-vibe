import { existsSync } from "node:fs";
import { BHKS, danglingLinks, getScenes } from "@/lib/tours";

describe("show flat tours", () => {
  it.each(BHKS.map((b) => b.id))("%s: unique scenes, no dangling links, WebP assets on disk", (bhk) => {
    const scenes = getScenes(bhk);
    expect(new Set(scenes.map((s) => s.id)).size).toBe(scenes.length);
    expect(danglingLinks(scenes)).toEqual([]);
    for (const s of scenes) {
      expect(existsSync(`public/tours/${bhk}/${s.id}/preview.webp`)).toBe(true);
      const top = s.levels.length - 1; // a top-level tile; every face is generated the same way
      expect(existsSync(`public/tours/${bhk}/${s.id}/${top}/f/0/0.webp`)).toBe(true);
    }
  });
});

import { render, screen } from "@testing-library/react";
import ShowFlat from "@/app/show-flat/page";

it("picker links are relative to /show-flat/ itself (not show-flat/<id>/, which 404s after client navigation)", () => {
  render(<ShowFlat />);
  expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(BHKS.map((b) => `${b.id}/`));
});
