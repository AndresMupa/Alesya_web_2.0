import { notFound, redirect } from "next/navigation";
import { Visor } from "@/components/libros/visor";
import { hasLibrosAccess, librosConfigured } from "@/lib/libros/access";
import { findLibro, loadIntro } from "@/lib/libros/catalog";
import { BOOK_SLUG } from "@/lib/libros/names";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/libros-robotica/[libro]">) {
  const { libro } = await params;
  return pageMetadata({ title: "Biblioteca privada de Robótica Educativa", description: "Vista privada de un libro de Robótica Educativa.", path: `/libros-robotica/${BOOK_SLUG.test(libro) ? libro : ""}`, noindex: true });
}

export default async function LibroPage({ params }: PageProps<"/libros-robotica/[libro]">) {
  const { libro: slug } = await params;
  // Sin acceso se vuelve a la pantalla de la clave: ni siquiera se confirma si el libro existe.
  if (!librosConfigured() || !(await hasLibrosAccess())) redirect("/libros-robotica");
  const libro = BOOK_SLUG.test(slug) ? await findLibro(slug) : null;
  if (!libro) notFound();
  return <Visor libro={libro} intro={await loadIntro(libro.slug)} />;
}
