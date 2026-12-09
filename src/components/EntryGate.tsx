"use client";
import { useRef, useState } from "react";
import GlassSurface from "./GlassSurface";
import GlassEnter from "./GlassEnter";
import SiriOrb from "./SiriOrb";
import { useVoiceEnter } from "@/hooks/useVoiceEnter";

// Lets one lap of the button's border animation play before a spoken "Enter" moves on.
const VOICE_DELAY_MS = 1100;
const PROMPT = "Tap orb for voice \u00b7 Say \u201cEnter\u201d";

// First screen: tap the orb to allow the mic, then click Enter or say "Enter" (the button animates, then the tour starts).
// While listening the orb pulses with the voice and the heard words replace the prompt.
export default function EntryGate({ onEnter }: { onEnter: () => void }) {
  const orbRef = useRef<HTMLDivElement>(null);
  const [spoken, setSpoken] = useState(false);
  const { state, heard, start } = useVoiceEnter(() => { setSpoken(true); setTimeout(onEnter, VOICE_DELAY_MS); }, orbRef);
  const note = state === "denied" ? "Microphone is blocked" : state === "unsupported" ? "Voice is not supported here" : heard || PROMPT;

  return (
    <section className="gate" aria-label="Enter Platinum VIBE">
      <button type="button" className="gate__orb" aria-label="Allow microphone for voice entry" data-state={state} onClick={() => void start()}>
        <SiriOrb rootRef={orbRef} size="280px" />
      </button>
      <p className="gate__note" aria-live="polite">{note}</p>
      <div className="gate__enter">
        <GlassSurface width="clamp(128px, 20vmin, 146px)" height="clamp(46px, 7.5vmin, 52px)" borderRadius={26} backgroundOpacity={0.1} saturation={1.2}>
          <GlassEnter label="Enter" active={spoken} onClick={onEnter} />
        </GlassSurface>
      </div>
    </section>
  );
}
