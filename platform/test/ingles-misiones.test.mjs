import assert from "node:assert/strict";
import { test } from "node:test";
import { feedbackFor, instructionEs, instructionSay, judge, missionStars, placedSpots } from "../lib/english/play/missions.ts";
import { MISSIONS, SCENES } from "../lib/english/play/scenes.ts";
import { emptyProgress, hasSticker, parseProgress, recordMission } from "../lib/english/play/progress.ts";
import { grade1 } from "../lib/english/play/content-1.ts";
import { grade2 } from "../lib/english/play/content-2.ts";
import { grade3 } from "../lib/english/play/content-3.ts";
import { grade4 } from "../lib/english/play/content-4.ts";
import { grade5 } from "../lib/english/play/content-5.ts";

const GRADES = { 1: grade1, 2: grade2, 3: grade3, 4: grade4, 5: grade5 };
const entries = Object.entries(MISSIONS);
const accepted = (instruction) => (Array.isArray(instruction.place) ? instruction.place : [instruction.place]);

test("hay misiones en los 5 grados y cada clave apunta a una unidad que existe", () => {
  assert.equal(entries.length, 10);
  const grades = new Set();
  for (const [key] of entries) {
    assert.match(key, /^[1-5]-u[1-4]$/);
    const [grade, unit] = key.split("-");
    assert.ok(GRADES[grade][Number(unit.slice(1)) - 1], `${key}: la unidad no existe`);
    grades.add(grade);
  }
  assert.equal(grades.size, 5);
});

test("cada misión usa una escena que existe y órdenes bien armadas", () => {
  for (const [key, mission] of entries) {
    const scene = SCENES[mission.scene];
    assert.ok(scene, `${key}: escena «${mission.scene}»`);
    assert.ok(mission.title && mission.story && mission.sticker, `${key}: título, historia y calcomanía`);
    assert.ok(mission.instructions.length >= 4 && mission.instructions.length <= 8, `${key}: entre 4 y 8 órdenes`);
    const placeIds = scene.places.map((place) => place.id), itemIds = scene.items.map((item) => item.id);
    for (const [at, instruction] of mission.instructions.entries()) {
      const name = `${key} orden ${at + 1}`;
      for (const place of accepted(instruction)) assert.ok(placeIds.includes(place), `${name}: lugar «${place}»`);
      if (instruction.item) assert.ok(itemIds.includes(instruction.item), `${name}: objeto «${instruction.item}»`);
      else assert.ok(instruction.say && instruction.es, `${name}: al tocar hace falta texto en inglés y español`);
      assert.ok(instructionSay(scene, instruction).length > 5, `${name}: texto en inglés`);
      assert.ok(instructionEs(scene, instruction).length > 5, `${name}: texto en español`);
    }
  }
});

test("las escenas no repiten ids y los lugares caben dentro del cuadro", () => {
  for (const scene of Object.values(SCENES)) {
    for (const list of [scene.places, scene.items]) assert.equal(new Set(list.map((entry) => entry.id)).size, list.length, `${scene.id}: ids repetidos`);
    for (const place of scene.places) {
      assert.ok(place.x >= 0 && place.y >= 0 && place.x + place.w <= 100.5 && place.y + place.h <= 100.5, `${scene.id}/${place.id}: se sale de la escena`);
      assert.ok(place.say && place.es, `${scene.id}/${place.id}: nombre`);
    }
    for (const item of scene.items) assert.ok(item.say && item.es && item.emoji, `${scene.id}/${item.id}: objeto incompleto`);
  }
});

test("cada misión se puede ganar: ningún objeto queda sin lugar y las órdenes no se contradicen", () => {
  for (const [key, mission] of entries) {
    const scene = SCENES[mission.scene];
    const moved = mission.instructions.filter((instruction) => instruction.item);
    const ids = moved.map((instruction) => instruction.item);
    assert.equal(new Set(ids).size, ids.length, `${key}: un objeto no puede pedirse dos veces`);
    for (const instruction of mission.instructions) assert.deepEqual(judge(instruction, instruction.item ?? null, accepted(instruction)[0]), { ok: true }, `${key}: la respuesta correcta debe pasar`);
    assert.ok(scene.items.length > moved.length - 1, `${key}: hay objetos suficientes`);
  }
});

test("el juez distingue lugar, objeto y modo", () => {
  const move = { item: "cat", place: "sofa" }, touch = { place: ["ear", "ear2"], say: "Touch your ear.", es: "Toca tu oreja." };
  assert.deepEqual(judge(move, "cat", "sofa"), { ok: true });
  assert.deepEqual(judge(move, "cat", "table"), { ok: false, reason: "place", place: "table" });
  assert.deepEqual(judge(move, "ball", "sofa"), { ok: false, reason: "item", item: "ball" });
  assert.deepEqual(judge(move, null, "sofa"), { ok: false, reason: "choose" });
  assert.deepEqual(judge(move, "cat", null), { ok: false, reason: "void" });
  assert.deepEqual(judge(touch, null, "ear2"), { ok: true });
  assert.deepEqual(judge(touch, null, "nose"), { ok: false, reason: "place", place: "nose" });
  assert.deepEqual(judge(touch, "hat", "ear"), { ok: false, reason: "mode" });
  assert.deepEqual(judge(touch, null, null), { ok: false, reason: "void" });
});

test("el texto de las órdenes se arma solo y el aviso del error nombra lo tocado", () => {
  const scene = SCENES.livingroom;
  assert.equal(instructionSay(scene, { item: "cat", place: "sofa" }), "Put the cat on the sofa.");
  assert.equal(instructionEs(scene, { item: "ball", place: "under-table" }), "Pon la pelota debajo de la mesa.");
  assert.equal(instructionSay(scene, { item: "cat", place: "sofa", say: "Hi." }), "Hi.");
  assert.match(feedbackFor(scene, { ok: false, reason: "place", place: "table" }), /on the table/);
  assert.match(feedbackFor(scene, { ok: false, reason: "item", item: "book" }), /book/);
  assert.equal(feedbackFor(scene, { ok: true }), "");
});

test("estrellas de la misión y objetos puestos en el mismo lugar", () => {
  assert.equal(missionStars(5, 5), 3);
  assert.equal(missionStars(4, 5), 2);
  assert.equal(missionStars(0, 5), 1);
  assert.equal(missionStars(0, 0), 0);
  const spots = placedSpots(SCENES.toyroom, { "red-ball": "box", "green-ball": "box", teddy: "table" });
  assert.notEqual(spots["red-ball"].x, spots["green-ball"].x);
  assert.equal(spots["red-ball"].y, spots["green-ball"].y);
  assert.ok(spots.teddy);
});

test("la calcomanía se guarda, conserva la mejor nota y se valida al leer", () => {
  let progress = recordMission(emptyProgress(), "2-u1", 2);
  assert.ok(hasSticker(progress, "2-u1"));
  progress = recordMission(progress, "2-u1", 1);
  assert.deepEqual(progress.missions["2-u1"], { stars: 2, plays: 2 });
  assert.equal(recordMission(emptyProgress(), "1-u2", 0).missions["1-u2"].stars, 1);
  assert.deepEqual(parseProgress(JSON.stringify(progress)).missions, progress.missions);
  assert.deepEqual(parseProgress({ units: {}, lightning: {} }).missions, {});
  assert.deepEqual(parseProgress({ missions: { "9-u9": { stars: 3, plays: 1 }, "3-u1": { stars: 99, plays: -2 } } }).missions, { "3-u1": { stars: 0, plays: 0 } });
});
