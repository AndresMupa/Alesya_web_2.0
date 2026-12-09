import assert from "node:assert/strict";
import { test } from "node:test";
import { BOOK_SLUG, DEFAULT_FONDO, DEFAULT_TONO, imagePageNumber, PAGE_IMAGE, parseCatalog } from "../lib/libros/names.ts";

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
