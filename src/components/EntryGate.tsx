"use client";
import { useRef } from "react";
import SiriOrb from "./SiriOrb";
import { useVoiceEnter } from "@/hooks/useVoiceEnter";

// First screen: tap the orb to allow the mic, then click Enter or say "Enter".
export default function EntryGate({ onEnter }: { onEnter: () => void }) {
  const orbRef = useRef<HTMLDivElement>(null);
  const { state, heard, start } = useVoiceEnter(onEnter, orbRef);
  const note = state === "denied" ? "Microphone is blocked" : state === "unsupported" ? "Voice is not supported here" : heard;

  return (
    <section className="gate" aria-label="Enter Platinum VIBE">
      <button type="button" className="gate__orb" aria-label="Allow microphone for voice entry" data-state={state} onClick={() => void start()}>
        <SiriOrb rootRef={orbRef} />
      </button>
      <button type="button" className="gate__enter" onClick={onEnter}>Enter</button>
      <p className="gate__heard" aria-live="polite">{note}</p>
    </section>
  );
}
