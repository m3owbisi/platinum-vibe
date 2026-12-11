"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useProject } from "@/hooks/useProject";
import EntryGate from "./EntryGate";
import Navbar from "./Navbar";
import TiltedCard, { TiltedCardLayer } from "./TiltedCard";
import TvrcCredit from "./TvrcCredit";

export default function HeroSection() {
  const project = useProject();
  const [phase, setPhase] = useState<"gate" | "splash" | "home">("gate");
  const bentoRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  const enter = useCallback(() => {
    // Fullscreen needs a click/tap; when "Enter" is spoken the browser may refuse it, and the tour still starts.
    document.documentElement.requestFullscreen?.().catch(() => {});
    setPhase((p) => (p === "gate" ? "splash" : p));
  }, []);

  useEffect(() => {
    if (phase !== "splash") return undefined;
    const t = setTimeout(() => setPhase("home"), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const root = bentoRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const state = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0, primed: false };
    let raf = 0;
    let last = 0;

    const place = () => {
      const box = root.getBoundingClientRect();
      root.querySelectorAll<HTMLElement>("[data-chroma-area]").forEach((node) => {
        const rect = node.getBoundingClientRect();
        node.style.setProperty("--chroma-ox", `${rect.left - box.left}px`);
        node.style.setProperty("--chroma-oy", `${rect.top - box.top}px`);
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const follow = reduce ? 1 : 1 - Math.exp(-dt / (0.15 * 0.32));
      state.x += (state.tx - state.x) * follow;
      state.y += (state.ty - state.y) * follow;
      const span = state.target > state.power ? 0.1 : 1 * 0.35;
      state.power += (state.target - state.power) * (reduce ? 1 : 1 - Math.exp(-dt / span));
      root.style.setProperty("--chroma-x", `${state.x.toFixed(2)}px`);
      root.style.setProperty("--chroma-y", `${state.y.toFixed(2)}px`);
      root.style.setProperty("--chroma-power", state.power.toFixed(4));
      const settled =
        Math.abs(state.tx - state.x) < 0.1 &&
        Math.abs(state.ty - state.y) < 0.1 &&
        Math.abs(state.target - state.power) < 0.002;
      if (settled) {
        state.power = state.target;
        root.style.setProperty("--chroma-power", state.power.toFixed(4));
        last = 0;
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      state.tx = event.clientX - box.left;
      state.ty = event.clientY - box.top;
      if (!state.primed || state.power < 0.02) {
        state.x = state.tx;
        state.y = state.ty;
        state.primed = true;
      }
      state.target = 1;
      wake();
    };

    const onLeave = () => {
      state.target = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(root);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    place();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  useEffect(() => {
    const field = bgRef.current;
    if (!field) return undefined;
    const INDIGO = "radial-gradient(circle at 40% 40%, #5A56E0 0%, #5A56E0 40%, rgba(90,86,224,.22) 70%, rgba(90,86,224,0) 100%)";
    const blobs = [
      { color: "#EFA9E2", x: 10, y: 4, size: 62, opacity: 0.62, wander: 14, sizeSwing: 0.18, period: 46 },
      { color: INDIGO, x: 96, y: 104, size: 66, opacity: 0.62, wander: 12, sizeSwing: 0.16, period: 58 },
      { color: "#4FC3E8", x: 94, y: 0, size: 40, opacity: 0.2, wander: 16, sizeSwing: 0.22, period: 38 },
      { color: "#EFA9E2", x: 70, y: 60, size: 34, opacity: 0.28, wander: 18, sizeSwing: 0.25, period: 52 },
    ].map((b) => {
      const el = document.createElement("div");
      el.className = "bg-blob";
      el.style.background = b.color;
      field.appendChild(el);
      return { ...b, el, p: Array.from({ length: 5 }, () => Math.random() * 6.28) };
    });

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      const W = window.innerWidth;
      const H = window.innerHeight;
      for (const b of blobs) {
        const w = (2 * Math.PI) / b.period;
        const dx = Math.sin(t * w + b.p[0]) * 0.65 + Math.sin(t * w * 0.37 + b.p[1]) * 0.35;
        const dy = Math.cos(t * w * 0.83 + b.p[2]) * 0.6 + Math.sin(t * w * 0.29 + b.p[3]) * 0.4;
        const s = 1 + Math.sin(t * w * 0.61 + b.p[4]) * b.sizeSwing;
        const o = b.opacity * (0.85 + 0.15 * Math.sin(t * w * 0.47 + b.p[1]));
        const size = (b.size / 100) * Math.max(W, H);
        const cx = ((b.x + dx * b.wander) / 100) * W;
        const cy = ((b.y + dy * b.wander) / 100) * H;
        b.el.style.width = `${size}px`;
        b.el.style.height = `${size}px`;
        b.el.style.transform = `translate(${cx - size / 2}px, ${cy - size / 2}px) scale(${s})`;
        b.el.style.opacity = `${o}`;
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    const onResize = () => { if (reduce) raf = requestAnimationFrame(frame); };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      for (const b of blobs) b.el.remove();
    };
  }, []);

  return (
    <div className="viewport" data-phase={phase}>
      <div ref={bgRef} className="bg" />
      {phase === "gate" && <EntryGate onEnter={enter} />}
      <div className="stage">
        <div className="canvas">
          <h1 className="sr-only">{project.name}, {project.tagline}</h1>
          <Navbar key={phase === "gate" ? "gate" : "tour"} />
          <main>
            <nav ref={bentoRef} className="bento" aria-label="Tour sections">
              {project.cards.map((c, i) => (
                <Link key={c.id} href={c.href} prefetch={false} className="card reveal" data-id={c.id} data-chroma-area="" style={{ "--d": `${i * 0.07}s` } as CSSProperties}>
                  <TiltedCard
                    containerWidth="100%"
                    containerHeight="100%"
                    imageWidth="100%"
                    imageHeight="100%"
                    radius="calc(29 * var(--u))"
                    rotateAmplitude={8}
                    scaleOnHover={1.03}
                    glare={0.4}
                    shadow={0.45}
                    showTooltip={false}
                    intro={false}
                  >
                    <Image src={c.image} alt="" fill sizes="50vw" loading="eager" className="chroma-mono" unoptimized />
                    <Image src={c.image} alt="" fill sizes="50vw" loading="eager" className="chroma-color" aria-hidden="true" unoptimized />
                    <span className="chroma-card-glow" aria-hidden="true" />
                    <TiltedCardLayer depth={28}>
                      <div className="card__label">
                        <h2>{c.title}</h2>
                        <p>{c.subtitle}</p>
                        <span className="card__bar" aria-hidden="true" />
                      </div>
                    </TiltedCardLayer>
                  </TiltedCard>
                </Link>
              ))}
            </nav>
          </main>
          <TvrcCredit />
        </div>
      </div>
    </div>
  );
}
