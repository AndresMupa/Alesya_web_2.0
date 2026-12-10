import { fileResponse } from "@/lib/file-response";
import { hasLibrosAccess } from "@/lib/libros/access";
import { findLibro, libroAudioPath } from "@/lib/libros/catalog";
import { AUDIO_FILE, NIVEL_AUDIO } from "@/lib/libros/names";

const deny = (status: number, message: string) => new Response(message, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } });

/**
 * Entrega el audio de la introducción narrada (nivel-pre.mp3, nivel-reg.mp3 o <libro>.mp3), con soporte de rangos para adelantar.
 * Igual que las imágenes: sin la clave canjeada (o sesión del panel) no sale nada, y el nombre se valida contra el catálogo.
 */
async function serve(request: Request, { params }: RouteContext<"/libros-robotica/audio/[archivo]">) {
  const { archivo } = await params;
  if (!(await hasLibrosAccess())) return deny(403, "Acceso privado.");
  const id = AUDIO_FILE.exec(archivo)?.[1];
  if (!id || !(NIVEL_AUDIO.test(id) || (await findLibro(id)))) return deny(404, "No encontrado.");
  const response = await fileResponse(request, libroAudioPath(id), {
    "content-type": "audio/mpeg",
    "cache-control": "private, max-age=3600",
    "x-robots-tag": "noindex, nofollow",
    "content-disposition": "inline",
  });
  return response ?? deny(404, "No encontrado.");
}

export const GET = serve;
export const HEAD = serve;
