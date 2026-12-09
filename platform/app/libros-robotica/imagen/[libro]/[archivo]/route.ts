import { fileResponse } from "@/lib/file-response";
import { hasLibrosAccess } from "@/lib/libros/access";
import { findLibro, libroImagePath } from "@/lib/libros/catalog";
import { BOOK_SLUG, imagePageNumber } from "@/lib/libros/names";

const deny = (status: number, message: string) => new Response(message, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } });

/**
 * Entrega la imagen de una página (p012.webp) o su miniatura (t012.webp). El acceso se valida aquí, en el servidor:
 * sin la clave canjeada (o sesión del panel) no sale ni una imagen. El nombre se valida contra el catálogo antes de tocar el disco.
 */
async function serve(request: Request, { params }: RouteContext<"/libros-robotica/imagen/[libro]/[archivo]">) {
  const { libro, archivo } = await params;
  if (!(await hasLibrosAccess())) return deny(403, "Acceso privado.");
  if (!BOOK_SLUG.test(libro)) return deny(404, "No encontrado.");
  const book = await findLibro(libro);
  if (!book || imagePageNumber(archivo, book.paginas) === null) return deny(404, "No encontrado.");
  const response = await fileResponse(request, libroImagePath(book.slug, archivo), {
    "content-type": "image/webp",
    // Privado: solo el navegador de quien tiene acceso la guarda (una hora).
    "cache-control": "private, max-age=3600",
    "x-robots-tag": "noindex, nofollow",
    "content-disposition": "inline",
  });
  return response ?? deny(404, "No encontrado.");
}

export const GET = serve;
export const HEAD = serve;
