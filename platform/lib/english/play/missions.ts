/**
 * Misiones en escena: el niño escucha una orden en inglés («Put the cat under the table») y la cumple moviendo
 * objetos en una escena (o tocando un lugar). Este módulo es puro: tipos, texto de las órdenes y el juez de cada
 * intento. Los datos de las escenas viven en scenes.ts y la pantalla en components/english/play/mission-player.tsx.
 */

/** Medidas en % del ancho (x, w) y del alto (y, h) de la escena. */
export type Rect = { x: number; y: number; w: number; h: number };

/** Adorno de la escena: caja de color, emoji o texto. `size` está en % del ancho de la escena. */
export type Prop = {
  x: number; y: number; w?: number; h?: number; fill?: string; radius?: number | string;
  emoji?: string; text?: string; size?: number; color?: string; opacity?: number; bold?: boolean;
};

/** Lugar donde se puede soltar un objeto o tocar. `say`/`es` dicen dónde queda: «in the box» / «en la caja». */
export type Place = Rect & { id: string; say: string; es: string };

/** Objeto que se arrastra. `say`/`es` lo nombran: «red ball» / «la pelota roja». `tint` pinta un fondo de color. */
export type Item = { id: string; say: string; es: string; emoji: string; tint?: string; size?: number };

export type Scene = { id: string; aspect: number; bg: string; props: Prop[]; places: Place[]; items: Item[] };

/**
 * Una orden. Con `item`, hay que llevarlo a `place`; sin `item`, hay que tocar `place`.
 * `place` puede ser una lista cuando varios lugares valen lo mismo (las dos manos, los dos pies).
 * `say` y `es` son obligatorios al tocar; al mover un objeto se arman solos («Put the {item} {place}.»).
 */
export type Instruction = { item?: string; place: string | string[]; say?: string; es?: string };

export type Mission = { title: string; story: string; sticker: string; scene: string; instructions: Instruction[] };

/** Lo que recibe el navegador: la misión con su escena ya incluida. */
export type MissionView = { title: string; story: string; sticker: string; scene: Scene; instructions: Instruction[] };

// ── Texto de las órdenes ─────────────────────────────────────────────────────

const find = <T extends { id: string }>(list: readonly T[], id: string) => list.find((entry) => entry.id === id);
export const acceptedPlaces = (instruction: Instruction) => (Array.isArray(instruction.place) ? instruction.place : [instruction.place]);

export function instructionSay(scene: Scene, instruction: Instruction): string {
  if (instruction.say) return instruction.say;
  const item = instruction.item ? find(scene.items, instruction.item) : undefined;
  const place = find(scene.places, acceptedPlaces(instruction)[0]);
  return item && place ? `Put the ${item.say} ${place.say}.` : "";
}

export function instructionEs(scene: Scene, instruction: Instruction): string {
  if (instruction.es) return instruction.es;
  const item = instruction.item ? find(scene.items, instruction.item) : undefined;
  const place = find(scene.places, acceptedPlaces(instruction)[0]);
  return item && place ? `Pon ${item.es} ${place.es}.` : "";
}

// ── Juez ─────────────────────────────────────────────────────────────────────

/**
 * Resultado de un intento.
 * - `ok`: cumplió la orden.
 * - `place`: soltó o tocó otro lugar. `item`: el lugar era el correcto pero el objeto no.
 * - `mode`: movió un objeto en una orden que se cumple tocando.
 * - `choose`: tocó un lugar sin haber elegido objeto. `void`: soltó el objeto fuera de cualquier lugar.
 */
export type Verdict =
  | { ok: true }
  | { ok: false; reason: "place"; place: string }
  | { ok: false; reason: "item"; item: string }
  | { ok: false; reason: "mode" | "choose" | "void" };

export function judge(instruction: Instruction, itemId: string | null, placeId: string | null): Verdict {
  const accepted = acceptedPlaces(instruction);
  if (!instruction.item) {
    if (itemId) return { ok: false, reason: "mode" };
    if (!placeId) return { ok: false, reason: "void" };
    return accepted.includes(placeId) ? { ok: true } : { ok: false, reason: "place", place: placeId };
  }
  if (!itemId) return { ok: false, reason: "choose" };
  if (!placeId) return { ok: false, reason: "void" };
  if (!accepted.includes(placeId)) return { ok: false, reason: "place", place: placeId };
  return itemId === instruction.item ? { ok: true } : { ok: false, reason: "item", item: itemId };
}

/** Qué se le dice al niño cuando se equivoca. Nombra en inglés (y español) lo que tocó, para que aprenda por el error. */
export function feedbackFor(scene: Scene, verdict: Verdict): string {
  if (verdict.ok) return "";
  switch (verdict.reason) {
    case "place": { const place = find(scene.places, verdict.place); return place ? `Eso es «${place.say}» (${place.es}). Escucha otra vez.` : "Ese no es el lugar. Escucha otra vez."; }
    case "item": { const item = find(scene.items, verdict.item); return item ? `Ese es «${item.say}» (${item.es}). Escucha otra vez.` : "Ese no es el objeto. Escucha otra vez."; }
    case "mode": return "Esta orden se cumple tocando un lugar, no moviendo objetos.";
    case "choose": return "Primero toca un objeto y luego el lugar, o arrástralo.";
    case "void": return "Suelta el objeto sobre uno de los lugares de la escena.";
  }
}

/** Estrellas de la misión: contarla completa vale al menos 1; con todas bien a la primera, 3. */
export function missionStars(firstTry: number, total: number) {
  if (!total) return 0;
  const ratio = firstTry / total;
  return ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : 1;
}

/** Posición (centro, en %) de cada objeto puesto en un lugar: si hay varios en el mismo lugar se reparten en fila. */
export function placedSpots(scene: Scene, placed: Record<string, string>): Record<string, { x: number; y: number }> {
  const byPlace = new Map<string, string[]>();
  for (const [itemId, placeId] of Object.entries(placed)) byPlace.set(placeId, [...(byPlace.get(placeId) ?? []), itemId]);
  const out: Record<string, { x: number; y: number }> = {};
  for (const [placeId, ids] of byPlace) {
    const place = find(scene.places, placeId);
    if (!place) continue;
    const step = Math.min(8, place.w / Math.max(ids.length, 1));
    ids.forEach((itemId, index) => { out[itemId] = { x: place.x + place.w / 2 + (index - (ids.length - 1) / 2) * step, y: place.y + place.h / 2 }; });
  }
  return out;
}
