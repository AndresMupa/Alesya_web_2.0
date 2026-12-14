"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Eye, Volume2 } from "lucide-react";
import { feedbackFor, instructionEs, instructionSay, judge, placedSpots, type Item, type MissionView, type Prop } from "@/lib/english/play/missions";
import { speak, useCanSpeak } from "./speech";

/** Cuántas veces se equivoca en una orden antes de que la escena marque el lugar correcto. */
const HINT_AFTER = 2;
/** Un arrastre de menos de estos píxeles cuenta como un toque (para elegir el objeto). */
const TAP_DISTANCE = 8;

type Drag = { item: Item; x: number; y: number; startX: number; startY: number; moved: boolean };
type Note = { kind: "ok" | "error" | "info"; text: string };

const propStyle = (prop: Prop): CSSProperties => ({
  left: `${prop.x}%`, top: `${prop.y}%`, width: prop.w !== undefined ? `${prop.w}%` : undefined, height: prop.h !== undefined ? `${prop.h}%` : undefined,
  background: prop.fill, borderRadius: typeof prop.radius === "number" ? `${prop.radius}%` : prop.radius, opacity: prop.opacity,
  color: prop.color, fontWeight: prop.bold ? 800 : undefined,
});

/** La fuente de los adornos se mide en % del ancho de la escena: `cqw` sigue el tamaño del cuadro. */
const fontSize = (size = 6): CSSProperties => ({ fontSize: `${size}cqw`, lineHeight: 1 });

/** Con `size` se mide en % de la escena (objetos ya puestos); sin `size`, el tamaño lo da el CSS (bandeja y objeto que se arrastra). */
function Token({ item, size }: { item: Item; size?: number }) {
  return <span className="eng-token" style={{ ...(size ? fontSize(item.size ?? size) : null), background: item.tint }} aria-hidden="true">
    <span style={item.tint ? { filter: "drop-shadow(0 0 1px rgba(0,0,0,.6))" } : undefined}>{item.emoji}</span>
  </span>;
}

export function MissionPlayer({ mission, onFinish }: { mission: MissionView; onFinish: (firstTry: number, total: number) => void }) {
  const { scene, instructions } = mission;
  const canSpeak = useCanSpeak();
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [showEs, setShowEs] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const instruction = instructions[step];
  const say = instructionSay(scene, instruction), es = instructionEs(scene, instruction);
  const hint = mistakes >= HINT_AFTER;
  const target = instruction.place;
  const targets = Array.isArray(target) ? target : [target];

  // Dice la orden al empezar cada paso (el niño ya tocó para abrir el juego, así el navegador lo permite).
  useEffect(() => { speak(instructionSay(scene, instructions[step])); }, [scene, instructions, step]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

  const attempt = useCallback((itemId: string | null, placeId: string | null) => {
    if (locked) return;
    const verdict = judge(instruction, itemId, placeId);
    if (!verdict.ok) {
      setMistakes((count) => count + 1);
      setNote({ kind: "error", text: feedbackFor(scene, verdict) });
      if (verdict.reason !== "choose") setSelected(null);
      return;
    }
    const clean = mistakes === 0;
    if (clean) setFirstTry((count) => count + 1);
    if (itemId) setPlaced((current) => ({ ...current, [itemId]: placeId as string }));
    setFlash(placeId);
    setSelected(null);
    setNote({ kind: "ok", text: clean ? "¡Muy bien! ✨" : "¡Eso es! 👏" });
    setLocked(true);
    const last = step === instructions.length - 1;
    timer.current = setTimeout(() => {
      setFlash(null);
      setNote(null);
      setMistakes(0);
      setShowEs(false);
      setLocked(false);
      if (last) onFinish(clean ? firstTry + 1 : firstTry, instructions.length);
      else setStep((current) => current + 1);
    }, 1100);
  }, [locked, instruction, scene, mistakes, step, instructions.length, firstTry, onFinish]);

  /** Lugar bajo un punto de la pantalla; si se cruzan varios, el más pequeño (el más específico). */
  const placeAt = (clientX: number, clientY: number): string | null => {
    const box = stage.current?.getBoundingClientRect();
    if (!box || !box.width) return null;
    const x = ((clientX - box.left) / box.width) * 100, y = ((clientY - box.top) / box.height) * 100;
    const hits = scene.places.filter((place) => x >= place.x && x <= place.x + place.w && y >= place.y && y <= place.y + place.h);
    hits.sort((a, b) => a.w * a.h - b.w * b.h);
    return hits[0]?.id ?? null;
  };

  const onItemDown = (item: Item) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (locked || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ item, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false });
  };
  const onItemMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    setDrag((current) => current && { ...current, x: event.clientX, y: event.clientY, moved: current.moved || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > TAP_DISTANCE });
  };
  const onItemUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag;
    setDrag(null);
    if (!current) return;
    if (!current.moved) { setSelected((now) => (now === current.item.id ? null : current.item.id)); return; }
    attempt(current.item.id, placeAt(event.clientX, event.clientY));
  };

  const onPlace = (placeId: string) => {
    if (instruction.item) attempt(selected, placeId);
    else attempt(null, placeId);
  };

  const spots = placedSpots(scene, placed);
  const pending = scene.items.filter((item) => !placed[item.id]);
  const itemsById = new Map(scene.items.map((item) => [item.id, item]));
  const dragging = drag?.moved ? drag : null;
  // El texto en inglés se muestra siempre: leerlo mientras se oye ayuda a aprender y sirve si el aparato no habla.
  const progressLabel = `Orden ${step + 1} de ${instructions.length}`;

  return <div className="eng-mission">
    <div className="eng-mission-head">
      <div className="eng-mission-dots" role="img" aria-label={progressLabel}>
        {instructions.map((_, at) => <i key={at} className={at < step ? "is-done" : at === step ? "is-now" : undefined} />)}
      </div>
      <div className="eng-order" aria-live="polite">
        <button type="button" className="eng-order-play" onClick={() => speak(say)} aria-label={canSpeak ? "Escuchar la orden otra vez" : "Tu navegador no puede leer en voz alta; lee la orden"} disabled={!canSpeak}>
          <Volume2 size={22} aria-hidden="true" />
        </button>
        <div>
          <small>{progressLabel} · Escucha y haz lo que dice</small>
          <strong lang="en">{say}</strong>
          {(showEs || hint) ? <em>{es}</em> : <button type="button" className="eng-order-es" onClick={() => setShowEs(true)}><Eye size={14} aria-hidden="true" /> Ver en español</button>}
        </div>
      </div>
    </div>

    <div className="eng-scene-wrap">
      <div ref={stage} className="eng-scene" style={{ aspectRatio: scene.aspect, background: scene.bg }}>
        {scene.props.map((prop, at) => <span key={at} className="eng-prop" style={{ ...propStyle(prop), ...(prop.emoji || prop.text ? fontSize(prop.size) : null) }} aria-hidden="true">{prop.emoji ?? prop.text}</span>)}
        {scene.places.map((place) => {
          const isTarget = hint && targets.includes(place.id);
          const waiting = Boolean(instruction.item ? selected || dragging : true);
          return <button key={place.id} type="button" className={`eng-place${isTarget ? " is-hint" : ""}${flash === place.id ? " is-ok" : ""}${waiting ? " is-open" : ""}`}
            style={{ left: `${place.x}%`, top: `${place.y}%`, width: `${place.w}%`, height: `${place.h}%` }} disabled={locked}
            aria-label={instruction.item ? `${place.es}` : `Tocar: ${place.es}`} onClick={() => onPlace(place.id)} />;
        })}
        {Object.entries(spots).map(([itemId, spot]) => { const item = itemsById.get(itemId); return item && <span key={itemId} className="eng-placed" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}><Token item={item} size={9} /></span>; })}
      </div>
    </div>

    <div className={`eng-mission-note${note ? ` is-${note.kind}` : ""}`} role="status" aria-live="polite">
      {note?.text ?? (instruction.item ? (selected ? "Ahora toca el lugar, o arrastra el objeto hasta ahí." : "Arrastra el objeto correcto hasta su lugar (o tócalo y luego toca el lugar).") : "Toca en la escena lo que oyes.")}
    </div>

    <ul className={`eng-tray${instruction.item ? "" : " is-off"}`} aria-label="Objetos">
      {pending.map((item) => <li key={item.id}>
        <button type="button" disabled={!instruction.item || locked} className={`eng-item${selected === item.id ? " is-selected" : ""}${dragging?.item.id === item.id ? " is-lifted" : ""}`} aria-pressed={selected === item.id} aria-label={`${item.es} (${item.say})`}
          onPointerDown={onItemDown(item)} onPointerMove={onItemMove} onPointerUp={onItemUp} onPointerCancel={() => setDrag(null)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected((now) => (now === item.id ? null : item.id)); } }}>
          <Token item={item} /><small>{item.es}</small>
        </button>
      </li>)}
    </ul>

    {dragging && <div className="eng-ghost" style={{ left: dragging.x, top: dragging.y }} aria-hidden="true"><Token item={dragging.item} /></div>}
  </div>;
}
