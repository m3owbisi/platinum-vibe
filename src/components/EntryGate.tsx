"use client";
import { useRef } from "react";
import GlassSurface from "./GlassSurface";
import SiriOrb from "./SiriOrb";
import { useVoiceEnter } from "@/hooks/useVoiceEnter";

const PROMPT = "Tap orb for voice \u00b7 Say \u201cEnter\u201d";

// First screen: tap the orb to allow the mic, then click Enter or say "Enter".
// While listening the orb pulses with the voice and the heard words replace the prompt.
export default function EntryGate({ onEnter }: { onEnter: () => void }) {
  const orbRef = useRef<HTMLDivElement>(null);
  const { state, heard, start } = useVoiceEnter(onEnter, orbRef);
  const note = state === "denied" ? "Microphone is blocked" : state === "unsupported" ? "Voice is not supported here" : heard || PROMPT;

  return (
    <section className="gate" aria-label="Enter Platinum VIBE">
      <button type="button" className="gate__orb" aria-label="Allow microphone for voice entry" data-state={state} onClick={() => void start()}>
        <SiriOrb rootRef={orbRef} size="280px" />
      </button>
      <p className="gate__note" aria-live="polite">{note}</p>
      <button type="button" className="gate__enter" onClick={onEnter}>
        <GlassSurface width={176} height={56} borderRadius={28} backgroundOpacity={0.1} saturation={1.2}>
          <span className="gate__enter-label">Enter</span>
        </GlassSurface>
      </button>
    </section>
  );
}
