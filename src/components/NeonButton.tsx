/* From Uiverse.io by dexter-st - https://uiverse.io/dexter-st/breezy-zebra-94
   MIT License, Copyright (c) dexter-st */
import type { CSSProperties } from "react";
import "./NeonButton.css";

// [animation-delay s, animation-duration s] per gradient layer, as in the original
const LAYERS: [number, number][] = [[0, 25], [0.15, 15.9], [0.53, 26.4], [0.45, 17.8], [1.6, 19.2], [1.6, 29.2], [1.6, 20.2]];

// `active` plays the hover look without a pointer (used when "Enter" is spoken).
export default function NeonButton({ label, onClick, active = false }: { label: string; onClick: () => void; active?: boolean }) {
  return (
    <div className="pv-neon" data-active={active}>
      <div className="pv-neon__light" />
      {LAYERS.map(([delay, duration], i) => (
        <div key={i} className="pv-neon__layer" style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` } as CSSProperties} />
      ))}
      <button type="button" className="pv-neon__btn" onClick={onClick}>{label}</button>
      <div className="pv-neon__overlay" aria-hidden="true">{label}</div>
    </div>
  );
}
