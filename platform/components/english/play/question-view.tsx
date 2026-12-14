"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Eraser, Volume2, X } from "lucide-react";
import { sameOrder, type ChoiceQuestion, type OrderQuestion, type Question, type SpellQuestion } from "@/lib/english/play/engine";
import { speak, useCanSpeak } from "./speech";

export function SpeakButton({ text, label = "Escuchar", size = 18 }: { text: string; label?: string; size?: number }) {
  const canSpeak = useCanSpeak();
  if (!canSpeak || !text) return null;
  return <button type="button" className="eng-speak" onClick={() => speak(text)} aria-label={`${label}: ${text}`} title={label}><Volume2 size={size} aria-hidden="true" /></button>;
}

/** Una pregunta a la vez. `onDone` se llama cuando el niño la contestó y pulsó «Continuar» (o pasó `autoAdvanceMs`). */
export function QuestionView({ question, onDone, autoAdvanceMs, last = false }: { question: Question; onDone: (correct: boolean) => void; autoAdvanceMs?: number; last?: boolean }) {
  return question.kind === "choice" ? <ChoiceView question={question} onDone={onDone} autoAdvanceMs={autoAdvanceMs} last={last} />
    : <BuildView question={question} onDone={onDone} last={last} />;
}

/** Guarda siempre la última versión de `onDone` para que un temporizador no se reinicie cada vez que el padre se pinta. */
function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => { ref.current = value; });
  return ref;
}

function Feedback({ ok, children }: { ok: boolean | null; children?: React.ReactNode }) {
  return <p className={`eng-feedback${ok === null ? "" : ok ? " is-ok" : " is-bad"}`} role="status" aria-live="polite">{ok === null ? null : <>{ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}<span>{children}</span></>}</p>;
}

function ChoiceView({ question, onDone, autoAdvanceMs, last }: { question: ChoiceQuestion; onDone: (correct: boolean) => void; autoAdvanceMs?: number; last: boolean }) {
  const [picked, setPicked] = useState<string | null>(null);
  const done = useLatest(onDone);
  const next = useRef<HTMLButtonElement>(null);
  const right = picked === question.answer;

  useEffect(() => { if (question.mode === "listen" || question.mode === "quiz-es") speak(question.speak); }, [question]);
  useEffect(() => {
    if (picked === null) return;
    if (!autoAdvanceMs) { next.current?.focus(); return; }
    const timer = setTimeout(() => done.current(picked === question.answer), autoAdvanceMs);
    return () => clearTimeout(timer);
  }, [picked, autoAdvanceMs, question.answer, done]);

  const parts = question.prompt.split("_____");
  return <div className={`eng-q is-${question.mode}`}>
    {question.big && <p className="eng-q-big" aria-hidden="true">{question.big}</p>}
    <h3 className="eng-q-prompt">
      {question.mode === "gap" ? <>{parts[0]}<span className={`eng-blank${picked ? right ? " is-ok" : " is-bad" : ""}`}>{picked ?? "      "}</span>{parts[1]}</> : question.prompt}
      <SpeakButton text={question.speak} />
    </h3>
    {question.hint && <p className="eng-q-hint">{question.hint}</p>}
    <div className="eng-options" role="group" aria-label="Opciones">
      {question.options.map((option) => {
        const state = picked === null ? "" : option.value === question.answer ? " is-right" : option.value === picked ? " is-wrong" : " is-dim";
        return <button key={option.value} type="button" className={`eng-option${state}`} disabled={picked !== null} onClick={() => setPicked(option.value)}>{option.label}</button>;
      })}
    </div>
    <Feedback ok={picked === null ? null : right}>{right ? `¡Muy bien! ${question.explain}` : `Casi. La respuesta es: ${question.explain}`}</Feedback>
    {picked !== null && !autoAdvanceMs && <button ref={next} type="button" className="button button-dark eng-q-next" onClick={() => onDone(right)}>{last ? "Ver resultado" : "Continuar"} <ArrowRight size={16} aria-hidden="true" /></button>}
  </div>;
}

/** Ordenar la frase (fichas de palabras) y deletrear (fichas de letras): mismo mecanismo, distinto texto. */
function BuildView({ question, onDone, last }: { question: OrderQuestion | SpellQuestion; onDone: (correct: boolean) => void; last: boolean }) {
  const pieces = useMemo(() => (question.kind === "order" ? question.tokens : question.letters), [question]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const attempt = placed.map((index) => pieces[index]);
  const answerText = question.kind === "order" ? question.answer.join(" ") : question.answer;
  const full = placed.length === pieces.length;
  const locked = result !== null;

  function check() {
    const ok = question.kind === "order" ? sameOrder(attempt, question.answer) : attempt.join("") === question.answer;
    setResult(ok);
    speak(question.speak);
  }

  return <div className={`eng-q is-${question.kind}`}>
    {question.kind === "spell" && question.emoji && <p className="eng-q-big" aria-hidden="true">{question.emoji}</p>}
    <h3 className="eng-q-prompt">
      {question.kind === "order" ? "Ordena la frase" : `Escribe «${question.es}» en inglés`}
      {question.kind === "spell" && <SpeakButton text={question.speak} />}
    </h3>
    {question.kind === "order" && <p className="eng-q-hint">{question.es}</p>}
    <div className={`eng-build-line${result === null ? "" : result ? " is-ok" : " is-bad"}`} aria-label="Tu respuesta" aria-live="polite">
      {placed.length === 0 && <span className="eng-build-empty">Toca las fichas en orden</span>}
      {placed.map((pieceIndex, position) => <button key={pieceIndex} type="button" className="eng-chip-piece is-placed" disabled={locked} onClick={() => setPlaced(placed.filter((_, at) => at !== position))} aria-label={`Quitar ${pieces[pieceIndex]}`}>{pieces[pieceIndex]}</button>)}
    </div>
    <div className="eng-build-bank" role="group" aria-label="Fichas disponibles">
      {pieces.map((piece, index) => <button key={index} type="button" className="eng-chip-piece" disabled={locked || placed.includes(index)} onClick={() => setPlaced([...placed, index])}>{piece}</button>)}
    </div>
    <Feedback ok={result}>{result ? `¡Muy bien! ${answerText}` : `Casi. Debía decir: ${answerText}`}</Feedback>
    <div className="eng-q-actions">
      {!locked && <>
        <button type="button" className="button button-ghost" onClick={() => setPlaced([])} disabled={!placed.length}><Eraser size={16} aria-hidden="true" /> Borrar</button>
        <button type="button" className="button button-dark" onClick={check} disabled={!full}>Comprobar <Check size={16} aria-hidden="true" /></button>
      </>}
      {locked && <button type="button" className="button button-dark eng-q-next" autoFocus onClick={() => onDone(Boolean(result))}>{last ? "Ver resultado" : "Continuar"} <ArrowRight size={16} aria-hidden="true" /></button>}
    </div>
  </div>;
}
