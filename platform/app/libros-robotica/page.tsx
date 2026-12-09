/* eslint-disable @next/next/no-img-element -- páginas WebP servidas por una ruta con acceso (en cPanel no hay optimizador de imágenes). */
import Link from "next/link";
import { Lock } from "lucide-react";
import { LibrosAccesoForm, LibrosSalirButton } from "@/components/libros/acceso-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { hasLibrosAccess, librosConfigured } from "@/lib/libros/access";
import { listLibros } from "@/lib/libros/catalog";
import { pageMetadata } from "@/lib/seo";
import type { CSSProperties } from "react";

// Dinámica: depende de la cookie del visitante.
export const dynamic = "force-dynamic";

export const generateMetadata = () => pageMetadata({
  title: "Biblioteca privada de Robótica Educativa", description: "Vista privada de los libros de Robótica Educativa de Alesya Ediciones.",
  path: "/libros-robotica", noindex: true,
});

/** Niveles en el orden en que se muestran, con el aire de sus libros (ver libros.css). Un libro de otra área no se muestra. */
const NIVELES = [
  { area: "Preescolar", clase: "pre", texto: "Prejardín, Jardín y Transición · edición STEAM" },
  { area: "Primaria", clase: "pri", texto: "De Primero a Quinto" },
  { area: "Bachillerato", clase: "bach", texto: "De Sexto a Once" },
] as const;

export default async function LibrosRoboticaPage() {
  const access = librosConfigured() && await hasLibrosAccess();
  const libros = access ? await listLibros() : [];
  const grupos = NIVELES.map((nivel) => ({ ...nivel, libros: libros.filter((libro) => libro.area === nivel.area) })).filter((grupo) => grupo.libros.length);
  return <div className="site-shell">
    <div className="interior-header is-solid"><SiteHeader /></div>
    <main className="libros-page">
      {!access ? <section className="page-width libros-gate">
        <Lock size={30} aria-hidden="true" />
        <p className="eyebrow">Alesya Ediciones · Vista privada</p>
        <h1>Robótica Educativa</h1>
        {librosConfigured()
          ? <><p>Esta biblioteca es solo para quien recibió la clave de acceso. Escríbela para hojear los libros.</p><LibrosAccesoForm /></>
          : <p>La biblioteca privada no está disponible por ahora.</p>}
      </section> : <section className="page-width">
        <p className="eyebrow">Alesya Ediciones · Vista privada</p>
        <h1 className="libros-title">Robótica Educativa</h1>
        <p className="libros-lead">Los libros del estudiante, página por página. Elige uno y pasa las hojas con las flechas, deslizando o tocando los bordes.</p>
        {!libros.length && <p className="libros-vacio">Todavía no hay libros cargados en esta biblioteca.</p>}
      </section>}
      {access && grupos.map((grupo) => <section key={grupo.area} className={`libros-nivel libros-nivel-${grupo.clase}`} aria-labelledby={`nivel-${grupo.clase}`}>
        <div className="page-width">
          <header><h2 id={`nivel-${grupo.clase}`}>{grupo.area}</h2><p>{grupo.texto}</p></header>
          <div className="libros-grid">
            {grupo.libros.map((libro) => <Link key={libro.slug} href={`/libros-robotica/${libro.slug}`} className="libros-card" prefetch={false} style={{ "--tono": libro.tono } as CSSProperties}>
              <span className={`libros-tapa${libro.ratio > 1 ? " is-ancha" : ""}`}><img src={`/libros-robotica/imagen/${libro.slug}/p001.webp`} alt={`Portada de ${libro.titulo}`} loading="lazy" draggable={false} /></span>
              <strong>{libro.titulo}</strong>
              <small>{libro.sub}</small>
              <em>{libro.paginas} páginas</em>
            </Link>)}
          </div>
        </div>
      </section>)}
      {access && <section className="page-width">
        <p className="libros-nota">Vista previa de baja resolución con marca de agua. Contenido sujeto a cambios antes de la edición impresa.</p>
        <LibrosSalirButton />
      </section>}
    </main>
    <SiteFooter />
  </div>;
}
