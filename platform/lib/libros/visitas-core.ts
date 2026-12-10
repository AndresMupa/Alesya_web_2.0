/**
 * Conteo de entradas a la biblioteca privada de Robótica. Sin dependencias del servidor para poder probarlo con `node --test`.
 * Cada evento es una línea JSON: segundo, libro, tipo, huella del navegador y, si lo hizo el equipo con sesión del panel, `x`.
 * No hay direcciones IP ni nombres: la huella sale de la cookie de acceso, así que cuenta navegadores, no personas.
 */
export const VISIT_EVENTS = ["abrir", "audio", "fin"] as const;
export type VisitEvent = (typeof VISIT_EVENTS)[number];
/** `t` = segundo Unix; `l` = libro; `e` = evento; `v` = huella del navegador; `x` = 1 si es del equipo (no cuenta en las cifras). */
export type Visit = { t: number; l: string; e: VisitEvent; v: string; x?: 1 };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,4}$/;
const FINGERPRINT = /^[A-Za-z0-9_-]{4,32}$/;
const isEvent = (value: unknown): value is VisitEvent => typeof value === "string" && (VISIT_EVENTS as readonly string[]).includes(value);

/** Día calendario en Colombia (UTC−5, sin horario de verano), como AAAA-MM-DD. */
export const dayKey = (ms: number) => new Date(ms - 5 * 3_600_000).toISOString().slice(0, 10);

/** Lee el archivo de eventos y descarta cualquier línea que no tenga la forma esperada (nunca lanza). */
export function parseVisits(text: string): Visit[] {
  const visits: Visit[] = [];
  for (const line of text.split("\n")) {
    if (!line.startsWith("{")) continue;
    try {
      const item = JSON.parse(line) as Record<string, unknown>;
      const { t, l, e, v, x } = item;
      if (typeof t !== "number" || !Number.isFinite(t) || t < 1_700_000_000 || t > 4_000_000_000) continue;
      if (typeof l !== "string" || !SLUG.test(l) || !isEvent(e) || typeof v !== "string" || !FINGERPRINT.test(v)) continue;
      visits.push(x === 1 ? { t, l, e, v, x: 1 } : { t, l, e, v });
    } catch { /* línea cortada al leer solo el final del archivo */ }
  }
  return visits;
}

export type Counts = { aperturas: number; navegadores: number; escuchas: number; completas: number };
export type Summary = {
  hoy: Counts; semana: Counts; mes: Counts;
  porLibro: Array<{ libro: string } & Counts>;
  porDia: Array<{ dia: string; aperturas: number; navegadores: number }>;
  equipo: number;
  ultima: number | null;
};

const empty = (): Counts => ({ aperturas: 0, navegadores: 0, escuchas: 0, completas: 0 });

function count(visits: Visit[]): Counts {
  const browsers = new Set<string>();
  const out = empty();
  for (const visit of visits) {
    if (visit.e === "abrir") { out.aperturas++; browsers.add(visit.v); }
    else if (visit.e === "audio") out.escuchas++;
    else out.completas++;
  }
  out.navegadores = browsers.size;
  return out;
}

/** Cifras de hoy, los últimos 7 y 30 días, por libro y por día (14 días). El equipo (sesión del panel) se cuenta aparte. */
export function summarize(all: Visit[], now: number): Summary {
  const nowSec = now / 1000;
  const team = all.filter((visit) => visit.x === 1);
  const visits = all.filter((visit) => visit.x !== 1);
  const within = (days: number) => visits.filter((visit) => visit.t >= nowSec - days * 86_400);
  const today = dayKey(now);
  const month = within(30);
  const books = new Map<string, Visit[]>();
  for (const visit of month) books.set(visit.l, [...(books.get(visit.l) ?? []), visit]);
  const porDia = Array.from({ length: 14 }, (_, i) => {
    const dia = dayKey(now - i * 86_400_000);
    const day = visits.filter((visit) => dayKey(visit.t * 1000) === dia);
    const { aperturas, navegadores } = count(day);
    return { dia, aperturas, navegadores };
  });
  return {
    hoy: count(visits.filter((visit) => dayKey(visit.t * 1000) === today)),
    semana: count(within(7)),
    mes: count(month),
    porLibro: [...books].map(([libro, list]) => ({ libro, ...count(list) })).sort((a, b) => b.aperturas - a.aperturas || a.libro.localeCompare(b.libro)),
    porDia,
    equipo: team.filter((visit) => visit.t >= nowSec - 30 * 86_400).length,
    ultima: visits.length ? Math.max(...visits.map((visit) => visit.t)) : null,
  };
}
