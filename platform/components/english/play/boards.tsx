"use client";

import { useEffect, useRef, useState } from "react";
import type { MemoryCard, Pair } from "@/lib/english/play/engine";
import { speak } from "./speech";

type Side = "left" | "right";

/** Une cada palabra en inglés (izquierda) con su significado (derecha). Se puede empezar por cualquiera de los dos lados. */
export function MatchGame({ lefts, rights, onFinish }: { lefts: Pair[]; rights: Pair[]; onFinish: (mistakes: number) => void }) {
  const [first, setFirst] = useState<{ side: Side; id: string } | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<{ left: string; right: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const finish = useRef(onFinish);
  useEffect(() => { finish.current = onFinish; });
  useEffect(() => { if (lefts.length && matched.length === lefts.length) finish.current(mistakes); }, [matched, lefts.length, mistakes]);

  function pick(side: Side, id: string) {
    if (flash || matched.includes(id)) return;
    if (side === "left") speak(id);
    if (!first || first.side === side) { setFirst(first && first.side === side && first.id === id ? null : { side, id }); return; }
    const left = side === "left" ? id : first.id, right = side === "right" ? id : first.id;
    setFirst(null);
    if (left === right) { setMatched((current) => [...current, left]); return; }
    setMistakes((count) => count + 1);
    setFlash({ left, right });
    timer.current = setTimeout(() => setFlash(null), 650);
  }

  const classOf = (side: Side, id: string) => {
    if (matched.includes(id)) return " is-matched";
    if (flash && flash[side] === id) return " is-miss";
    return first?.side === side && first.id === id ? " is-picked" : "";
  };
  return <div className="eng-match">
    <p className="eng-board-help">Toca una palabra y luego su significado. Errores: <b>{mistakes}</b></p>
    <div className="eng-match-grid">
      <ul aria-label="Palabras en inglés">{lefts.map((pair) => <li key={pair.id}><button type="button" className={`eng-match-item${classOf("left", pair.id)}`} onClick={() => pick("left", pair.id)} disabled={matched.includes(pair.id)} aria-pressed={first?.side === "left" && first.id === pair.id}>{pair.left}</button></li>)}</ul>
      <ul aria-label="Significados">{rights.map((pair) => <li key={pair.id}><button type="button" className={`eng-match-item${classOf("right", pair.id)}`} onClick={() => pick("right", pair.id)} disabled={matched.includes(pair.id)} aria-pressed={first?.side === "right" && first.id === pair.id}>{pair.right}</button></li>)}</ul>
    </div>
  </div>;
}

/** Memoria: voltea dos cartas; si son la palabra y su imagen (o su significado), se quedan. */
export function MemoryGame({ deck, onFinish }: { deck: MemoryCard[]; onFinish: (moves: number) => void }) {
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const finish = useRef(onFinish);
  useEffect(() => { finish.current = onFinish; });
  useEffect(() => { if (deck.length && matched.length === deck.length / 2) finish.current(moves); }, [matched, deck.length, moves]);

  function flip(card: MemoryCard) {
    if (open.length >= 2 || open.includes(card.id) || matched.includes(card.pair)) return;
    speak(card.speak);
    const next = [...open, card.id];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((count) => count + 1);
    const [a, b] = next.map((id) => deck.find((item) => item.id === id) as MemoryCard);
    timer.current = setTimeout(() => {
      if (a.pair === b.pair) setMatched((current) => [...current, a.pair]);
      setOpen([]);
    }, a.pair === b.pair ? 450 : 1000);
  }

  return <div className="eng-memory">
    <p className="eng-board-help">Encuentra cada palabra con su pareja. Intentos: <b>{moves}</b> · Parejas: <b>{matched.length}/{deck.length / 2}</b></p>
    <div className="eng-memory-grid">
      {deck.map((card) => {
        const up = open.includes(card.id) || matched.includes(card.pair);
        return <button key={card.id} type="button" className={`eng-memory-card${up ? " is-up" : ""}${matched.includes(card.pair) ? " is-matched" : ""}${card.kind === "pic" ? " is-pic" : ""}`} onClick={() => flip(card)} aria-label={up ? card.face : "Carta boca abajo"} aria-pressed={up}>
          <span aria-hidden={!up}>{up ? card.face : "?"}</span>
        </button>;
      })}
    </div>
  </div>;
}
