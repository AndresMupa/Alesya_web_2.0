"use client";
/* eslint-disable @next/next/no-img-element -- páginas WebP servidas por una ruta con acceso (en cPanel no hay optimizador de imágenes). */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Grid2x2, Headphones, Maximize, X, ZoomIn } from "lucide-react";
import { IntroNarrada } from "@/components/libros/intro-narrada";
import { iniciarVisor } from "@/components/libros/visor-motor";
import { registrarVisita } from "@/components/libros/visitas-cliente";
import type { Intro, Libro } from "@/lib/libros/names";

/**
 * Visor de un libro: dos páginas abiertas con hoja que se vira (una sola página en pantallas angostas), zoom,
 * índice de miniaturas y pantalla completa. El marcado es estático; `iniciarVisor` le da el comportamiento.
 * Al abrirlo, si hay introducción narrada, se muestra primero (se puede saltar y volver a abrir desde la barra).
 */
export function Visor({ libro, intro }: { libro: Libro; intro: Intro | null }) {
  const root = useRef<HTMLDivElement>(null);
  const [introOpen, setIntroOpen] = useState(Boolean(intro));
  useEffect(() => (root.current ? iniciarVisor(root.current, libro) : undefined), [libro]);
  useEffect(() => { registrarVisita(libro.slug, "abrir"); }, [libro.slug]);
  useEffect(() => { if (root.current) root.current.dataset.intro = introOpen ? "abierto" : ""; }, [introOpen]);
  return <div className="lv-root" ref={root} data-lv="root" style={{ "--visor": libro.fondo, "--acento": libro.tono, "--ratio": libro.ratio } as CSSProperties}>
    <div className="lv-barra">
      <Link className="lv-btn" href="/libros-robotica" aria-label="Volver a la biblioteca" title="Volver a la biblioteca"><ChevronLeft size={20} aria-hidden="true" /></Link>
      <div className="lv-titulo">{libro.titulo}<small>{libro.sub}</small></div>
      {intro && <button type="button" className="lv-btn" onClick={() => setIntroOpen(true)} title="Guía narrada" aria-label="Escuchar la explicación del libro"><Headphones size={19} aria-hidden="true" /></button>}
      <button type="button" className="lv-btn" data-lv="indice-abrir" title="Páginas (T)" aria-label="Ver todas las páginas"><Grid2x2 size={19} aria-hidden="true" /></button>
      <button type="button" className="lv-btn" data-lv="zoom" title="Acercar (Z)" aria-label="Acercar" aria-pressed="false"><ZoomIn size={19} aria-hidden="true" /></button>
      <button type="button" className="lv-btn" data-lv="pantalla" title="Pantalla completa (F)" aria-label="Pantalla completa"><Maximize size={19} aria-hidden="true" /></button>
    </div>

    <div className="lv-escena" data-lv="escena">
      <div className="lv-libro" data-lv="libro">
        <div className="lv-mitad lv-izq" data-lv="izq"><img alt="" draggable={false} /></div>
        <div className="lv-mitad lv-der" data-lv="der"><img alt="" draggable={false} /></div>
        <div className="lv-hoja lv-der" data-lv="hojaD"><div className="lv-cara"><img alt="" draggable={false} /></div><div className="lv-cara lv-reverso"><img alt="" draggable={false} /></div></div>
        <div className="lv-hoja lv-izq" data-lv="hojaI"><div className="lv-cara"><img alt="" draggable={false} /></div><div className="lv-cara lv-reverso"><img alt="" draggable={false} /></div></div>
        <div className="lv-sombra" data-lv="sombra" />
      </div>
      <button type="button" className="lv-zona lv-zona-a" data-lv="zonaA" aria-label="Página anterior" tabIndex={-1} />
      <button type="button" className="lv-zona lv-zona-s" data-lv="zonaS" aria-label="Página siguiente" tabIndex={-1} />
    </div>

    <div className="lv-barra lv-barra-inf">
      <button type="button" className="lv-btn" data-lv="ini" title="Primera página" aria-label="Primera página"><ChevronsLeft size={20} aria-hidden="true" /></button>
      <button type="button" className="lv-btn" data-lv="ant" title="Anterior (←)" aria-label="Página anterior"><ChevronLeft size={20} aria-hidden="true" /></button>
      <div className="lv-relleno" />
      <div className="lv-contador" data-lv="contador" aria-live="polite">–</div>
      <input className="lv-ir" data-lv="ir" type="number" min={1} max={libro.paginas} inputMode="numeric" placeholder="Ir a" aria-label="Ir a la página" />
      <div className="lv-relleno" />
      <button type="button" className="lv-btn" data-lv="sig" title="Siguiente (→)" aria-label="Página siguiente"><ChevronRight size={20} aria-hidden="true" /></button>
      <button type="button" className="lv-btn" data-lv="fin" title="Última página" aria-label="Última página"><ChevronsRight size={20} aria-hidden="true" /></button>
    </div>
    <div className="lv-progreso" data-lv="prog" />
    <div className="lv-ayuda" data-lv="ayuda">← → para pasar las hojas · clic en la página para acercar</div>

    <div className="lv-velo" data-lv="velo" />
    <aside className="lv-indice" data-lv="indice" aria-label="Todas las páginas">
      <header><span>Páginas</span><button type="button" className="lv-btn" data-lv="indice-cerrar" aria-label="Cerrar"><X size={19} aria-hidden="true" /></button></header>
      <div className="lv-mini" data-lv="mini" />
    </aside>
    {intro && introOpen && <IntroNarrada intro={intro} slug={libro.slug} titulo={libro.titulo} onClose={() => setIntroOpen(false)} />}
  </div>;
}
