"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

// Mic level drives `--amp` on levelRef (orb pulse); live transcript streams while listening; saying "enter" fires onEnter once.
interface Rec {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecCtor = new () => Rec;
type SpeechWindow = Window & { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor; AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };

export type VoiceState = "off" | "asking" | "listening" | "denied" | "unsupported";
const ENTER = /\benter\b/i;

export function useVoiceEnter(onEnter: () => void, levelRef: RefObject<HTMLElement | null>) {
  const [state, setState] = useState<VoiceState>("off");
  const [heard, setHeard] = useState("");
  const alive = useRef(false);
  const fired = useRef(false);
  const cleanup = useRef<() => void>(() => {});
  const onEnterRef = useRef(onEnter);
  useEffect(() => { onEnterRef.current = onEnter; });

  const stop = useCallback(() => {
    alive.current = false;
    cleanup.current();
    cleanup.current = () => {};
    levelRef.current?.style.setProperty("--amp", "0");
    setState((s) => (s === "denied" || s === "unsupported" ? s : "off"));
    setHeard("");
  }, [levelRef]);

  const start = useCallback(async () => {
    if (alive.current) return;
    const w = window as SpeechWindow;
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor || !navigator.mediaDevices?.getUserMedia) { setState("unsupported"); return; }
    alive.current = true;
    setState("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      alive.current = false;
      setState("denied");
      return;
    }
    if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return; }

    const Audio = w.AudioContext ?? w.webkitAudioContext;
    const ctx = Audio ? new Audio() : null;
    let raf = 0;
    if (ctx) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      let level = 0;
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        level += (Math.min(1, Math.sqrt(sum / buf.length) * 5) - level) * 0.25;
        levelRef.current?.style.setProperty("--amp", level.toFixed(3));
        raf = requestAnimationFrame(tick);
      };
      tick();
    }

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += `${e.results[i][0].transcript} `;
      text = text.trim();
      setHeard(text.slice(-48));
      if (!fired.current && ENTER.test(text)) {
        fired.current = true;
        stop();
        onEnterRef.current();
      }
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        alive.current = false;
        setState("denied");
      }
    };
    // Chrome ends a session after silence; keep listening until stopped.
    rec.onend = () => {
      if (!alive.current) return;
      setHeard("");
      try { rec.start(); } catch { /* already started */ }
    };
    cleanup.current = () => {
      rec.onend = null;
      rec.abort();
      cancelAnimationFrame(raf);
      stream.getTracks().forEach((t) => t.stop());
      void ctx?.close();
    };
    try { rec.start(); } catch { /* already started */ }
    setState("listening");
  }, [levelRef, stop]);

  useEffect(() => () => stop(), [stop]);

  return { state, heard, start, stop };
}
