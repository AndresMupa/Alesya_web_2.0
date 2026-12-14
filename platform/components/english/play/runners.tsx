"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import type { ChoiceQuestion, Question } from "@/lib/english/play/engine";
import { QuestionView } from "./question-view";

/** Una serie de preguntas una tras otra, con barra de avance. Avisa al terminar con los aciertos y el total. */
export function QuestionRunner({ questions, onFinish }: { questions: Question[]; onFinish: (correct: number, total: number) => void }) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const question = questions[index];
  const last = index === questions.length - 1;

  function done(ok: boolean) {
    const score = correct + (ok ? 1 : 0);
    if (last) { onFinish(score, questions.length); return; }
    setCorrect(score);
    setIndex(index + 1);
  }

  return <div className="eng-runner">
    <div className="eng-runner-bar"><span>Pregunta {index + 1} de {questions.length}</span><progress value={index} max={questions.length} aria-label="Avance" /><b>{correct} ✓</b></div>
    <QuestionView key={index} question={question} onDone={done} last={last} />
  </div>;
}

/** Reto relámpago: tantas preguntas como se pueda antes de que se acabe el tiempo. Avanza solo, sin castigo por errar. */
export function Lightning({ questions, seconds, onFinish }: { questions: ChoiceQuestion[]; seconds: number; onFinish: (score: number, answered: number) => void }) {
  const [left, setLeft] = useState(seconds);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const answered = useRef(0);
  const finished = useRef(false);
  const latest = useRef({ score, onFinish });
  useEffect(() => { latest.current = { score, onFinish }; });

  useEffect(() => {
    const timer = setInterval(() => setLeft((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (left > 0 || finished.current) return;
    finished.current = true;
    latest.current.onFinish(latest.current.score, answered.current);
  }, [left]);

  function done(ok: boolean) {
    answered.current += 1;
    if (ok) setScore((value) => value + 1);
    setIndex((value) => value + 1);
  }

  if (left <= 0) return <p className="eng-feedback" role="status">¡Se acabó el tiempo!</p>;
  const question = questions[index % questions.length];
  return <div className="eng-runner is-lightning">
    <div className="eng-runner-bar">
      <span className={left <= 10 ? "eng-clock is-low" : "eng-clock"}><Timer size={16} aria-hidden="true" /> {left} s</span>
      <progress value={seconds - left} max={seconds} aria-label="Tiempo" />
      <b>{score} ✓</b>
    </div>
    <QuestionView key={index} question={question} onDone={done} autoAdvanceMs={question.mode === "gap" ? 1100 : 750} />
  </div>;
}
