"use client";
import GlassSurface from "./GlassSurface";
import GlassEnter from "./GlassEnter";
import SiriOrb from "./SiriOrb";

// First screen: orb above the glass Enter button (clicking Enter starts the tour).
export default function EntryGate({ onEnter }: { onEnter: () => void }) {
  return (
    <section className="gate" aria-label="Enter Platinum VIBE">
      <SiriOrb size="280px" />
      <div className="gate__enter">
        <GlassSurface width="clamp(128px, 20vmin, 146px)" height="clamp(46px, 7.5vmin, 52px)" borderRadius={26} backgroundOpacity={0.1} saturation={1.2}>
          <GlassEnter label="Enter" onClick={onEnter} />
        </GlassSurface>
      </div>
    </section>
  );
}
