/**
 * Progreso de los juegos: estrellas por reto de unidad y mejor marca del reto relámpago.
 * Vive solo en el navegador de cada niño (sin cuentas ni servidor). Módulo puro: lo corren el navegador y `npm test`.
 */

export type UnitProgress = { stars: number; best: number; plays: number };
export type Progress = { v: 1; units: Record<string, UnitProgress>; lightning: Record<string, number> };

export const PROGRESS_KEY = "alesya-ingles-progreso-v1";
export const PROGRESS_EVENT = "alesya-ingles-progreso";
export const emptyProgress = (): Progress => ({ v: 1, units: {}, lightning: {} });

/** Clave de una unidad: `3-u2` = grado 3, unidad 2. */
export const unitKey = (grade: number, unitId: string) => `${grade}-${unitId}`;

const KEY_FORMAT = /^[1-5]-u[1-4]$/;
const whole = (value: unknown, max: number) => (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max ? value : 0);

/** Lee lo guardado sin confiar en él: descarta claves raras y números fuera de rango. */
export function parseProgress(raw: unknown): Progress {
  let data: unknown = raw;
  if (typeof raw === "string") { try { data = JSON.parse(raw); } catch { return emptyProgress(); } }
  if (!data || typeof data !== "object") return emptyProgress();
  const source = data as { units?: unknown; lightning?: unknown };
  const out = emptyProgress();
  if (source.units && typeof source.units === "object") {
    for (const [key, value] of Object.entries(source.units as Record<string, unknown>)) {
      if (!KEY_FORMAT.test(key) || !value || typeof value !== "object") continue;
      const item = value as Record<string, unknown>;
      out.units[key] = { stars: whole(item.stars, 3), best: whole(item.best, 10), plays: whole(item.plays, 100000) };
    }
  }
  if (source.lightning && typeof source.lightning === "object") {
    for (const [key, value] of Object.entries(source.lightning as Record<string, unknown>)) if (KEY_FORMAT.test(key)) out.lightning[key] = whole(value, 500);
  }
  return out;
}

/** Guarda un reto de unidad: conserva las mejores estrellas y el mejor puntaje. */
export function recordChallenge(progress: Progress, key: string, stars: number, correct: number): Progress {
  const before = progress.units[key] ?? { stars: 0, best: 0, plays: 0 };
  return { ...progress, units: { ...progress.units, [key]: { stars: Math.max(before.stars, stars), best: Math.max(before.best, correct), plays: before.plays + 1 } } };
}

export function recordLightning(progress: Progress, key: string, score: number): Progress {
  return { ...progress, lightning: { ...progress.lightning, [key]: Math.max(progress.lightning[key] ?? 0, score) } };
}

export const starsOf = (progress: Progress, key: string) => progress.units[key]?.stars ?? 0;
export const totalStars = (progress: Progress, grade: number) => Object.entries(progress.units).reduce((sum, [key, value]) => sum + (key.startsWith(`${grade}-`) ? value.stars : 0), 0);

/** Insignia de la unidad: se gana con las tres estrellas. */
export const hasBadge = (progress: Progress, key: string) => starsOf(progress, key) >= 3;
