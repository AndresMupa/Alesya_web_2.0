import type { Mission, Place, Prop, Scene } from "./missions";

/**
 * Escenas y misiones. Cada misión está ligada a una unidad (`grado-unidad`, p. ej. "2-u1") y usa su vocabulario.
 * Coordenadas en % de la escena (16:10). Los lugares se dibujan como zonas punteadas sobre los adornos.
 * Solo datos: sin imports de la app, para que lo pueda leer `npm test`.
 */

const box = (x: number, y: number, w: number, h: number, fill: string, radius: number | string = 2): Prop => ({ x, y, w, h, fill, radius });
const emoji = (e: string, x: number, y: number, size: number, opacity?: number): Prop => ({ emoji: e, x, y, size, opacity });
const label = (text: string, x: number, y: number, size: number, color = "#101828"): Prop => ({ text, x, y, size, color, bold: true });
const spot = (id: string, say: string, es: string, x: number, y: number, w: number, h: number): Place => ({ id, say, es, x, y, w, h });

// ── 1° · cuarto de juguetes (colores, in / on) ──────────────────────────────
const toyroom: Scene = {
  id: "toyroom", aspect: 1.6, bg: "linear-gradient(#cfe9ff 0 66%, #d9a867 66% 100%)",
  props: [
    emoji("☀️", 85, 5, 7), emoji("🖼️", 44, 8, 10),
    box(6, 32, 34, 3.5, "#8a5a2b"), box(10, 35.5, 2, 5, "#6d4521"), box(34, 35.5, 2, 5, "#6d4521"),
    box(56, 52, 34, 5, "#8a5a2b", 3), box(58, 57, 3, 24, "#6d4521"), box(85, 57, 3, 24, "#6d4521"),
    box(14, 72, 22, 20, "#c58b4e", 3), box(12, 69, 26, 4.5, "#a8703a"),
  ],
  places: [
    spot("shelf", "on the shelf", "en la repisa", 7, 16, 32, 16),
    spot("table", "on the table", "sobre la mesa", 57, 38, 32, 14),
    spot("box", "in the box", "en la caja", 14, 71, 22, 20),
  ],
  items: [
    { id: "red-ball", say: "red ball", es: "la pelota roja", emoji: "🔴" },
    { id: "blue-ball", say: "blue ball", es: "la pelota azul", emoji: "🔵" },
    { id: "yellow-ball", say: "yellow ball", es: "la pelota amarilla", emoji: "🟡" },
    { id: "green-ball", say: "green ball", es: "la pelota verde", emoji: "🟢" },
    { id: "teddy", say: "teddy", es: "el osito", emoji: "🧸" },
  ],
};

// ── 1° · el escritorio (útiles escolares) ───────────────────────────────────
const desk: Scene = {
  id: "desk", aspect: 1.6, bg: "linear-gradient(#fff3c9 0 70%, #d9a867 70% 100%)",
  props: [
    box(10, 5, 52, 28, "#2f5d50", 4), label("ABC 123", 22, 12, 7, "#ffffff"),
    box(6, 50, 70, 6, "#a8703a", 3), box(9, 56, 3, 30, "#7d5126"), box(68, 56, 3, 30, "#7d5126"),
    emoji("🎒", 79, 60, 15),
  ],
  places: [
    spot("desk", "on the desk", "sobre el escritorio", 8, 36, 66, 14),
    spot("under", "under the desk", "debajo del escritorio", 16, 58, 48, 28),
    spot("backpack", "in the backpack", "en la mochila", 79, 58, 17, 30),
  ],
  items: [
    { id: "pencil", say: "pencil", es: "el lápiz", emoji: "✏️" },
    { id: "book", say: "book", es: "el libro", emoji: "📕" },
    { id: "ruler", say: "ruler", es: "la regla", emoji: "📏" },
    { id: "notebook", say: "notebook", es: "el cuaderno", emoji: "📓" },
    { id: "scissors", say: "scissors", es: "las tijeras", emoji: "✂️" },
  ],
};

// ── 2° · la sala (on, under, in, next to, in front of) ──────────────────────
const livingroom: Scene = {
  id: "livingroom", aspect: 1.6, bg: "linear-gradient(#f6ead2 0 68%, #c99a63 68% 100%)",
  props: [
    emoji("🪟", 44, 6, 11), emoji("🖼️", 9, 8, 8),
    box(3, 34, 26, 16, "#b5472f", 12), box(2, 48, 28, 20, "#d0573b", 10),
    box(36, 42, 1, 32, "#555555", 0), box(33, 32, 7, 11, "#ffd54a", 6), box(34, 73, 4, 2, "#555555"),
    box(50, 50, 26, 5, "#8a5a2b", 2), box(52, 55, 2.2, 22, "#6d4521", 0), box(72, 55, 2.2, 22, "#6d4521", 0),
    box(82, 56, 13, 4.5, "#8a5a2b", 2), box(92, 38, 3, 22, "#8a5a2b", 2), box(83, 60, 2, 17, "#6d4521", 0), box(91, 60, 2, 17, "#6d4521", 0),
    box(41, 78, 11, 16, "#c58b4e", 2),
  ],
  places: [
    spot("table", "on the table", "sobre la mesa", 51, 38, 24, 12),
    spot("under-table", "under the table", "debajo de la mesa", 54, 58, 18, 18),
    spot("sofa", "on the sofa", "sobre el sofá", 5, 40, 22, 20),
    spot("front-sofa", "in front of the sofa", "delante del sofá", 3, 72, 26, 16),
    spot("lamp", "next to the lamp", "al lado de la lámpara", 41, 48, 7, 26),
    spot("chair", "on the chair", "sobre la silla", 81, 44, 12, 12),
    spot("under-chair", "under the chair", "debajo de la silla", 82, 62, 12, 15),
    spot("box", "in the box", "en la caja", 41, 80, 10, 12),
  ],
  items: [
    { id: "cat", say: "cat", es: "el gato", emoji: "🐱" },
    { id: "ball", say: "ball", es: "la pelota", emoji: "⚽" },
    { id: "book", say: "book", es: "el libro", emoji: "📕" },
    { id: "bag", say: "bag", es: "la mochila", emoji: "🎒" },
    { id: "teddy", say: "teddy", es: "el osito", emoji: "🧸" },
    { id: "hat", say: "hat", es: "el sombrero", emoji: "🎩" },
  ],
};

// ── 2° · las partes de la casa ──────────────────────────────────────────────
const rooms: Scene = {
  id: "rooms", aspect: 1.6, bg: "#eef1f5",
  props: [
    box(3, 4, 30, 44, "#fff0c2", 8), box(35, 4, 30, 44, "#d8f1ff", 8), box(67, 4, 30, 44, "#e6dcff", 8),
    box(3, 52, 47, 44, "#ffe2d5", 8), box(53, 52, 44, 44, "#cdeec0", 8),
    emoji("🍽️", 5, 6, 8, 0.45), emoji("🚿", 37, 6, 8, 0.45), emoji("🛏️", 69, 6, 8, 0.45), emoji("🛋️", 5, 54, 8, 0.45), emoji("🌳", 55, 54, 8, 0.45),
  ],
  places: [
    spot("kitchen", "in the kitchen", "en la cocina", 3, 4, 30, 44),
    spot("bathroom", "in the bathroom", "en el baño", 35, 4, 30, 44),
    spot("bedroom", "in the bedroom", "en la habitación", 67, 4, 30, 44),
    spot("living", "in the living room", "en la sala", 3, 52, 47, 44),
    spot("garden", "in the garden", "en el jardín", 53, 52, 44, 44),
  ],
  items: [
    { id: "pan", say: "pan", es: "la sartén", emoji: "🍳" },
    { id: "toothbrush", say: "toothbrush", es: "el cepillo de dientes", emoji: "🪥" },
    { id: "teddy", say: "teddy", es: "el osito", emoji: "🧸" },
    { id: "tv", say: "TV", es: "el televisor", emoji: "📺" },
    { id: "flowers", say: "flowers", es: "las flores", emoji: "🌷" },
  ],
};

// ── 3° · el cuerpo (tocar las partes) ───────────────────────────────────────
const body: Scene = {
  id: "body", aspect: 1.6, bg: "linear-gradient(#e8f4ff, #fff6d6)",
  props: [
    box(35.5, 15, 5, 8, "#f2c49b", "50%"), box(59.5, 15, 5, 8, "#f2c49b", "50%"),
    box(41, 4, 18, 28.8, "#ffd9b3", "50%"), box(41, 3, 18, 10, "#5b3a1a", "50% 50% 20% 20%"),
    box(43.8, 14.5, 4.4, 7, "#ffffff", "50%"), box(51.8, 14.5, 4.4, 7, "#ffffff", "50%"), box(45.2, 17, 2, 3.2, "#1c2533", "50%"), box(53, 17, 2, 3.2, "#1c2533", "50%"),
    box(48.6, 20.5, 2.8, 4.5, "#e3a77c", "50%"), box(45.5, 26, 9, 3.2, "#d6453d", "20% 20% 50% 50%"),
    box(40, 34, 20, 30, "#4f8cff", 10), box(29, 37, 11, 5.5, "#4f8cff", 6), box(60, 37, 11, 5.5, "#4f8cff", 6),
    emoji("✋", 23, 35, 7), emoji("✋", 71, 35, 7),
    box(42, 64, 7, 24, "#2f4a8a", 4), box(51, 64, 7, 24, "#2f4a8a", 4),
    emoji("🦶", 40, 88, 6), emoji("🦶", 52, 88, 6),
  ],
  places: [
    spot("head", "head", "cabeza", 41, 1, 18, 8), spot("eyes", "eyes", "ojos", 43, 11, 14, 8), spot("nose", "nose", "nariz", 47, 18, 6, 7),
    spot("mouth", "mouth", "boca", 45.5, 25, 9, 6.5), spot("ear", "ear", "oreja", 35.5, 14, 7, 11), spot("ear2", "ear", "oreja", 57.5, 14, 7, 11),
    spot("hand", "hand", "mano", 22, 34, 9, 13), spot("hand2", "hand", "mano", 69, 34, 9, 13),
    spot("foot", "foot", "pie", 39, 87, 10, 11), spot("foot2", "foot", "pie", 51, 87, 10, 11),
  ],
  items: [
    { id: "hat", say: "hat", es: "el sombrero", emoji: "🎩" },
    { id: "glasses", say: "glasses", es: "las gafas", emoji: "👓" },
  ],
};

// ── 3° · la ropa (colores y prendas) ────────────────────────────────────────
const dress: Scene = {
  id: "dress", aspect: 1.6, bg: "linear-gradient(#fff6d6, #ffe2dc)",
  props: [
    box(41, 3, 18, 28.8, "#ffd9b3", "50%"), box(43.8, 14.5, 4.4, 7, "#ffffff", "50%"), box(51.8, 14.5, 4.4, 7, "#ffffff", "50%"), box(45.2, 17, 2, 3.2, "#1c2533", "50%"), box(53, 17, 2, 3.2, "#1c2533", "50%"), box(45.5, 25, 9, 3.2, "#d6453d", "20% 20% 50% 50%"),
    box(39, 34, 22, 30, "#ffd9b3", 10), box(29, 36, 10, 5, "#ffd9b3", 6), box(61, 36, 10, 5, "#ffd9b3", 6),
    box(41, 64, 8, 24, "#ffd9b3", 4), box(51, 64, 8, 24, "#ffd9b3", 4),
  ],
  places: [
    spot("head", "on the head", "en la cabeza", 39, 0, 22, 14), spot("body", "on the body", "en el cuerpo", 38, 34, 24, 30),
    spot("legs", "on the legs", "en las piernas", 40, 65, 20, 22), spot("feet", "on the feet", "en los pies", 38, 88, 24, 11),
  ],
  items: [
    { id: "red-shirt", say: "red shirt", es: "la camiseta roja", emoji: "👕", tint: "#e53935" },
    { id: "blue-shirt", say: "blue shirt", es: "la camiseta azul", emoji: "👕", tint: "#1e63d6" },
    { id: "green-pants", say: "green pants", es: "el pantalón verde", emoji: "👖", tint: "#2e9b4f" },
    { id: "yellow-pants", say: "yellow pants", es: "el pantalón amarillo", emoji: "👖", tint: "#ffd54a" },
    { id: "yellow-hat", say: "yellow hat", es: "el sombrero amarillo", emoji: "👒", tint: "#ffd54a" },
    { id: "red-hat", say: "red hat", es: "el sombrero rojo", emoji: "👒", tint: "#e53935" },
    { id: "black-shoes", say: "black shoes", es: "los zapatos negros", emoji: "👟", tint: "#333333" },
    { id: "white-shoes", say: "white shoes", es: "los zapatos blancos", emoji: "👟", tint: "#ffffff" },
  ],
};

// ── 4° · la ciudad ──────────────────────────────────────────────────────────
const city: Scene = {
  id: "city", aspect: 1.6, bg: "linear-gradient(#bfe6ff 0 45%, #e9eef0 45% 100%)",
  props: [
    box(0, 46, 100, 13, "#4a4f57", 0),
    ...[3, 19, 35, 51, 67, 83].map((x) => box(x, 52, 8, 1, "#ffffff", 0)),
    emoji("🏦", 4.5, 15, 13), emoji("🏥", 23.5, 15, 13), emoji("⛪", 42.5, 15, 13), emoji("📚", 61.5, 15, 13), emoji("🏬", 80.5, 15, 13),
    box(4, 64, 44, 32, "#a6dc7a", 12), emoji("🌳", 8, 68, 9), emoji("🌳", 36, 76, 9), emoji("🌷", 22, 84, 6),
    emoji("🍽️", 63, 70, 12),
  ],
  places: [
    spot("bank", "bank", "banco", 3, 12, 17, 30), spot("hospital", "hospital", "hospital", 22, 12, 17, 30), spot("church", "church", "iglesia", 41, 12, 17, 30),
    spot("library", "library", "biblioteca", 60, 12, 17, 30), spot("supermarket", "supermarket", "supermercado", 79, 12, 17, 30),
    spot("front-hospital", "in front of the hospital", "delante del hospital", 21, 46, 19, 13),
    spot("park", "in the park", "en el parque", 4, 64, 44, 32),
    spot("restaurant", "restaurant", "restaurante", 60, 62, 17, 34),
    spot("next-restaurant", "next to the restaurant", "al lado del restaurante", 79, 62, 17, 34),
  ],
  items: [
    { id: "ambulance", say: "ambulance", es: "la ambulancia", emoji: "🚑" },
    { id: "boy", say: "boy", es: "el niño", emoji: "🧒" },
    { id: "car", say: "car", es: "el carro", emoji: "🚗" },
  ],
};

// ── 4° · mi rutina (la hora) ────────────────────────────────────────────────
const slot = (id: string, say: string, es: string, x: number, y: number, clock: string, digits: string, part: string): { place: Place; props: Prop[] } => ({
  place: spot(id, say, es, x, y, 28, 42),
  props: [box(x, y, 28, 42, "#ffffff", 10), emoji(clock, x + 2, y + 3, 9), label(digits, x + 13, y + 5, 6), label(part, x + 13, y + 14, 3.4, "#697282")],
});
const routineSlots = [
  slot("t5", "at five o'clock", "a las cinco", 3, 5, "🕔", "5:00", "morning"), slot("t6", "at six o'clock", "a las seis", 36, 5, "🕕", "6:00", "morning"),
  slot("t7", "at seven o'clock", "a las siete", 69, 5, "🕖", "7:00", "morning"), slot("t3", "at three o'clock", "a las tres", 3, 53, "🕒", "3:00", "afternoon"),
  slot("t8", "at eight o'clock", "a las ocho", 36, 53, "🕗", "8:00", "night"), slot("t9", "at nine o'clock", "a las nueve", 69, 53, "🕘", "9:00", "night"),
];
const routine: Scene = {
  id: "routine", aspect: 1.6, bg: "linear-gradient(#fff6d6, #e6dcff)",
  props: routineSlots.flatMap((entry) => entry.props), places: routineSlots.map((entry) => entry.place),
  items: [
    { id: "wake", say: "wake up", es: "despertarse", emoji: "⏰" }, { id: "breakfast", say: "have breakfast", es: "desayunar", emoji: "🥞" },
    { id: "school", say: "go to school", es: "ir al colegio", emoji: "🚌" }, { id: "homework", say: "do homework", es: "hacer la tarea", emoji: "📝" },
    { id: "dinner", say: "have dinner", es: "cenar", emoji: "🍲" }, { id: "bed", say: "go to bed", es: "ir a dormir", emoji: "🛌" },
  ],
};

// ── 5° · la sala (behind, between, in front of) ─────────────────────────────
const livingroom2: Scene = {
  id: "livingroom2", aspect: 1.6, bg: "linear-gradient(#e9f1ff 0 66%, #c99a63 66% 100%)",
  props: [
    emoji("🪟", 44, 8, 12), emoji("🪴", 8, 40, 13),
    box(30, 34, 34, 15, "#3f7cc4", 12), box(29, 47, 36, 19, "#4f8cd8", 10),
    box(82, 44, 1, 30, "#555555", 0), box(79, 33, 7, 11, "#ffd54a", 6),
    box(24, 72, 52, 22, "#e8c36a", "50%"),
  ],
  places: [
    spot("behind-sofa", "behind the sofa", "detrás del sofá", 31, 20, 32, 13),
    spot("sofa", "on the sofa", "sobre el sofá", 32, 38, 28, 20),
    spot("front-sofa", "in front of the sofa", "delante del sofá", 30, 70, 34, 22),
    spot("plant-sofa", "between the plant and the sofa", "entre la planta y el sofá", 21, 48, 8, 22),
    spot("sofa-lamp", "between the sofa and the lamp", "entre el sofá y la lámpara", 66, 48, 11, 22),
  ],
  items: [
    { id: "cat", say: "cat", es: "el gato", emoji: "🐱" }, { id: "ball", say: "ball", es: "la pelota", emoji: "⚽" },
    { id: "dog", say: "dog", es: "el perro", emoji: "🐶" }, { id: "book", say: "book", es: "el libro", emoji: "📕" },
    { id: "teddy", say: "teddy", es: "el osito", emoji: "🧸" },
  ],
};

// ── 5° · el calendario (los meses) ──────────────────────────────────────────
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const monthRect = (index: number) => ({ x: 3 + (index % 4) * 24.5, y: 4 + Math.floor(index / 4) * 32 });
const calendar: Scene = {
  id: "calendar", aspect: 1.6, bg: "linear-gradient(#e6f7ff, #fff6d6)",
  props: MONTHS.flatMap((name, index) => { const { x, y } = monthRect(index); return [box(x, y, 22, 28, "#ffffff", 8), label(name, x + 2.5, y + 2.5, 3.6)]; }),
  places: MONTHS.map((name, index) => { const { x, y } = monthRect(index); return spot(name.slice(0, 3).toLowerCase(), `in ${name}`, `en ${MESES[index]}`, x, y, 22, 28); }),
  items: [
    { id: "backpack", say: "backpack", es: "la mochila", emoji: "🎒" }, { id: "cake", say: "birthday cake", es: "la torta de cumpleaños", emoji: "🎂" },
    { id: "pumpkin", say: "pumpkin", es: "la calabaza", emoji: "🎃" }, { id: "tree", say: "Christmas tree", es: "el árbol de Navidad", emoji: "🎄" },
  ],
};

export const SCENES: Record<string, Scene> = { toyroom, desk, livingroom, rooms, body, dress, city, routine, livingroom2, calendar };

/** Misiones por unidad: clave `grado-unidad`. */
export const MISSIONS: Record<string, Mission> = {
  "1-u2": {
    title: "El cuarto de juguetes", story: "Hay juguetes regados por todas partes. Escucha cada orden en inglés y guárdalos donde corresponde.", sticker: "🧸", scene: "toyroom",
    instructions: [
      { item: "red-ball", place: "box" }, { item: "blue-ball", place: "shelf" }, { item: "yellow-ball", place: "table" }, { item: "green-ball", place: "box" }, { item: "teddy", place: "table" },
    ],
  },
  "1-u4": {
    title: "El escritorio del salón", story: "Es hora de ordenar los útiles de la clase. Escucha, mira y mueve cada objeto.", sticker: "✏️", scene: "desk",
    instructions: [
      { item: "pencil", place: "backpack" }, { item: "book", place: "desk" }, { item: "ruler", place: "under" }, { item: "notebook", place: "backpack" }, { item: "scissors", place: "desk" },
    ],
  },
  "2-u1": {
    title: "La sala desordenada", story: "Tu amigo el gato hizo un desorden en la sala. Escucha dónde va cada cosa: sobre, debajo, al lado, delante…", sticker: "🛋️", scene: "livingroom",
    instructions: [
      { item: "cat", place: "sofa" }, { item: "ball", place: "under-table" }, { item: "book", place: "table" }, { item: "bag", place: "lamp" }, { item: "teddy", place: "front-sofa" }, { item: "hat", place: "box" },
    ],
  },
  "2-u2": {
    title: "Cada cosa en su cuarto", story: "La familia se está mudando. Lleva cada objeto al cuarto donde va.", sticker: "🏠", scene: "rooms",
    instructions: [
      { item: "pan", place: "kitchen" }, { item: "toothbrush", place: "bathroom" }, { item: "teddy", place: "bedroom" }, { item: "tv", place: "living" }, { item: "flowers", place: "garden" },
    ],
  },
  "3-u1": {
    title: "Simón dice", story: "Juega a «Simon says». Toca la parte del cuerpo que oigas y ponle lo que te pidan.", sticker: "🙌", scene: "body",
    instructions: [
      { place: "nose", say: "Touch your nose.", es: "Toca tu nariz." },
      { place: ["ear", "ear2"], say: "Touch your ear.", es: "Toca tu oreja." },
      { item: "hat", place: "head", say: "Put the hat on your head.", es: "Pon el sombrero en tu cabeza." },
      { place: "mouth", say: "Touch your mouth.", es: "Toca tu boca." },
      { item: "glasses", place: "eyes", say: "Put the glasses on your eyes.", es: "Pon las gafas en tus ojos." },
      { place: ["hand", "hand2"], say: "Touch your hands.", es: "Toca tus manos." },
      { place: ["foot", "foot2"], say: "Touch your foot.", es: "Toca tu pie." },
    ],
  },
  "3-u2": {
    title: "¡A vestirse!", story: "Ayuda a vestir al muñeco. Escucha bien el color: hay prendas parecidas.", sticker: "👕", scene: "dress",
    instructions: [
      { item: "red-shirt", place: "body", say: "Put on the red shirt.", es: "Ponle la camiseta roja." },
      { item: "green-pants", place: "legs", say: "Put on the green pants.", es: "Ponle el pantalón verde." },
      { item: "yellow-hat", place: "head", say: "Put on the yellow hat.", es: "Ponle el sombrero amarillo." },
      { item: "black-shoes", place: "feet", say: "Put on the black shoes.", es: "Ponle los zapatos negros." },
    ],
  },
  "4-u1": {
    title: "Mi ciudad", story: "Recorre la ciudad: toca los lugares que oigas y lleva a cada uno donde va.", sticker: "🏙️", scene: "city",
    instructions: [
      { place: "bank", say: "Touch the bank.", es: "Toca el banco." },
      { item: "ambulance", place: "front-hospital" },
      { place: "church", say: "Touch the church.", es: "Toca la iglesia." },
      { item: "boy", place: "park" },
      { place: "library", say: "Touch the library.", es: "Toca la biblioteca." },
      { item: "car", place: "next-restaurant" },
      { place: "supermarket", say: "Touch the supermarket.", es: "Toca el supermercado." },
    ],
  },
  "4-u4": {
    title: "Mi día, hora por hora", story: "Escucha a qué hora hace cada cosa y pon la tarjeta en su reloj.", sticker: "⏰", scene: "routine",
    instructions: [
      { item: "wake", place: "t5", say: "I wake up at five o'clock.", es: "Me despierto a las cinco." },
      { item: "breakfast", place: "t6", say: "I have breakfast at six o'clock.", es: "Desayuno a las seis." },
      { item: "school", place: "t7", say: "I go to school at seven o'clock.", es: "Voy al colegio a las siete." },
      { item: "homework", place: "t3", say: "I do my homework at three o'clock.", es: "Hago mi tarea a las tres." },
      { item: "dinner", place: "t8", say: "I have dinner at eight o'clock.", es: "Ceno a las ocho." },
      { item: "bed", place: "t9", say: "I go to bed at nine o'clock.", es: "Me acuesto a las nueve." },
    ],
  },
  "5-u1": {
    title: "¿Dónde está?", story: "Escucha con atención: detrás, delante, entre… Cada mascota y cada objeto tiene su lugar.", sticker: "🪴", scene: "livingroom2",
    instructions: [
      { item: "cat", place: "behind-sofa" }, { item: "ball", place: "front-sofa" }, { item: "dog", place: "plant-sofa" }, { item: "book", place: "sofa-lamp" }, { item: "teddy", place: "sofa" },
    ],
  },
  "5-u3": {
    title: "El año en un calendario", story: "Escucha en qué mes pasa cada fiesta y pon el objeto en su mes.", sticker: "📅", scene: "calendar",
    instructions: [
      { item: "backpack", place: "jan", say: "School starts in January.", es: "La escuela empieza en enero." },
      { item: "cake", place: "jun", say: "My birthday is in June.", es: "Mi cumpleaños es en junio." },
      { item: "pumpkin", place: "oct", say: "Halloween is in October.", es: "Halloween es en octubre." },
      { item: "tree", place: "dec", say: "Christmas is in December.", es: "La Navidad es en diciembre." },
    ],
  },
};
