import { parseUnit, type Phrase, type Unit, type Word } from "./engine";
import { grade1 } from "./content-1";
import { grade2 } from "./content-2";
import { grade3 } from "./content-3";
import { grade4 } from "./content-4";
import { grade5 } from "./content-5";
import type { Grade } from "@/lib/english/levels";
import type { MissionView } from "./missions";
import { MISSIONS, SCENES } from "./scenes";

/** Unidades de cada grado con su contenido ya leído. El texto de cada unidad vive en content-N.ts. */
const raw = { 1: grade1, 2: grade2, 3: grade3, 4: grade4, 5: grade5 } as const;

export const unitsOf = (grade: Grade): Unit[] => raw[grade].map((unit, index) => parseUnit(unit, `u${index + 1}`));

/** Lo que recibe el navegador de una unidad. Si está bloqueada no lleva vocabulario ni frases: el contenido no viaja sin permiso. */
export type UnitView = {
  id: string; title: string; topic: string; locked: boolean; words: Word[]; phrases: Phrase[];
  /** Calcomanía de la misión de la unidad (aparece en el álbum aunque la unidad esté bloqueada). Vacío si la unidad no tiene misión. */
  sticker: string;
  /** La misión con su escena; solo viaja si la unidad está abierta. */
  mission: MissionView | null;
};

function missionOf(grade: Grade, unitId: string, open: boolean): { sticker: string; mission: MissionView | null } {
  const data = MISSIONS[`${grade}-${unitId}`];
  if (!data) return { sticker: "", mission: null };
  return { sticker: data.sticker, mission: open ? { title: data.title, story: data.story, sticker: data.sticker, scene: SCENES[data.scene], instructions: data.instructions } : null };
}

/** La primera unidad de cada grado queda abierta como muestra aunque el grado pida código. */
export const FREE_UNITS = 1;

export function unitViews(grade: Grade, unlocked: boolean): UnitView[] {
  return unitsOf(grade).map((unit, index) => {
    const open = unlocked || index < FREE_UNITS;
    return { id: unit.id, title: unit.title, topic: unit.topic, locked: !open, words: open ? unit.words : [], phrases: open ? unit.phrases : [], ...missionOf(grade, unit.id, open) };
  });
}
