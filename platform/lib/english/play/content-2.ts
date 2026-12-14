import type { RawUnit } from "./engine";

/** Grado 2°: this/these y días, la casa, la familia y las profesiones, números y verbos de acción. Formato: ver engine.ts. */
export const grade2: RawUnit[] = [
  {
    title: "This, these and the days", topic: "This is / these are, preposiciones, días de la semana y materias",
    words: ["Monday|lunes", "Tuesday|martes", "Wednesday|miércoles", "Thursday|jueves", "Friday|viernes", "Saturday|sábado", "Sunday|domingo", "in|en", "on|sobre", "under|debajo de", "next to|al lado de", "in front of|delante de", "math|matemáticas|➗", "art|arte|🎨", "music|música|🎵", "science|ciencias|🔬"],
    phrases: ["This is my [pencil;pencils;are].|Este es mi lápiz.", "These are my [pencils;pencil;is].|Estos son mis lápices.", "The book is [on;an;is] the desk.|El libro está sobre el escritorio.", "The cat is [under;is;am] the table.|El gato está debajo de la mesa.", "Today is [Monday;in;are].|Hoy es lunes.", "I like [music;is;am].|Me gusta la música."],
  },
  {
    title: "My house", topic: "Mi casa: cuartos y objetos",
    words: ["kitchen|cocina|🍳", "bathroom|baño|🛁", "bedroom|habitación|🛏️", "living room|sala|🛋️", "garden|jardín|🌳", "door|puerta|🚪", "window|ventana|🪟", "chair|silla|🪑", "table|mesa", "lamp|lámpara|💡", "TV|televisor|📺", "fridge|nevera"],
    phrases: ["I sleep in the [bedroom;kitchen;garden].|Duermo en la habitación.", "Mom cooks in the [kitchen;bedroom;garden].|Mamá cocina en la cocina.", "There is a [lamp;lamps;are] in the room.|Hay una lámpara en la habitación.", "There [are;is;am] two chairs.|Hay dos sillas.", "Where is the [TV;is;in]?|¿Dónde está el televisor?"],
  },
  {
    title: "Family and jobs", topic: "La familia y las profesiones",
    words: ["mother|madre|👩", "father|padre|👨", "brother|hermano|🧒", "sister|hermana|👧", "grandma|abuela|👵", "grandpa|abuelo|👴", "uncle|tío", "aunt|tía", "cousin|primo", "teacher|profesor|👩‍🏫", "doctor|doctor|👩‍⚕️", "police officer|policía|👮", "firefighter|bombero|🧑‍🚒", "farmer|agricultor|🧑‍🌾", "cook|cocinero|🧑‍🍳"],
    phrases: ["She is my [mother;father;uncle].|Ella es mi mamá.", "My dad is a [doctor;doctors;am].|Mi papá es doctor.", "[She;He;They] is my sister.|Ella es mi hermana.", "[He;I;We] is a firefighter.|Él es bombero.", "My uncle is a [farmer;farmers;am].|Mi tío es agricultor.", "I love my [grandma;is;am].|Quiero a mi abuela."],
  },
  {
    title: "Numbers and actions", topic: "Números, ordinales y verbos de acción",
    words: ["ten|diez|🔟", "twenty|veinte", "fifty|cincuenta", "one hundred|cien|💯", "first|primero|🥇", "second|segundo|🥈", "third|tercero|🥉", "run|correr|🏃", "jump|saltar|🦘", "swim|nadar|🏊", "read|leer|📖", "write|escribir|✍️", "eat|comer|🍽️", "sing|cantar|🎤", "dance|bailar|💃"],
    phrases: ["I am [ten;tenth;is] years old.|Tengo diez años.", "How old are [you;is;am]?|¿Cuántos años tienes?", "I can [swim;swims;swimming].|Puedo nadar.", "She can [dance;dances;dancing].|Ella puede bailar.", "I [read;reads;reading] a book.|Leo un libro."],
  },
];
