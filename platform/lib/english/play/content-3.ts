import type { RawUnit } from "./engine";

/** Grado 3°: el cuerpo y los sentidos, comida-clima-ropa, adjetivos y verbos, presente continuo y números. Formato: ver engine.ts. */
export const grade3: RawUnit[] = [
  {
    title: "My body and my senses", topic: "El cuerpo y los cinco sentidos",
    words: ["eye|ojo|👁️", "ear|oreja|👂", "nose|nariz|👃", "mouth|boca|👄", "hand|mano|✋", "foot|pie|🦶", "leg|pierna|🦵", "arm|brazo|💪", "tongue|lengua|👅", "tooth|diente|🦷", "head|cabeza", "see|ver|👀", "hear|oír", "smell|oler", "taste|probar", "touch|tocar"],
    phrases: ["I see with my [eyes;ears;nose].|Veo con mis ojos.", "I hear with my [ears;eyes;feet].|Oigo con mis oídos.", "I smell with my [nose;mouth;hand].|Huelo con mi nariz.", "I have two [hands;hand;is].|Tengo dos manos.", "Brush your [teeth;tooth;is].|Cepíllate los dientes.", "I [touch;touches;touching] the table.|Toco la mesa."],
  },
  {
    title: "Food, weather and clothes", topic: "Frutas, clima y ropa",
    words: ["apple|manzana|🍎", "banana|banano|🍌", "orange|naranja|🍊", "grapes|uvas|🍇", "strawberry|fresa|🍓", "carrot|zanahoria|🥕", "sunny|soleado|☀️", "rainy|lluvioso|🌧️", "cloudy|nublado|☁️", "windy|ventoso|💨", "shirt|camiseta|👕", "pants|pantalón|👖", "dress|vestido|👗", "shoes|zapatos|👟", "hat|sombrero|👒"],
    phrases: ["It is [sunny;sun;am] today.|Hoy está soleado.", "I like [apples;am;is].|Me gustan las manzanas.", "She is wearing a [dress;dresses;are].|Ella lleva un vestido.", "It is [rainy;rain;am] and I need an umbrella.|Está lloviendo y necesito un paraguas.", "Monkeys love [bananas;am;is].|A los monos les encantan los bananos."],
  },
  {
    title: "Adjectives and verbs", topic: "Adjetivos, comparativos, superlativos y verbos",
    words: ["big|grande|🐘", "small|pequeño|🐭", "tall|alto|🦒", "short|bajo", "fast|rápido|🐆", "slow|lento|🐢", "hot|caliente|🔥", "cold|frío|🥶", "old|viejo", "new|nuevo", "run|correr|🏃", "walk|caminar|🚶", "play|jugar|⚽", "eat|comer|🍽️", "drink|beber|🥤", "sleep|dormir|😴"],
    phrases: ["The elephant is [bigger;big;biggest] than the mouse.|El elefante es más grande que el ratón.", "The giraffe is [taller;tall;tallest] than the dog.|La jirafa es más alta que el perro.", "The cheetah is the [fastest;faster;fast] animal.|El guepardo es el animal más rápido.", "I [play;plays;playing] soccer.|Juego fútbol.", "She [sleeps;sleep;sleeping] at night.|Ella duerme de noche.", "The turtle is [slower;slow;slowest] than the rabbit.|La tortuga es más lenta que el conejo."],
  },
  {
    title: "What are you doing?", topic: "Presente continuo, números grandes y ordinales",
    words: ["twenty|veinte", "thirty|treinta", "forty|cuarenta", "fifty|cincuenta", "ninety|noventa", "one hundred|cien|💯", "first|primero|🥇", "second|segundo|🥈", "third|tercero|🥉", "running|corriendo|🏃", "reading|leyendo|📖", "eating|comiendo|🍽️", "sleeping|durmiendo|😴", "singing|cantando|🎤"],
    phrases: ["I am [reading;read;reads] a book now.|Estoy leyendo un libro ahora.", "She is [eating;eat;eats] an apple.|Ella está comiendo una manzana.", "They are [running;run;runs] in the park.|Ellos están corriendo en el parque.", "Tom is [sleeping;sleep;sleeps].|Tom está durmiendo.", "We are [singing;sing;sings] a song.|Estamos cantando una canción."],
  },
];
