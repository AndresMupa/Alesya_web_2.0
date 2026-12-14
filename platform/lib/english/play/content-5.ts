import type { RawUnit } from "./engine";

/** Grado 5°: la casa y los números grandes, adjetivos y adverbios, was/were y meses, do/does-have/has y pasado simple. Formato: ver engine.ts. */
export const grade5: RawUnit[] = [
  {
    title: "My house and big numbers", topic: "Partes de la casa, preposiciones y centenas",
    words: ["living room|sala|🛋️", "dining room|comedor|🍽️", "kitchen|cocina|🍳", "bathroom|baño|🛁", "bedroom|habitación|🛏️", "garage|garaje|🚗", "garden|jardín|🌳", "sofa|sofá", "curtain|cortina", "carpet|alfombra", "one hundred|cien|💯", "two hundred|doscientos", "five hundred|quinientos", "between|entre", "behind|detrás de", "in front of|delante de"],
    phrases: ["The sofa is in the [living room;kitchen;garage].|El sofá está en la sala.", "The car is in the [garage;is;are].|El carro está en el garaje.", "The cat is [behind;is;an] the sofa.|El gato está detrás del sofá.", "This house is for [sale;sell;sold].|Esta casa está en venta.", "There [are;is;am] two bathrooms.|Hay dos baños.", "We eat in the [dining room;bedroom;garage].|Comemos en el comedor."],
  },
  {
    title: "Describing things", topic: "Adjetivos, adverbios, comparativos y medios de transporte",
    words: ["beautiful|hermoso|🌸", "easy|fácil", "difficult|difícil", "quick|rápido|⚡", "quickly|rápidamente", "slowly|despacio|🐌", "carefully|con cuidado", "bus|bus|🚌", "train|tren|🚆", "plane|avión|✈️", "bike|bicicleta|🚲", "boat|barco|⛵", "cheap|barato", "expensive|caro|💎"],
    phrases: ["The train is [faster;fast;fastest] than the bus.|El tren es más rápido que el bus.", "The plane is the [fastest;faster;fast] transport.|El avión es el transporte más rápido.", "She walks [slowly;slow;slower].|Ella camina despacio.", "My bike is [cheaper;cheap;cheapest] than a car.|Mi bicicleta es más barata que un carro.", "She sings [beautifully;beautiful;beauty].|Ella canta hermosamente.", "He drives [carefully;careful;care].|Él maneja con cuidado."],
  },
  {
    title: "Past, days and months", topic: "Was / were, meses del año y verbos con -ing",
    words: ["January|enero", "March|marzo", "June|junio", "October|octubre", "December|diciembre", "yesterday|ayer", "was|era / estaba", "were|eran / estaban", "walking|caminando|🚶", "swimming|nadando|🏊", "dancing|bailando|💃", "singing|cantando|🎤", "cooking|cocinando|🧑‍🍳", "studying|estudiando|📚", "birthday|cumpleaños|🎂", "Christmas|Navidad|🎄"],
    phrases: ["I [was;were;is] at home yesterday.|Ayer estaba en casa.", "They [were;was;am] happy.|Ellos estaban felices.", "My birthday is in [June;Monday;is].|Mi cumpleaños es en junio.", "She is [dancing;dance;dances] now.|Ella está bailando ahora.", "Christmas is in [December;Sunday;am].|La Navidad es en diciembre.", "We [were;was;is] at the park last week.|La semana pasada estábamos en el parque."],
  },
  {
    title: "Actions now and before", topic: "Do / does, have / has y pasado simple",
    words: ["walk|caminar|🚶", "cook|cocinar|🧑‍🍳", "wash|lavar|🧼", "clean|limpiar|🧹", "buy|comprar|🛍️", "watch|mirar|📺", "eat|comer|🍽️", "see|ver|👀", "went|fue / fui", "played|jugó|⚽", "visited|visitó", "fox|zorro|🦊", "farmer|agricultor|🧑‍🌾"],
    phrases: ["She [has;have;haves] a new bike.|Ella tiene una bicicleta nueva.", "They [have;has;having] two dogs.|Ellos tienen dos perros.", "Does he [play;plays;played] soccer?|¿Él juega fútbol?", "I [played;play;plays] soccer yesterday.|Ayer jugué fútbol.", "We [watched;watch;watching] a movie last night.|Anoche vimos una película.", "He [went;go;goes] to the park yesterday.|Ayer él fue al parque."],
  },
];
