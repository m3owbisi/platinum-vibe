import type { CSSProperties, Ref } from "react";

// Port of the 21st.dev Siri Orb (conic-gradient mesh, pure CSS). Styles live in globals.css (.pv-orb*).
// `--amp` (0..1) is written from outside every frame, so the live mic level never re-renders React.
export interface SiriOrbProps {
  size?: string;
  animationDuration?: number;
  colors?: { bg?: string; c1?: string; c2?: string; c3?: string; c4?: string };
  rootRef?: Ref<HTMLDivElement>;
}

// Pink + purple palette
const DEFAULTS = {
  bg: "oklch(95% 0.03 320)",
  c1: "oklch(72% 0.22 350)",
  c2: "oklch(78% 0.14 305)",
  c3: "oklch(55% 0.22 295)",
  c4: "oklch(75% 0.2 335)",
};

export default function SiriOrb({ size = "260px", animationDuration = 14, colors, rootRef }: SiriOrbProps) {
  const c = { ...DEFAULTS, ...colors };
  const px = Number.parseFloat(size);
  const style = {
    "--orb-size": size,
    "--bg": c.bg,
    "--c1": c.c1,
    "--c2": c.c2,
    "--c3": c.c3,
    "--c4": c.c4,
    "--orb-dur": `${animationDuration}s`,
    "--orb-blur": `${Math.max(px * 0.015, 4)}px`,
    "--orb-contrast": Math.max(px * 0.008, 1.5),
    "--orb-dot": `${Math.max(px * 0.008, 0.1)}px`,
    "--orb-shadow": `${Math.max(px * 0.008, 2)}px`,
  } as CSSProperties;
  return (
    <div ref={rootRef} className="pv-orb" style={style} aria-hidden="true">
      <div className="pv-orb__clip">
        <div className="pv-orb__disc" />
      </div>
    </div>
  );
}
