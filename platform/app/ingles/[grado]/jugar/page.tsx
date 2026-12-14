import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PlayZone } from "@/components/english/play/play-zone";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getEnglishAccess, gradeUnlocked } from "@/lib/english/access";
import { gradeFromSlug, levelOf } from "@/lib/english/levels";
import { unitViews } from "@/lib/english/play/units";
import { getLevel } from "@/lib/english/resources";
import { pageMetadata } from "@/lib/seo";

// Dinámica: el acceso depende de la cookie del visitante, y de él depende qué unidades viajan al navegador.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/ingles/[grado]/jugar">) {
  const grade = gradeFromSlug((await params).grado);
  if (!grade) return {};
  const level = levelOf(grade);
  return pageMetadata({
    title: `Juegos y retos de inglés ${level.ordinal} de primaria`,
    description: `Juegos de vocabulario, memoria, frases y retos con estrellas para practicar el inglés de ${level.name.toLowerCase()} de primaria, unidad por unidad, siguiendo el libro Alesya.`,
    path: `/ingles/${level.slug}/jugar`,
  });
}

export default async function EnglishPlayPage({ params }: PageProps<"/ingles/[grado]/jugar">) {
  const grade = gradeFromSlug((await params).grado);
  if (!grade) notFound();
  const [level, access] = await Promise.all([getLevel(grade).catch(() => levelOf(grade)), getEnglishAccess().catch(() => null)]);
  const unlocked = gradeUnlocked(grade, level.accessMode, access);
  // Las unidades bloqueadas viajan sin vocabulario ni frases: sin código no hay contenido en el navegador.
  const units = unitViews(grade, unlocked);

  return <div className="site-shell english-site" data-tone={level.tone}>
    <div className="interior-header is-solid"><SiteHeader /></div>
    <main>
      <section className="eng-play-hero" data-tone={level.tone}>
        <div className="page-width">
          <nav className="eng-crumbs" aria-label="Ruta"><Link href={`/ingles/${level.slug}`}><ArrowLeft size={15} aria-hidden="true" /> Material de {level.ordinal}</Link><span aria-hidden="true">/</span><span aria-current="page">Juegos y retos</span></nav>
          <h1>Play &amp; <em>learn</em><br />{level.ordinal} grado</h1>
          <p>Practica el vocabulario y las frases de cada unidad con juegos, y gana estrellas con los retos. Funciona en el celular y no necesitas crear una cuenta.</p>
        </div>
      </section>
      <div className="page-width"><PlayZone grade={grade} ordinal={level.ordinal} units={units} /></div>
    </main>
    <SiteFooter />
  </div>;
}
