/**
 * Juegos y retos del Área de Inglés: motor puro (sin React, sin red) que convierte el vocabulario y las frases de
 * cada unidad en preguntas, tableros y puntajes. Todo recibe un generador aleatorio para poder probarlo con semilla.
 * No importa nada de la app: lo corren tanto el navegador como `npm test`.
 */

export type Rng = () => number;

/** Generador con semilla (mulberry32): mismos números para la misma semilla, útil en pruebas. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const list = [...items];
  for (let index = list.length - 1; index > 0; index--) {
    const other = Math.floor(rng() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}

/** `count` elementos distintos al azar; si la lista es más corta, la devuelve completa. */
export const sample = <T,>(items: readonly T[], count: number, rng: Rng) => shuffle(items, rng).slice(0, count);

// ── Contenido ────────────────────────────────────────────────────────────────

export type Word = { en: string; es: string; emoji: string };
export type Gap = { answer: string; wrong: string[]; before: string; after: string };
export type Phrase = { en: string; es: string; gap: Gap | null };
export type Unit = { id: string; title: string; topic: string; words: Word[]; phrases: Phrase[] };

/**
 * Cómo se escribe el contenido (una línea por palabra o frase):
 *   palabra:  "hello|hola|👋"            inglés | español | emoji (el emoji es opcional)
 *   frase:    "I [like;likes;am] pizza.|Me gusta la pizza."   lo que va entre [ ] es el hueco:
 *             la primera opción es la correcta y las demás son distractores (inglés | español).
 */
export type RawUnit = { title: string; topic: string; words: string[]; phrases: string[] };

export function parseWord(line: string): Word {
  const [en = "", es = "", emoji = ""] = line.split("|").map((part) => part.trim());
  return { en, es, emoji };
}

export function parsePhrase(line: string): Phrase {
  const [text = "", es = ""] = line.split("|").map((part) => part.trim());
  const match = /\[([^\]]+)\]/.exec(text);
  if (!match) return { en: text, es, gap: null };
  const [answer, ...wrong] = match[1].split(";").map((part) => part.trim());
  return {
    en: text.replace(match[0], answer),
    es,
    gap: { answer, wrong, before: text.slice(0, match.index), after: text.slice(match.index + match[0].length) },
  };
}

export function parseUnit(raw: RawUnit, id: string): Unit {
  return { id, title: raw.title, topic: raw.topic, words: raw.words.map(parseWord), phrases: raw.phrases.map(parsePhrase) };
}

// ── Preguntas ────────────────────────────────────────────────────────────────

export type Option = { value: string; label: string };
export type ChoiceMode = "quiz-en" | "quiz-es" | "listen" | "gap";
export type ChoiceQuestion = {
  kind: "choice"; mode: ChoiceMode; prompt: string; big: string; speak: string; hint: string;
  options: Option[]; answer: string; explain: string;
};
export type OrderQuestion = { kind: "order"; es: string; tokens: string[]; answer: string[]; speak: string };
export type SpellQuestion = { kind: "spell"; emoji: string; es: string; letters: string[]; answer: string; speak: string };
export type Question = ChoiceQuestion | OrderQuestion | SpellQuestion;

const label = (word: Word) => [word.emoji, word.es].filter(Boolean).join(" ");

/** Distractores: otras palabras de la unidad, sin repetir la inglesa ni la española de la correcta. */
function others(unit: Unit, word: Word, count: number, rng: Rng) {
  return sample(unit.words.filter((item) => item.en !== word.en && item.es !== word.es), count, rng);
}

/** Palabras cuya pregunta tiene 4 opciones distintas. Una unidad con menos de 4 palabras no genera preguntas de opción. */
const canChoose = (unit: Unit) => unit.words.length >= 4;

/** Ordena las opciones al azar y las deja sin repetidos. */
const finalize = (options: Option[], rng: Rng) => shuffle([...new Map(options.map((option) => [option.value, option])).values()], rng);

/** Una palabra por pregunta, recorriendo la unidad mezclada y repitiendo la vuelta si piden más palabras que las que hay. */
function wordsFor(unit: Unit, count: number, rng: Rng) {
  const out: Word[] = [];
  while (out.length < count && unit.words.length) out.push(...shuffle(unit.words, rng));
  return out.slice(0, count);
}

export function quizQuestions(unit: Unit, rng: Rng, count = 8): ChoiceQuestion[] {
  if (!canChoose(unit)) return [];
  return wordsFor(unit, count, rng).map((word, index): ChoiceQuestion => {
    const wrong = others(unit, word, 3, rng);
    // Alterna: ver la palabra en inglés y elegir el significado, o ver el significado y elegir cómo se dice.
    if (index % 2 === 0) return {
      kind: "choice", mode: "quiz-es", prompt: `¿Qué significa «${word.en}»?`, big: word.emoji, speak: word.en, hint: "",
      options: finalize([word, ...wrong].map((item) => ({ value: item.es, label: item.es })), rng), answer: word.es, explain: `${word.en} = ${word.es}`,
    };
    return {
      kind: "choice", mode: "quiz-en", prompt: `¿Cómo se dice «${word.es}» en inglés?`, big: word.emoji, speak: "", hint: "",
      options: finalize([word, ...wrong].map((item) => ({ value: item.en, label: item.en })), rng), answer: word.en, explain: `${word.es} = ${word.en}`,
    };
  });
}

export function listenQuestions(unit: Unit, rng: Rng, count = 6): ChoiceQuestion[] {
  if (!canChoose(unit)) return [];
  return wordsFor(unit, count, rng).map((word): ChoiceQuestion => ({
    kind: "choice", mode: "listen", prompt: "Escucha y elige lo que oíste", big: "🔊", speak: word.en, hint: "",
    options: finalize([word, ...others(unit, word, 3, rng)].map((item) => ({ value: item.en, label: label(item) })), rng), answer: word.en, explain: `${word.en} = ${word.es}`,
  }));
}

export function gapQuestions(unit: Unit, rng: Rng, count = 5): ChoiceQuestion[] {
  const phrases = unit.phrases.filter((phrase) => phrase.gap);
  return sample(phrases, count, rng).map((phrase): ChoiceQuestion => {
    const gap = phrase.gap as Gap;
    return {
      kind: "choice", mode: "gap", prompt: `${gap.before}_____${gap.after}`, big: "", speak: phrase.en, hint: phrase.es,
      options: finalize([gap.answer, ...gap.wrong].map((text) => ({ value: text, label: text })), rng), answer: gap.answer, explain: phrase.en,
    };
  });
}

/** Frases de 3 a 9 palabras: más cortas no son un reto y más largas no caben en el celular. */
export const orderable = (phrase: Phrase) => { const size = phrase.en.split(/\s+/).length; return size >= 3 && size <= 9; };

export function orderQuestions(unit: Unit, rng: Rng, count = 5): OrderQuestion[] {
  return sample(unit.phrases.filter(orderable), count, rng).map((phrase): OrderQuestion => {
    const answer = phrase.en.split(/\s+/);
    let tokens = shuffle(answer, rng);
    // Si la mezcla quedó igual a la frase, se reintenta para que haya algo que ordenar.
    for (let tries = 0; tries < 8 && tokens.join(" ") === answer.join(" "); tries++) tokens = shuffle(answer, rng);
    return { kind: "order", es: phrase.es, tokens, answer, speak: phrase.en };
  });
}

/** Palabras de una sola palabra, solo letras, de 3 a 10 letras. */
export const spellable = (word: Word) => /^[A-Za-z]{3,10}$/.test(word.en);

export function spellQuestions(unit: Unit, rng: Rng, count = 6): SpellQuestion[] {
  return sample(unit.words.filter(spellable), count, rng).map((word): SpellQuestion => {
    const answer = word.en.toLowerCase().split("");
    let letters = shuffle(answer, rng);
    for (let tries = 0; tries < 8 && letters.join("") === answer.join("") && new Set(answer).size > 1; tries++) letters = shuffle(answer, rng);
    return { kind: "spell", emoji: word.emoji, es: word.es, letters, answer: word.en.toLowerCase(), speak: word.en };
  });
}

/** Reto de la unidad: 10 preguntas mezcladas con todo lo que la unidad permite. */
export const CHALLENGE_SIZE = 10;

export function challengeQuestions(unit: Unit, rng: Rng): Question[] {
  const parts: Question[] = [
    ...quizQuestions(unit, rng, 3), ...listenQuestions(unit, rng, 2), ...gapQuestions(unit, rng, 2), ...orderQuestions(unit, rng, 2), ...spellQuestions(unit, rng, 1),
  ];
  // Si la unidad no tiene de algún tipo, se completa con preguntas de vocabulario.
  if (parts.length < CHALLENGE_SIZE) parts.push(...quizQuestions(unit, rng, CHALLENGE_SIZE - parts.length));
  return shuffle(parts, rng).slice(0, CHALLENGE_SIZE);
}

/** Reto relámpago: muchas preguntas rápidas de opción; el tiempo lo lleva la pantalla. */
export const LIGHTNING_SECONDS = 60;

export function lightningQuestions(unit: Unit, rng: Rng, count = 40): ChoiceQuestion[] {
  return shuffle([...quizQuestions(unit, rng, Math.ceil(count / 2)), ...listenQuestions(unit, rng, Math.floor(count / 4)), ...gapQuestions(unit, rng, Math.floor(count / 4))], rng);
}

// ── Tableros ─────────────────────────────────────────────────────────────────

export type Pair = { id: string; left: string; right: string; speak: string };

/** Parejas inglés ↔ español (con emoji cuando lo hay). */
export function matchPairs(unit: Unit, rng: Rng, count = 6): Pair[] {
  return sample(unit.words, count, rng).map((word) => ({ id: word.en, left: word.en, right: label(word), speak: word.en }));
}

export type MemoryCard = { id: string; pair: string; face: string; kind: "en" | "pic"; speak: string };

/** Memoria: cada pareja es la palabra en inglés y su imagen (emoji) o, si no tiene, su significado. */
export function memoryDeck(unit: Unit, rng: Rng, pairs = 6): MemoryCard[] {
  const withPicture = unit.words.filter((word) => word.emoji);
  const pool = withPicture.length >= pairs ? withPicture : unit.words;
  const cards = sample(pool, pairs, rng).flatMap((word): MemoryCard[] => [
    { id: `${word.en}-en`, pair: word.en, face: word.en, kind: "en", speak: word.en },
    { id: `${word.en}-pic`, pair: word.en, face: word.emoji || word.es, kind: "pic", speak: word.en },
  ]);
  return shuffle(cards, rng);
}

// ── Puntaje ──────────────────────────────────────────────────────────────────

/** Estrellas del reto: 3 con 90 % o más, 2 con 70 %, 1 con 50 %. */
export function starsFor(correct: number, total: number) {
  if (!total) return 0;
  const ratio = correct / total;
  return ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.5 ? 1 : 0;
}

/** Revisa que un orden de fichas arme la frase. */
export const sameOrder = (tokens: readonly string[], answer: readonly string[]) => tokens.length === answer.length && tokens.every((token, index) => token === answer[index]);
