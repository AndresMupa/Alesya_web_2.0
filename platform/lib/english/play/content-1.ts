import type { RawUnit } from "./engine";

/** Grado 1°: saludos, familia y colores, números y formas, útiles y órdenes de clase. Formato: ver engine.ts. */
export const grade1: RawUnit[] = [
  {
    title: "Hello! Nice to meet you", topic: "Saludos y presentaciones",
    words: ["hello|hola|👋", "goodbye|adiós", "good morning|buenos días|🌅", "good afternoon|buenas tardes|🌞", "good night|buenas noches|🌙", "name|nombre|🏷️", "friend|amigo|🤝", "boy|niño|👦", "girl|niña|👧", "teacher|profesora|👩‍🏫", "happy|feliz|😊", "sad|triste|😢"],
    phrases: ["Hello! [My;Me;I] name is Ana.|¡Hola! Mi nombre es Ana.", "What is your [name;you;am]?|¿Cuál es tu nombre?", "Good [morning;night;mornings], teacher!|¡Buenos días, profesora!", "I am [happy;you;is].|Estoy feliz.", "Nice to meet [you;your;am].|Mucho gusto.", "Goodbye, my [friend;is;am]!|¡Adiós, mi amigo!"],
  },
  {
    title: "My family and colors", topic: "La familia y los colores",
    words: ["mom|mamá|👩", "dad|papá|👨", "brother|hermano|🧒", "sister|hermana|👧", "baby|bebé|👶", "grandma|abuela|👵", "grandpa|abuelo|👴", "red|rojo|🔴", "blue|azul|🔵", "yellow|amarillo|🟡", "green|verde|🟢", "spider|araña|🕷️"],
    phrases: ["This is my [mom;moms;am].|Esta es mi mamá.", "I love my [family;red;blue].|Quiero a mi familia.", "The sky is [blue;mom;baby].|El cielo es azul.", "The apple is [red;sister;grandpa].|La manzana es roja.", "I have a little [sister;is;am].|Tengo una hermanita.", "The grass is [green;grandma;baby].|El pasto es verde."],
  },
  {
    title: "Numbers, shapes and my house", topic: "Números, formas y mi casa",
    words: ["one|uno|1️⃣", "two|dos|2️⃣", "three|tres|3️⃣", "four|cuatro|4️⃣", "five|cinco|5️⃣", "six|seis|6️⃣", "circle|círculo|⭕", "square|cuadrado|🟦", "triangle|triángulo|🔺", "house|casa|🏠", "big|grande|🐘", "small|pequeño|🐜"],
    phrases: ["I have [three;is;am] balloons.|Tengo tres globos.", "This is my [house;am;are].|Esta es mi casa.", "The elephant is [big;small;house].|El elefante es grande.", "Count with me: one, two, [three;house;big].|Cuenta conmigo: uno, dos, tres.", "The ant is [small;big;six].|La hormiga es pequeña.", "A [circle;triangle;house] is round.|Un círculo es redondo."],
  },
  {
    title: "School supplies and classroom commands", topic: "Útiles escolares y órdenes en clase",
    words: ["pencil|lápiz|✏️", "pen|bolígrafo|🖊️", "book|libro|📕", "notebook|cuaderno|📓", "ruler|regla|📏", "scissors|tijeras|✂️", "backpack|mochila|🎒", "eraser|borrador", "stand up|levántate", "sit down|siéntate", "clap your hands|aplaude|👏", "open your book|abre tu libro|📖"],
    phrases: ["Open your [book;pencil;ruler].|Abre tu libro.", "Sit [down;the;is], please.|Siéntate, por favor.", "I have a [pencil;am;are].|Tengo un lápiz.", "Stand [up;is;am], please.|Levántate, por favor.", "Clap your [hands;book;you].|Aplaude con tus manos.", "My [backpack;am;are] is red.|Mi mochila es roja."],
  },
];
