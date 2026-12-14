"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { PROGRESS_EVENT, PROGRESS_KEY, parseProgress, type Progress } from "@/lib/english/play/progress";

/** Voz del navegador (sin servidor ni archivos de audio). Inglés de Estados Unidos, un poco más lento para que se entienda. */
export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.85;
  const voice = synth.getVoices().find((item) => item.lang.toLowerCase().startsWith("en-us")) ?? synth.getVoices().find((item) => item.lang.toLowerCase().startsWith("en"));
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

const never = () => () => {};
/** ¿Este navegador puede hablar? En el servidor siempre dice que no, para que la primera pintura coincida. */
export const useCanSpeak = () => useSyncExternalStore(never, () => "speechSynthesis" in window, () => false);

// ── Progreso guardado en este equipo ─────────────────────────────────────────

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener(PROGRESS_EVENT, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(PROGRESS_EVENT, notify); };
};
const read = () => { try { return window.localStorage.getItem(PROGRESS_KEY) ?? ""; } catch { return ""; } };

/** Progreso de los juegos y una función para actualizarlo. Si el navegador no deja guardar (modo privado), sigue jugando sin guardar. */
export function useProgress(): [Progress, (update: (current: Progress) => Progress) => void] {
  const stored = useSyncExternalStore(subscribe, read, () => "");
  const progress = useMemo(() => parseProgress(stored), [stored]);
  const save = useCallback((update: (current: Progress) => Progress) => {
    const next = update(parseProgress(read()));
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); } catch { /* sin almacenamiento: no se guarda */ }
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }, []);
  return [progress, save];
}
