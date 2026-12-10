import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { dataDirectory } from "@/lib/storage";
import { buildIntro, parseCatalog, type Intro, type Libro } from "@/lib/libros/names";

// Las rutas llevan `/* turbopackIgnore: true */` (igual que en lib/english/files.ts) para que el rastreo de archivos de
// Next no meta el proyecto entero en el paquete standalone.

/**
 * Páginas de los libros de Robótica para hojear en pantalla: imágenes WebP de baja resolución con marca de agua, en la
 * carpeta privada de datos (no en /public ni en el repositorio). Solo se entregan por /libros-robotica/imagen/…, que exige acceso.
 * Estructura: `libros-robotica/libros.json` y `libros-robotica/<slug>/p001.webp` (página) y `t001.webp` (miniatura).
 */
export const librosDirectory = () => path.join(/* turbopackIgnore: true */ dataDirectory(), "libros-robotica");
export const libroImagePath = (slug: string, file: string) => path.join(/* turbopackIgnore: true */ librosDirectory(), slug, file);

export async function listLibros(): Promise<Libro[]> {
  try {
    return parseCatalog(JSON.parse(await readFile(/* turbopackIgnore: true */ path.join(librosDirectory(), "libros.json"), "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("libros_catalogo_failed", error);
    return [];
  }
}

export const findLibro = async (slug: string) => (await listLibros()).find((book) => book.slug === slug) ?? null;

export const libroAudioPath = (id: string) => path.join(/* turbopackIgnore: true */ librosDirectory(), "audio", `${id}.mp3`);

/**
 * Introducción narrada del libro: `libros-robotica/introducciones.json` (textos) y `libros-robotica/audio/marcas.json` + `audio/<id>.mp3`
 * (la voz de Sofía). Si faltan, el visor funciona igual, sin introducción.
 */
export async function loadIntro(slug: string): Promise<Intro | null> {
  const read = async (...parts: string[]) => {
    try { return JSON.parse(await readFile(/* turbopackIgnore: true */ path.join(librosDirectory(), ...parts), "utf8")) as unknown; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("libros_intro_failed", error); return null; }
  };
  const [texts, marks] = await Promise.all([read("introducciones.json"), read("audio", "marcas.json")]);
  return buildIntro(texts, marks, slug);
}
