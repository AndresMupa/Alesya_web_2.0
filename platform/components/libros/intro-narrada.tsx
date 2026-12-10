"use client";

import { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { registrarVisita } from "@/components/libros/visitas-cliente";
import type { Intro } from "@/lib/libros/names";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const RATES = [1, 1.15, 0.85] as const;

/**
 * Introducción narrada de un libro: al abrirlo, la voz de Sofía explica la estrategia pedagógica, qué se enseña y se espera,
 * cómo manejarlo y cómo se reparten las páginas en la semana. El texto acompaña al audio (y se puede leer sin él).
 * Las pistas se encadenan: primero la estrategia del nivel y luego lo propio del libro.
 */
export function IntroNarrada({ intro, slug, titulo, onClose }: { intro: Intro; slug: string; titulo: string; onClose: () => void }) {
  const firstWithAudio = Math.max(0, intro.pistas.findIndex((pista) => pista.audio));
  const hasAudio = intro.pistas.some((pista) => pista.audio);
  const [idx, setIdx] = useState(firstWithAudio);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [rate, setRate] = useState(0);
  const [picked, setPicked] = useState<{ key: string; at: string } | null>(null);   // sección abierta a mano y la que sonaba entonces
  const audio = useRef<HTMLAudioElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const follow = useRef(true);        // si al cargar la pista debe empezar a sonar
  const heard = useRef(false);        // ya se contó que empezó a escuchar
  const pending = useRef(0);          // segundo al que saltar al cargar la pista
  const pista = intro.pistas[idx];

  useEffect(() => { dialog.current?.focus(); const el = audio.current; return () => el?.pause(); }, []);

  const active = pista.audio ? pista.secciones.reduce((found, section, i) => (section.inicio <= time + 0.2 ? i : found), 0) : -1;
  // Sigue a la sección que suena; si el usuario abrió otra a mano, esa se queda abierta hasta que cambie la que suena.
  const activeKey = active >= 0 ? `${idx}:${pista.secciones[active].id}` : "";
  const focus = picked && picked.at === activeKey ? picked.key : activeKey;

  const play = () => { const el = audio.current; if (!el) return; follow.current = true; el.play().then(() => setBlocked(false)).catch(() => setBlocked(true)); };
  const pause = () => { follow.current = false; audio.current?.pause(); };
  const jump = (pi: number, second: number, start: boolean) => {
    follow.current = start; pending.current = second;
    if (pi === idx) { const el = audio.current; if (el) { el.currentTime = second; if (start) play(); } } else { setIdx(pi); setTime(second); }
  };
  const flat = intro.pistas.flatMap((p, pi) => (p.audio ? p.secciones.map((section, si) => ({ pi, si, start: section.inicio })) : []));
  const current = flat.findIndex((item) => item.pi === idx && item.si === Math.max(0, active));
  const step = (direction: -1 | 1) => {
    // «Anterior» vuelve al inicio de la sección si ya avanzó más de tres segundos.
    const here = flat[current];
    if (direction === -1 && here && time - here.start > 3) return jump(here.pi, here.start, true);
    const target = flat[Math.min(flat.length - 1, Math.max(0, current + direction))];
    if (target) jump(target.pi, target.start, true);
  };
  const nextTrack = () => {
    const next = intro.pistas.findIndex((p, i) => i > idx && p.audio);
    if (next >= 0) jump(next, 0, true); else { setPlaying(false); setTime(0); registrarVisita(slug, "fin"); }
  };
  const cycleRate = () => { const next = (rate + 1) % RATES.length; setRate(next); if (audio.current) audio.current.playbackRate = RATES[next]; };

  return <div className="lv-intro" role="dialog" aria-modal="true" aria-labelledby="lv-intro-titulo" ref={dialog} tabIndex={-1}
    onKeyDown={(event) => {
      if (event.key === "Escape") { event.stopPropagation(); onClose(); }
      else if (event.key === " " && hasAudio && !(event.target as HTMLElement).closest("button, input, summary")) { event.preventDefault(); if (playing) pause(); else play(); }
    }}>
    <div className="lv-intro-card">
      <header>
        <p className="lv-intro-eyebrow"><Headphones size={15} aria-hidden="true" /> Antes de hojear · explicación narrada</p>
        <h2 id="lv-intro-titulo">{titulo}</h2>
        <p className="lv-intro-voz">{hasAudio ? `Con la voz de ${intro.voz} (voz sintética). El texto acompaña al audio.` : "Léala antes de empezar; el audio todavía no está disponible."}</p>
      </header>

      {hasAudio && pista.audio && <div className="lv-player">
        <audio key={pista.audio} ref={audio} src={`/libros-robotica/audio/${pista.audio}.mp3`} preload="auto"
          onLoadedMetadata={(event) => {
            const el = event.currentTarget; el.playbackRate = RATES[rate];
            if (pending.current > 0) { el.currentTime = pending.current; pending.current = 0; }
            if (follow.current) play();
          }}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onPlay={() => { setPlaying(true); if (!heard.current) { heard.current = true; registrarVisita(slug, "audio"); } }} onPause={() => setPlaying(false)}
          onEnded={nextTrack} />
        <button type="button" className="lv-player-play" onClick={playing ? pause : play} aria-label={playing ? "Pausar" : "Escuchar"}>
          {playing ? <Pause size={26} aria-hidden="true" /> : <Play size={26} aria-hidden="true" />}
        </button>
        <div className="lv-player-mid">
          <div className="lv-player-pista">Parte {idx + 1} de {intro.pistas.length} · {pista.titulo}</div>
          <input type="range" min={0} max={Math.max(1, Math.floor(pista.duracion))} step={1} value={Math.min(Math.floor(time), Math.floor(pista.duracion))}
            onChange={(event) => jump(idx, Number(event.target.value), playing)} aria-label="Avance del audio" />
          <div className="lv-player-tiempo"><span>{clock(time)}</span><span>{clock(pista.duracion)}</span></div>
        </div>
        <div className="lv-player-botones">
          <button type="button" className="lv-btn" onClick={() => step(-1)} aria-label="Sección anterior" title="Sección anterior"><SkipBack size={18} aria-hidden="true" /></button>
          <button type="button" className="lv-btn" onClick={() => step(1)} aria-label="Sección siguiente" title="Sección siguiente"><SkipForward size={18} aria-hidden="true" /></button>
          <button type="button" className="lv-btn lv-vel" onClick={cycleRate} aria-label={`Velocidad ${RATES[rate]}x`} title="Velocidad">{RATES[rate]}×</button>
        </div>
        {blocked && <p className="lv-player-aviso">Toca ▶ para escuchar: el navegador no deja iniciar el sonido solo.</p>}
      </div>}

      <div className="lv-intro-cuerpo">
        {intro.pistas.map((p, pi) => <section key={pi} aria-label={p.titulo}>
          <h3>{p.titulo}</h3>
          {p.secciones.map((section) => {
            const key = `${pi}:${section.id}`;
            const open = !p.audio || focus === key;
            return <article key={key} className={`lv-sec${open ? " lv-sec-abierta" : ""}${p.audio && pi === idx && focus === key ? " lv-sec-suena" : ""}`}>
              {p.audio
                ? <button type="button" className="lv-sec-titulo" aria-expanded={open} onClick={() => { setPicked({ key, at: activeKey }); jump(pi, section.inicio, true); }}>
                    <span>{section.titulo}</span><small>{clock(section.inicio)}</small>
                  </button>
                : <h4 className="lv-sec-titulo lv-sec-fija">{section.titulo}</h4>}
              {open && <div className="lv-sec-texto">{section.texto.split("\n\n").map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>}
            </article>;
          })}
        </section>)}
      </div>

      <footer>
        <button type="button" className="lv-intro-saltar" onClick={onClose}>Saltar y hojear el libro</button>
      </footer>
      <button type="button" className="lv-btn lv-intro-x" onClick={onClose} aria-label="Cerrar la explicación"><X size={19} aria-hidden="true" /></button>
    </div>
  </div>;
}
