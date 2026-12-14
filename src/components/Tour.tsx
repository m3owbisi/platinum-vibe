"use client";
import { useEffect, useRef, useState } from "react";
import { getScenes } from "@/lib/tours";

// Tile URLs stay relative: the portable build injects a per-page <base>, so they resolve to the site root on direct load and on client-side navigation alike.
export default function Tour({ bhk }: { bhk: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const goto = useRef<(id: string) => void>(() => {});
  const scenes = getScenes(bhk);
  const [active, setActive] = useState(scenes[0].id);
  const [error, setError] = useState(false);

  useEffect(() => {
    let viewer: { destroy(): void } | undefined;
    let gone = false;
    // Marzipano touches `document` on import, so it can only load in the browser.
    import("marzipano").then(({ default: Marzipano }) => {
    if (gone) return;
    const v = new Marzipano.Viewer(stage.current!);
    viewer = v;
    const built = new Map<string, unknown>();
    const make = (s: (typeof scenes)[number]) => {
      const base = `tours/${bhk}/${s.id}`;
      const source = Marzipano.ImageUrlSource.fromString(`${base}/{z}/{f}/{y}/{x}.webp`, { cubeMapPreviewUrl: `${base}/preview.webp` });
      const limiter = Marzipano.RectilinearView.limit.traditional(s.faceSize, (100 * Math.PI) / 180, (120 * Math.PI) / 180);
      const scene = v.createScene({ source, geometry: new Marzipano.CubeGeometry(s.levels), view: new Marzipano.RectilinearView(s.view, limiter), pinFirstLevel: true });
      s.links.forEach((l) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "pano-link";
        b.setAttribute("aria-label", `Go to ${scenes.find((t) => t.id === l.target)?.name}`);
        b.onclick = () => goto.current(l.target);
        scene.hotspotContainer().createHotspot(b, { yaw: l.yaw, pitch: l.pitch });
      });
      return scene;
    };
    goto.current = (id) => {
      const s = scenes.find((t) => t.id === id);
      if (!s) return;
      if (!built.has(id)) built.set(id, make(s));
      (built.get(id) as { switchTo(o: object): void }).switchTo({ transitionDuration: 400 });
      setActive(id);
    };
    goto.current(scenes[0].id);
    }).catch(() => setError(true));
    return () => { gone = true; goto.current = () => {}; viewer?.destroy(); };
  }, [bhk, scenes]);

  return (
    <main className="tour">
      <div ref={stage} className="tour-stage" />
      {error && <p role="alert" className="tour-error">This panorama could not be loaded.</p>}
      <nav className="tour-rooms" aria-label="Rooms">
        {scenes.map((s) => (
          <button key={s.id} type="button" aria-current={s.id === active} onClick={() => goto.current(s.id)}>{s.name}</button>
        ))}
      </nav>
    </main>
  );
}
