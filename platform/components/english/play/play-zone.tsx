"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Brain, CircleHelp, Clapperboard, Headphones, Link2, ListOrdered, Lock, RotateCcw, Star, TextCursorInput, Trophy, Type, Zap, type LucideIcon } from "lucide-react";
import { CodeForm } from "@/components/english/code-form";
import { Modal } from "@/components/english/modal";
import {
  challengeQuestions, gapQuestions, LIGHTNING_SECONDS, lightningQuestions, listenQuestions, matchPairs, memoryDeck, orderable, orderQuestions, quizQuestions, seeded, shuffle, spellable,
  spellQuestions, starsFor, type ChoiceQuestion, type Question,
} from "@/lib/english/play/engine";
import { missionStars } from "@/lib/english/play/missions";
import { hasBadge, hasSticker, recordChallenge, recordLightning, recordMission, starsOf, totalStars, unitKey } from "@/lib/english/play/progress";
import type { UnitView } from "@/lib/english/play/units";
import { MatchGame, MemoryGame } from "./boards";
import { MissionPlayer } from "./mission-player";
import { Lightning, QuestionRunner } from "./runners";
import { SpeakButton } from "./question-view";
import { speak, useProgress } from "./speech";

type GameId = "match" | "memory" | "listen" | "quiz" | "gap" | "order" | "spell" | "challenge" | "lightning" | "mission";
type Game = { id: GameId; title: string; text: string; icon: LucideIcon; available: (unit: UnitView) => boolean };

const enough = (unit: UnitView) => unit.words.length >= 4;
const PRACTICE: Game[] = [
  { id: "match", title: "Une las parejas", text: "Une cada palabra con su significado.", icon: Link2, available: enough },
  { id: "memory", title: "Memoria", text: "Encuentra la palabra y su imagen.", icon: Brain, available: enough },
  { id: "listen", title: "Escucha y elige", text: "Oye la palabra y toca lo que es.", icon: Headphones, available: enough },
  { id: "quiz", title: "¿Cómo se dice?", text: "Traduce palabras de la unidad.", icon: CircleHelp, available: enough },
  { id: "gap", title: "Completa la frase", text: "Elige la palabra que falta.", icon: TextCursorInput, available: (unit) => unit.phrases.filter((phrase) => phrase.gap).length >= 3 },
  { id: "order", title: "Ordena la frase", text: "Pon las palabras en su lugar.", icon: ListOrdered, available: (unit) => unit.phrases.filter(orderable).length >= 3 },
  { id: "spell", title: "Deletrea", text: "Arma la palabra letra por letra.", icon: Type, available: (unit) => unit.words.filter(spellable).length >= 4 },
];
const CHALLENGES: Game[] = [
  { id: "challenge", title: "Reto de la unidad", text: "10 preguntas mezcladas. Gana hasta 3 estrellas.", icon: Trophy, available: enough },
  { id: "lightning", title: "Reto relámpago", text: `${LIGHTNING_SECONDS} segundos: ¡todas las que puedas!`, icon: Zap, available: enough },
];
const MISSION: Game = { id: "mission", title: "Misión en escena", text: "Escucha la orden en inglés y mueve los objetos de la escena.", icon: Clapperboard, available: (unit) => Boolean(unit.mission) };
const byId = (id: GameId) => [...PRACTICE, ...CHALLENGES, MISSION].find((game) => game.id === id) as Game;

type Session = { id: GameId; seed: number; done: Done | null };
type Done = { headline: string; detail: string; stars?: number; record?: boolean; sticker?: string };

const newSeed = () => Math.floor(Math.random() * 2147483647);
const stars = (count: number) => "★".repeat(count) + "☆".repeat(3 - count);

const verdict = (count: number) => count === 3 ? "¡Perfecto! Ganaste la insignia de la unidad." : count === 2 ? "¡Muy bien! Te faltó poquito para las 3 estrellas." : count === 1 ? "¡Buen comienzo! Repasa el vocabulario y vuelve a intentarlo." : "Sigue practicando: repasa el vocabulario y vuelve a intentarlo.";

export function PlayZone({ grade, ordinal, units }: { grade: number; ordinal: string; units: UnitView[] }) {
  const [progress, save] = useProgress();
  const [index, setIndex] = useState(0);
  const [session, setSession] = useState<Session | null>(null);
  const unit = units[index];
  const key = unitKey(grade, unit.id);

  const open = (id: GameId) => setSession({ id, seed: newSeed(), done: null });
  const finish = (done: Done) => setSession((current) => (current ? { ...current, done } : current));

  /** Cuerpo del juego abierto. Se rearma solo cuando cambia la partida (semilla), no en cada pintura. */
  const body = useMemo<ReactNode>(() => {
    if (!session || session.done || unit.locked) return null;
    const rng = seeded(session.seed);
    const practiced = (correct: number, total: number) => finish({ headline: `${correct} de ${total}`, detail: correct === total ? "¡Todas bien!" : "Sigue practicando para acertar todas." });
    const run = (questions: Question[]) => <QuestionRunner questions={questions} onFinish={practiced} />;
    switch (session.id) {
      case "match": {
        const pairs = matchPairs(unit, rng, 6);
        return <MatchGame lefts={pairs} rights={shuffle(pairs, seeded(session.seed + 1))} onFinish={(mistakes) => finish({ headline: "¡Lo lograste!", detail: mistakes === 0 ? "Sin ningún error." : `Con ${mistakes} ${mistakes === 1 ? "error" : "errores"}.` })} />;
      }
      case "memory":
        return <MemoryGame deck={memoryDeck(unit, rng, 6)} onFinish={(moves) => finish({ headline: "¡Encontraste todas las parejas!", detail: `En ${moves} intentos.` })} />;
      case "listen": return run(listenQuestions(unit, rng, 8));
      case "quiz": return run(quizQuestions(unit, rng, 8));
      case "gap": return run(gapQuestions(unit, rng, 6));
      case "order": return run(orderQuestions(unit, rng, 5));
      case "spell": return run(spellQuestions(unit, rng, 6));
      case "challenge":
        return <QuestionRunner questions={challengeQuestions(unit, rng)} onFinish={(correct, total) => {
          const count = starsFor(correct, total);
          save((current) => recordChallenge(current, key, count, correct));
          finish({ headline: `${correct} de ${total}`, detail: verdict(count), stars: count });
        }} />;
      case "mission": {
        const mission = unit.mission;
        if (!mission) return null;
        return <MissionPlayer key={session.seed} mission={mission} onFinish={(firstTry, count) => {
          const earned = missionStars(firstTry, count);
          save((current) => recordMission(current, key, earned));
          finish({ headline: `¡Misión cumplida! ${mission.sticker}`, detail: `${firstTry} de ${count} órdenes a la primera. Ganaste la calcomanía «${mission.title}».`, stars: earned, sticker: mission.sticker });
        }} />;
      }
      case "lightning":
        return <Lightning questions={lightningQuestions(unit, rng, 60) as ChoiceQuestion[]} seconds={LIGHTNING_SECONDS} onFinish={(score, answered) => {
          const record = score > (progress.lightning[key] ?? 0);
          save((current) => recordLightning(current, key, score));
          finish({ headline: `${score} ${score === 1 ? "acierto" : "aciertos"}`, detail: `Contestaste ${answered} ${answered === 1 ? "pregunta" : "preguntas"} en ${LIGHTNING_SECONDS} segundos.`, record });
        }} />;
    }
    // `finish`, `save` y `progress` cambian cada pintura; la partida solo se rearma al cambiar sesión o unidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, session?.seed, session?.done, unit, key]);

  const total = totalStars(progress, grade);
  const albumUnits = units.filter((item) => item.sticker);
  const earned = albumUnits.filter((item) => hasSticker(progress, unitKey(grade, item.id))).length;
  const game = session ? byId(session.id) : null;

  return <div className="eng-play">
    <div className="eng-play-summary" aria-live="polite">
      <span className="eng-stars-total"><Star size={18} aria-hidden="true" /> <b>{total}</b> de {units.length * 3} estrellas</span>
      {albumUnits.length > 0 && <span className="eng-album" role="img" aria-label={`Álbum: ${earned} de ${albumUnits.length} calcomanías`}>
        <b>Álbum</b>
        {albumUnits.map((item) => <i key={item.id} className={hasSticker(progress, unitKey(grade, item.id)) ? "is-got" : undefined} title={hasSticker(progress, unitKey(grade, item.id)) ? item.title : "Calcomanía por ganar"}>{hasSticker(progress, unitKey(grade, item.id)) ? item.sticker : "?"}</i>)}
      </span>}
      <small>Tu progreso se guarda en este equipo. Si cambias de celular o computador, empiezas de nuevo.</small>
    </div>

    <div className="eng-unit-tabs" role="tablist" aria-label="Unidades">
      {units.map((item, at) => {
        const unitStars = starsOf(progress, unitKey(grade, item.id));
        return <button key={item.id} type="button" role="tab" id={`tab-${item.id}`} aria-selected={at === index} aria-controls="panel-unidad" className={at === index ? "is-active" : undefined} onClick={() => setIndex(at)}>
          <span className="eng-unit-tab-no">Unit {at + 1}{hasBadge(progress, unitKey(grade, item.id)) && <i title="Insignia ganada" aria-label="Insignia ganada">🏅</i>}</span>
          <strong>{item.title}</strong>
          <small>{item.locked ? <><Lock size={12} aria-hidden="true" /> Con código</> : <span aria-label={`${unitStars} de 3 estrellas`}>{stars(unitStars)}</span>}</small>
        </button>;
      })}
    </div>

    <section id="panel-unidad" role="tabpanel" aria-labelledby={`tab-${unit.id}`} className="eng-unit-panel">
      <header className="eng-unit-head"><p className="eyebrow">Unit {index + 1} · Grado {ordinal}</p><h2>{unit.title}</h2><p>{unit.topic}</p></header>

      {unit.locked ? <div className="eng-play-lock">
        <Lock size={30} aria-hidden="true" />
        <h3>Esta unidad se abre con el código de tu libro</h3>
        <p>La primera unidad de cada grado es de muestra. Escribe el código de tu libro de {ordinal} para jugar las demás.</p>
        <CodeForm grade={grade} tone="light" />
      </div> : <>
        {unit.mission && <>
          <h3 className="eng-play-h">Misión en escena</h3>
          <button type="button" className="eng-mission-card" onClick={() => open("mission")}>
            <span className="eng-mission-sticker" aria-hidden="true">{hasSticker(progress, key) ? unit.mission.sticker : "❔"}</span>
            <span><strong>{unit.mission.title}</strong><small>{unit.mission.story}</small>
              <em>{hasSticker(progress, key) ? <>Calcomanía ganada · <span aria-label={`${progress.missions[key].stars} de 3 estrellas`}>{stars(progress.missions[key].stars)}</span></> : "Escucha, mira y mueve: gana la calcomanía de esta unidad"}</em></span>
            <span className="eng-mission-go"><Clapperboard size={18} aria-hidden="true" /> Jugar</span>
          </button>
        </>}

        <h3 className="eng-play-h">Retos</h3>
        <div className="eng-games is-challenges">
          {CHALLENGES.filter((item) => item.available(unit)).map((item) => {
            const Icon = item.icon, record = item.id === "challenge" ? progress.units[key] : null, best = item.id === "lightning" ? progress.lightning[key] : 0;
            return <button key={item.id} type="button" className="eng-game is-challenge" onClick={() => open(item.id)}>
              <span className="eng-game-icon" aria-hidden="true"><Icon size={26} /></span>
              <strong>{item.title}</strong><small>{item.text}</small>
              <em>{record ? <>Mejor: {record.best}/10 · <span aria-label={`${record.stars} de 3 estrellas`}>{stars(record.stars)}</span></> : best ? `Mejor marca: ${best}` : "Aún sin jugar"}</em>
            </button>;
          })}
        </div>

        <h3 className="eng-play-h">Juegos para practicar</h3>
        <div className="eng-games">
          {PRACTICE.filter((item) => item.available(unit)).map((item) => {
            const Icon = item.icon;
            return <button key={item.id} type="button" className="eng-game" onClick={() => open(item.id)}>
              <span className="eng-game-icon" aria-hidden="true"><Icon size={24} /></span>
              <strong>{item.title}</strong><small>{item.text}</small>
            </button>;
          })}
        </div>

        <h3 className="eng-play-h">Vocabulario de la unidad</h3>
        <p className="eng-play-note">Toca una palabra para escucharla. Repásalas antes de jugar.</p>
        <ul className="eng-words">
          {unit.words.map((word) => <li key={word.en}>
            <button type="button" className="eng-word" onClick={() => speak(word.en)}>
              <span className="eng-word-emoji" aria-hidden="true">{word.emoji || "•"}</span>
              <b>{word.en}</b><small>{word.es}</small>
            </button>
          </li>)}
        </ul>

        <h3 className="eng-play-h">Frases para decir en voz alta</h3>
        <ul className="eng-phrases">
          {unit.phrases.map((phrase) => <li key={phrase.en}><span><b>{phrase.en}</b><small>{phrase.es}</small></span><SpeakButton text={phrase.en} label="Escuchar la frase" /></li>)}
        </ul>
      </>}
    </section>

    <Modal open={Boolean(session && game)} onClose={() => setSession(null)} title={game?.title ?? ""} subtitle={`Unit ${index + 1} · ${unit.title}`} size="large">
      <div className="eng-play-stage">
        {session?.done ? <div className="eng-result">
          {session.done.sticker && <p className="eng-result-sticker" aria-hidden="true">{session.done.sticker}</p>}
          {session.done.stars !== undefined && <p className="eng-result-stars" aria-label={`${session.done.stars} de 3 estrellas`}>{stars(session.done.stars)}</p>}
          <h3>{session.done.headline}</h3>
          <p>{session.done.detail}</p>
          {session.done.record && <p className="eng-result-record">🏆 ¡Nueva mejor marca!</p>}
          <div className="eng-q-actions">
            <button type="button" className="button button-dark" autoFocus onClick={() => open(session.id)}><RotateCcw size={16} aria-hidden="true" /> Jugar otra vez</button>
            <button type="button" className="button button-ghost" onClick={() => setSession(null)}>Elegir otro juego</button>
          </div>
        </div> : body}
      </div>
    </Modal>
  </div>;
}
