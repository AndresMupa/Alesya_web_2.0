import assert from "node:assert/strict";
import { test } from "node:test";
import { AUDIO_FILE, BOOK_SLUG, buildIntro, DEFAULT_FONDO, DEFAULT_TONO, imagePageNumber, NIVEL_AUDIO, PAGE_IMAGE, parseCatalog } from "../lib/libros/names.ts";

const good = { slug: "robotica-primero", area: "Primaria", titulo: "Robótica Educativa · Primero", sub: "Libro del estudiante · 2027", paginas: 144, ratio: 0.77273, tono: "#2f6fe0", fondo: "#141c2b" };

test("nombres de libro e imagen: solo formas conocidas", () => {
  for (const ok of ["robotica-primero", "robotica-once", "libro1"]) assert.ok(BOOK_SLUG.test(ok), ok);
  for (const bad of ["", "..", "../etc", "a/b", "A-b", "robotica_primero", "x".repeat(80), "a-b-c-d-e-f", "-a", "a-"]) assert.ok(!BOOK_SLUG.test(bad), bad);
  for (const ok of ["p001.webp", "t144.webp", "p1000.webp"]) assert.ok(PAGE_IMAGE.test(ok), ok);
  for (const bad of ["p1.webp", "p001.png", "../p001.webp", "p001.webp/", "P001.webp", "x001.webp", "p001.webp.exe", "p001%2e.webp"]) assert.ok(!PAGE_IMAGE.test(bad), bad);
});

test("la imagen debe caer dentro de las páginas del libro", () => {
  assert.equal(imagePageNumber("p001.webp", 144), 1);
  assert.equal(imagePageNumber("t144.webp", 144), 144);
  assert.equal(imagePageNumber("p145.webp", 144), null);
  assert.equal(imagePageNumber("p000.webp", 144), null);
  assert.equal(imagePageNumber("../p001.webp", 144), null);
});

test("el catálogo descarta lo que no tiene la forma esperada", () => {
  assert.deepEqual(parseCatalog([good]), [good]);
  assert.deepEqual(parseCatalog(null), []);
  assert.deepEqual(parseCatalog({}), []);
  assert.deepEqual(parseCatalog([{ ...good, slug: "../x" }, { ...good, paginas: 0 }, { ...good, paginas: 1.5 }, { ...good, ratio: 9 }, { ...good, titulo: "" }, "x", null]), []);
  assert.equal(parseCatalog([good, { ...good, titulo: "Otro" }]).length, 1, "slug repetido: solo el primero");
});

test("los colores del libro se validan y, si faltan o son raros, caen en los de la casa", () => {
  const [sinColor] = parseCatalog([{ ...good, tono: undefined, fondo: undefined }]);
  assert.equal(sinColor.tono, DEFAULT_TONO); assert.equal(sinColor.fondo, DEFAULT_FONDO);
  const [raro] = parseCatalog([{ ...good, tono: "red; background:url(x)", fondo: "#12" }]);
  assert.equal(raro.tono, DEFAULT_TONO); assert.equal(raro.fondo, DEFAULT_FONDO);
  assert.equal(parseCatalog([good])[0].tono, "#2f6fe0");
});

const sec = (id, texto = "Texto de la sección.") => ({ id, titulo: `Título ${id}`, texto });
const textos = { voz: "Sofía", niveles: { reg: { titulo: "Estrategia", secciones: [sec("a"), sec("b")] } }, libros: { "robotica-primero": { nivel: "reg", secciones: [sec("libro")] } } };
const marcas = { "nivel-reg": { duracion: 120.5, secciones: [{ id: "a", inicio: 0 }, { id: "b", inicio: 61.2 }] }, "robotica-primero": { duracion: 50, secciones: [{ id: "libro", inicio: 0 }] } };

test("la introducción une la estrategia del nivel con lo propio del libro y trae los segundos de cada sección", () => {
  const intro = buildIntro(textos, marcas, "robotica-primero");
  assert.deepEqual(intro.pistas.map((p) => p.audio), ["nivel-reg", "robotica-primero"]);
  assert.equal(intro.pistas[0].secciones[1].inicio, 61.2);
  assert.equal(intro.pistas[0].duracion, 120.5);
});

test("sin audio generado la introducción sigue sirviendo, solo como texto", () => {
  const intro = buildIntro(textos, null, "robotica-primero");
  assert.deepEqual(intro.pistas.map((p) => p.audio), [null, null]);
  assert.equal(buildIntro(textos, { "nivel-reg": { duracion: -3, secciones: [] } }, "robotica-primero").pistas[0].audio, null);
});

test("la introducción descarta libros desconocidos, niveles raros y textos fuera de forma", () => {
  assert.equal(buildIntro(textos, marcas, "robotica-once"), null);
  assert.equal(buildIntro(textos, marcas, "../etc"), null);
  assert.equal(buildIntro({ ...textos, libros: { "robotica-primero": { nivel: "x", secciones: [sec("l")] } } }, marcas, "robotica-primero"), null);
  assert.equal(buildIntro({ ...textos, libros: { "robotica-primero": { nivel: "reg", secciones: [sec("l", "")] } } }, marcas, "robotica-primero").pistas.length, 1);
  assert.equal(buildIntro("basura", marcas, "robotica-primero"), null);
});

test("solo se piden audios con nombre válido", () => {
  assert.equal(AUDIO_FILE.exec("robotica-primero.mp3")[1], "robotica-primero");
  assert.ok(NIVEL_AUDIO.test("nivel-pre") && NIVEL_AUDIO.test("nivel-reg") && !NIVEL_AUDIO.test("nivel-x"));
  for (const bad of ["../x.mp3", "a/b.mp3", "robotica-primero.wav", "robotica-primero.mp3.js", ".mp3", "A.mp3"]) assert.equal(AUDIO_FILE.exec(bad), null, bad);
});
