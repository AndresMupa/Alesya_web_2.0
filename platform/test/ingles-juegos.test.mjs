import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CHALLENGE_SIZE, challengeQuestions, gapQuestions, lightningQuestions, listenQuestions, matchPairs, memoryDeck, orderable, orderQuestions, parsePhrase, parseUnit,
  parseWord, quizQuestions, sameOrder, seeded, shuffle, spellable, spellQuestions, starsFor,
} from "../lib/english/play/engine.ts";
import { emptyProgress, hasBadge, parseProgress, recordChallenge, recordLightning, starsOf, totalStars, unitKey } from "../lib/english/play/progress.ts";
import { grade1 } from "../lib/english/play/content-1.ts";
import { grade2 } from "../lib/english/play/content-2.ts";
import { grade3 } from "../lib/english/play/content-3.ts";
import { grade4 } from "../lib/english/play/content-4.ts";
import { grade5 } from "../lib/english/play/content-5.ts";

const GRADES = { 1: grade1, 2: grade2, 3: grade3, 4: grade4, 5: grade5 };
const everyUnit = () => Object.entries(GRADES).flatMap(([grade, units]) => units.map((raw, index) => ({ grade: Number(grade), index, unit: parseUnit(raw, `u${index + 1}`) })));
const where = ({ grade, index }) => `${grade}° unidad ${index + 1}`;
const letters = (text) => [...text].sort().join("");

test("lectura de palabras y frases con hueco", () => {
  assert.deepEqual(parseWord("hello|hola|👋"), { en: "hello", es: "hola", emoji: "👋" });
  assert.deepEqual(parseWord("goodbye|adiós"), { en: "goodbye", es: "adiós", emoji: "" });
  const phrase = parsePhrase("I [like;likes;am] pizza.|Me gusta la pizza.");
  assert.equal(phrase.en, "I like pizza.");
  assert.equal(phrase.es, "Me gusta la pizza.");
  assert.deepEqual(phrase.gap, { answer: "like", wrong: ["likes", "am"], before: "I ", after: " pizza." });
  assert.equal(parsePhrase("What time is it?|¿Qué hora es?").gap, null);
});

test("cada grado tiene 4 unidades con contenido bien formado", () => {
  for (const units of Object.values(GRADES)) assert.equal(units.length, 4);
  for (const item of everyUnit()) {
    const { unit } = item, name = where(item);
    assert.ok(unit.title && unit.topic, `${name}: título y tema`);
    assert.ok(unit.words.length >= 8, `${name}: al menos 8 palabras`);
    assert.ok(unit.phrases.length >= 5, `${name}: al menos 5 frases`);
    for (const word of unit.words) assert.ok(word.en && word.es, `${name}: palabra incompleta «${word.en}»`);
    const unique = (values, what) => { const seen = new Set(); for (const value of values) { const key = value.toLowerCase(); assert.ok(!seen.has(key), `${name}: ${what} repetido «${value}»`); seen.add(key); } };
    unique(unit.words.map((word) => word.en), "inglés");
    unique(unit.words.map((word) => word.es), "español");
    unique(unit.words.filter((word) => word.emoji).map((word) => word.emoji), "emoji");
    assert.ok(unit.words.filter(spellable).length >= 4, `${name}: al menos 4 palabras para deletrear`);
    assert.ok(unit.phrases.filter(orderable).length >= 3, `${name}: al menos 3 frases para ordenar`);
    assert.ok(unit.phrases.filter((phrase) => phrase.gap).length >= 3, `${name}: al menos 3 frases con hueco`);
  }
});

test("los huecos tienen una respuesta y al menos dos distractores distintos", () => {
  for (const item of everyUnit()) for (const phrase of item.unit.phrases) {
    assert.ok(phrase.es, `${where(item)}: «${phrase.en}» sin traducción`);
    assert.ok(!/[\[\]]/.test(phrase.en), `${where(item)}: corchetes sin cerrar en «${phrase.en}»`);
    if (!phrase.gap) continue;
    const all = [phrase.gap.answer, ...phrase.gap.wrong];
    assert.ok(phrase.gap.answer, `${where(item)}: hueco sin respuesta en «${phrase.en}»`);
    assert.ok(phrase.gap.wrong.length >= 2, `${where(item)}: pocos distractores en «${phrase.en}»`);
    assert.equal(new Set(all.map((text) => text.toLowerCase())).size, all.length, `${where(item)}: opciones repetidas en «${phrase.en}»`);
    assert.equal(`${phrase.gap.before}${phrase.gap.answer}${phrase.gap.after}`, phrase.en);
  }
});

test("las preguntas de opción siempre traen la respuesta correcta entre opciones distintas", () => {
  for (const item of everyUnit()) for (const seed of [1, 7, 42]) {
    const rng = seeded(seed);
    for (const question of [...quizQuestions(item.unit, rng, 12), ...listenQuestions(item.unit, rng, 8), ...gapQuestions(item.unit, rng, 6), ...lightningQuestions(item.unit, rng, 40)]) {
      const values = question.options.map((option) => option.value);
      assert.ok(values.includes(question.answer), `${where(item)}: sin respuesta en «${question.prompt}»`);
      assert.equal(new Set(values).size, values.length, `${where(item)}: opciones repetidas en «${question.prompt}»`);
      assert.ok(values.length >= 3 && values.length <= 4, `${where(item)}: ${values.length} opciones en «${question.prompt}»`);
      assert.ok(question.prompt && question.explain);
    }
  }
});

test("la pregunta de significado no repite el español de la respuesta entre las opciones", () => {
  for (const item of everyUnit()) {
    const byEn = new Map(item.unit.words.map((word) => [word.en, word.es]));
    for (const question of quizQuestions(item.unit, seeded(3), 16).filter((q) => q.mode === "quiz-es")) {
      const word = /«(.+)»/.exec(question.prompt)[1];
      assert.equal(question.answer, byEn.get(word), `${where(item)}: «${word}»`);
    }
  }
});

test("ordenar y deletrear arman la respuesta con las mismas fichas", () => {
  for (const item of everyUnit()) for (const seed of [2, 9, 31]) {
    const rng = seeded(seed);
    for (const question of orderQuestions(item.unit, rng, 8)) {
      assert.equal(letters(question.tokens.join(" ")), letters(question.answer.join(" ")), `${where(item)}: fichas de «${question.es}»`);
      assert.notEqual(question.tokens.join(" "), question.answer.join(" "), `${where(item)}: «${question.es}» ya viene ordenada`);
      assert.ok(sameOrder(question.answer, question.answer) && !sameOrder(question.tokens, question.answer));
    }
    for (const question of spellQuestions(item.unit, rng, 8)) {
      assert.equal(letters(question.letters.join("")), letters(question.answer), `${where(item)}: letras de «${question.answer}»`);
      if (new Set(question.answer).size > 1) assert.notEqual(question.letters.join(""), question.answer, `${where(item)}: «${question.answer}» ya viene deletreada`);
    }
  }
});

test("el reto de la unidad tiene 10 preguntas mezcladas", () => {
  for (const item of everyUnit()) {
    const questions = challengeQuestions(item.unit, seeded(5));
    assert.equal(questions.length, CHALLENGE_SIZE, where(item));
    assert.ok(new Set(questions.map((question) => question.kind)).size >= 2, `${where(item)}: solo un tipo de pregunta`);
  }
});

test("parejas y memoria: cada pareja aparece completa y sin repetirse", () => {
  for (const item of everyUnit()) {
    const pairs = matchPairs(item.unit, seeded(4), 6);
    assert.equal(pairs.length, 6);
    assert.equal(new Set(pairs.map((pair) => pair.id)).size, 6);
    const deck = memoryDeck(item.unit, seeded(4), 6);
    assert.equal(deck.length, 12, where(item));
    assert.equal(new Set(deck.map((card) => card.id)).size, 12);
    for (const card of deck) assert.equal(deck.filter((other) => other.pair === card.pair).length, 2);
    // Las dos caras de una pareja deben verse distintas.
    for (const card of deck) { const mate = deck.find((other) => other.pair === card.pair && other.id !== card.id); assert.notEqual(card.face, mate.face); }
  }
});

test("con semilla el resultado se repite y sin ella cambia de orden", () => {
  const unit = parseUnit(grade1[0], "u1");
  assert.deepEqual(quizQuestions(unit, seeded(11), 6), quizQuestions(unit, seeded(11), 6));
  assert.deepEqual(shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(1)).sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.notDeepEqual(shuffle([1, 2, 3, 4, 5, 6, 7, 8], seeded(1)), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test("una unidad con muy pocas palabras no inventa preguntas de opción", () => {
  const tiny = parseUnit({ title: "x", topic: "y", words: ["a|b", "c|d"], phrases: [] }, "u1");
  assert.deepEqual(quizQuestions(tiny, seeded(1)), []);
  assert.deepEqual(listenQuestions(tiny, seeded(1)), []);
  assert.deepEqual(gapQuestions(tiny, seeded(1)), []);
});

test("estrellas por porcentaje de aciertos", () => {
  assert.equal(starsFor(10, 10), 3);
  assert.equal(starsFor(9, 10), 3);
  assert.equal(starsFor(8, 10), 2);
  assert.equal(starsFor(7, 10), 2);
  assert.equal(starsFor(5, 10), 1);
  assert.equal(starsFor(4, 10), 0);
  assert.equal(starsFor(0, 0), 0);
});

test("el progreso conserva lo mejor y descarta lo que no reconoce", () => {
  let progress = emptyProgress();
  const key = unitKey(3, "u2");
  assert.equal(key, "3-u2");
  progress = recordChallenge(progress, key, 2, 8);
  progress = recordChallenge(progress, key, 1, 6);
  assert.deepEqual(progress.units[key], { stars: 2, best: 8, plays: 2 });
  assert.equal(starsOf(progress, key), 2);
  assert.ok(!hasBadge(progress, key));
  progress = recordChallenge(progress, key, 3, 10);
  assert.ok(hasBadge(progress, key));
  progress = recordChallenge(progress, unitKey(3, "u1"), 1, 5);
  progress = recordChallenge(progress, unitKey(4, "u1"), 3, 10);
  assert.equal(totalStars(progress, 3), 4);
  assert.equal(totalStars(progress, 4), 3);
  progress = recordLightning(recordLightning(progress, key, 12), key, 9);
  assert.equal(progress.lightning[key], 12);
});

test("lo guardado en el navegador no se cree a ciegas", () => {
  assert.deepEqual(parseProgress(null), emptyProgress());
  assert.deepEqual(parseProgress("no es json"), emptyProgress());
  assert.deepEqual(parseProgress("[]"), emptyProgress());
  const messy = JSON.stringify({ units: { "3-u2": { stars: 99, best: -4, plays: 2.5 }, "9-u1": { stars: 3 }, "__proto__": { stars: 3 }, "2-u4": { stars: 2, best: 7, plays: 3 } }, lightning: { "1-u1": 14, "x": 5, "2-u2": "mucho" } });
  const parsed = parseProgress(messy);
  assert.deepEqual(Object.keys(parsed.units).sort(), ["2-u4", "3-u2"]);
  assert.deepEqual(parsed.units["3-u2"], { stars: 0, best: 0, plays: 0 });
  assert.deepEqual(parsed.units["2-u4"], { stars: 2, best: 7, plays: 3 });
  assert.deepEqual(parsed.lightning, { "1-u1": 14, "2-u2": 0 });
});
