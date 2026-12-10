/**
 * Nombres y forma de los datos de la biblioteca privada de Robótica. Sin dependencias del servidor para poder
 * probarlo con `node --test`; lo que llega de la URL o del disco se valida aquí antes de tocar el sistema de archivos.
 */
export const BOOK_SLUG = /^(?=.{3,48}$)[a-z0-9]+(?:-[a-z0-9]+){0,4}$/;
export const PAGE_IMAGE = /^[pt]\d{3,4}\.webp$/;

/** `tono` = color de acento del libro (el de su portada); `fondo` = fondo oscuro del visor, del mismo tono. */
export type Libro = { slug: string; area: string; titulo: string; sub: string; paginas: number; ratio: number; tono: string; fondo: string };

const HEX = /^#[0-9a-f]{6}$/i;
export const DEFAULT_TONO = "#e8590c";
export const DEFAULT_FONDO = "#161829";

const text = (value: unknown, max: number): value is string => typeof value === "string" && value.length > 0 && value.length <= max;

/** Lee `libros.json` y descarta lo que no tenga la forma esperada (nunca lanza). */
export function parseCatalog(raw: unknown): Libro[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const books: Libro[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { slug, area, titulo, sub, paginas, ratio, tono, fondo } = item as Record<string, unknown>;
    if (typeof slug !== "string" || !BOOK_SLUG.test(slug) || seen.has(slug)) continue;
    if (!text(area, 40) || !text(titulo, 120) || !text(sub, 160)) continue;
    if (typeof paginas !== "number" || !Number.isInteger(paginas) || paginas < 1 || paginas > 2000) continue;
    if (typeof ratio !== "number" || !(ratio > 0.3 && ratio < 3)) continue;
    seen.add(slug);
    books.push({ slug, area, titulo, sub, paginas, ratio, tono: typeof tono === "string" && HEX.test(tono) ? tono : DEFAULT_TONO, fondo: typeof fondo === "string" && HEX.test(fondo) ? fondo : DEFAULT_FONDO });
  }
  return books;
}

/** Número de página (1…total) de un nombre `p012.webp` / `t012.webp`, o null si no corresponde al libro. */
export function imagePageNumber(file: string, total: number): number | null {
  if (!PAGE_IMAGE.test(file)) return null;
  const page = Number(file.slice(1, -5));
  return page >= 1 && page <= total ? page : null;
}

/* ── Introducción narrada: texto de cada sección y, si ya se generó, el audio de Sofía ─────────────────────────── */
export type IntroSeccion = { id: string; titulo: string; texto: string; inicio: number };
/** `audio` es el nombre del mp3 (sin extensión) o null si todavía no se grabó: entonces solo se lee. */
export type IntroPista = { audio: string | null; titulo: string; duracion: number; secciones: IntroSeccion[] };
export type Intro = { voz: string; pistas: IntroPista[] };

export const NIVEL_AUDIO = /^nivel-(?:pre|reg)$/;
export const AUDIO_FILE = /^([a-z0-9]+(?:-[a-z0-9]+){0,4})\.mp3$/;

const record = (value: unknown): Record<string, unknown> | null => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null);

function sections(raw: unknown, marks: Record<string, unknown> | null): IntroSeccion[] | null {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 12) return null;
  const starts = new Map<string, number>();
  if (marks && Array.isArray(marks.secciones)) {
    for (const mark of marks.secciones) {
      const item = record(mark);
      if (item && typeof item.id === "string" && typeof item.inicio === "number" && item.inicio >= 0 && item.inicio < 3600) starts.set(item.id, item.inicio);
    }
  }
  const out: IntroSeccion[] = [];
  for (const entry of raw) {
    const item = record(entry);
    if (!item || !text(item.id, 40) || !text(item.titulo, 120) || !text(item.texto, 4000)) return null;
    out.push({ id: item.id, titulo: item.titulo, texto: item.texto, inicio: starts.get(item.id) ?? 0 });
  }
  return out;
}

/**
 * Arma la introducción de un libro: primero la estrategia de su nivel (Preescolar o Primaria y Bachillerato), luego lo propio
 * del libro. `raw` es introducciones.json y `marks` es audio/marcas.json (duración y segundo de inicio de cada sección).
 * Si una pista no tiene audio todavía, se muestra solo el texto. Devuelve null si no hay nada que mostrar.
 */
export function buildIntro(raw: unknown, marks: unknown, slug: string): Intro | null {
  const data = record(raw);
  if (!data || !BOOK_SLUG.test(slug)) return null;
  const levels = record(data.niveles), books = record(data.libros), allMarks = record(marks);
  const book = record(books?.[slug]);
  if (!levels || !book || (book.nivel !== "pre" && book.nivel !== "reg")) return null;
  const level = record(levels[book.nivel]);
  if (!level || !text(level.titulo, 120)) return null;
  const pistas: IntroPista[] = [];
  for (const [audio, titulo, rawSections] of [[`nivel-${book.nivel}`, level.titulo, level.secciones], [slug, "Este libro", book.secciones]] as const) {
    const mark = record(allMarks?.[audio]);
    const list = sections(rawSections, mark);
    if (!list) continue;
    const duracion = typeof mark?.duracion === "number" && mark.duracion > 0 && mark.duracion < 3600 ? mark.duracion : 0;
    pistas.push({ audio: duracion ? audio : null, titulo, duracion, secciones: list });
  }
  return pistas.length ? { voz: text(data.voz, 40) ? data.voz : "Sofía", pistas } : null;
}
