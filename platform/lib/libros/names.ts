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
