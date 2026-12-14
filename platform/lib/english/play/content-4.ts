import type { RawUnit } from "./engine";

/** Grado 4°: salón y ciudad, deportes y comida, presente simple y nacionalidades, rutina diaria y la hora. Formato: ver engine.ts. */
export const grade4: RawUnit[] = [
  {
    title: "My classroom and my city", topic: "El salón de clase y los lugares de la ciudad",
    words: ["classroom|salón de clase", "board|tablero", "desk|pupitre", "window|ventana|🪟", "door|puerta|🚪", "map|mapa|🗺️", "clock|reloj|🕐", "bank|banco|🏦", "hospital|hospital|🏥", "library|biblioteca|📚", "supermarket|supermercado|🛒", "park|parque|🌳", "restaurant|restaurante|🍽️", "church|iglesia|⛪"],
    phrases: ["There [is;are;am] a map on the wall.|Hay un mapa en la pared.", "There [are;is;am] twenty desks.|Hay veinte pupitres.", "How many students [are;is;am] there?|¿Cuántos estudiantes hay?", "The bank is [next;in;is] to the park.|El banco está al lado del parque.", "I am [nine;is;am] years old.|Tengo nueve años."],
  },
  {
    title: "Going places, sports and food", topic: "Ir a lugares, deportes, comida y frecuencia",
    words: ["soccer|fútbol|⚽", "basketball|baloncesto|🏀", "swimming|natación|🏊", "tennis|tenis|🎾", "volleyball|voleibol|🏐", "pizza|pizza|🍕", "chicken|pollo|🍗", "rice|arroz|🍚", "juice|jugo|🧃", "salad|ensalada|🥗", "always|siempre", "sometimes|a veces", "never|nunca", "waiter|mesero"],
    phrases: ["I [like;likes;am] soccer.|Me gusta el fútbol.", "She [likes;like;am] pizza.|A ella le gusta la pizza.", "I am [going;go;goes] to the park.|Voy al parque.", "Where are you [going;go;goes]?|¿A dónde vas?", "Do you [like;likes;are] chicken?|¿Te gusta el pollo?", "I [always;never;am] drink juice.|Siempre tomo jugo."],
  },
  {
    title: "Simple present and nationalities", topic: "Presente simple, países y nacionalidades",
    words: ["Colombia|Colombia", "Colombian|colombiano", "Brazil|Brasil", "Brazilian|brasileño", "Mexico|México", "Mexican|mexicano", "Spain|España", "Spanish|español", "France|Francia", "French|francés", "work|trabajar|💼", "study|estudiar|📚", "live|vivir|🏠", "speak|hablar|🗣️", "play|jugar|⚽"],
    phrases: ["I [am;is;are] Colombian.|Soy colombiano.", "She [lives;live;living] in Brazil.|Ella vive en Brasil.", "He [speaks;speak;speaking] Spanish.|Él habla español.", "They [study;studies;studying] English.|Ellos estudian inglés.", "Does she [work;works;working] here?|¿Ella trabaja aquí?", "I do [not;no;am] like fish.|No me gusta el pescado."],
  },
  {
    title: "My daily routine", topic: "La rutina diaria y la hora",
    words: ["wake up|despertarse|⏰", "brush my teeth|cepillarme los dientes|🪥", "take a shower|bañarme|🚿", "have breakfast|desayunar|🥞", "go to school|ir al colegio|🚌", "do homework|hacer la tarea|📝", "have dinner|cenar|🍲", "go to bed|ir a dormir|🛌", "o'clock|en punto|🕒", "half past|y media", "quarter past|y cuarto", "morning|mañana|🌅", "night|noche|🌙", "breakfast|desayuno", "dinner|cena", "homework|tarea", "shower|ducha"],
    phrases: ["I wake [up;down;is] at six o'clock.|Me despierto a las seis en punto.", "It is seven [o'clock;clock;hour].|Son las siete en punto.", "She [brushes;brush;brushing] her teeth.|Ella se cepilla los dientes.", "What time is it?|¿Qué hora es?", "We [eat;eats;eating] dinner at seven.|Cenamos a las siete.", "They are [doing;do;does] homework.|Ellos están haciendo la tarea."],
  },
];
