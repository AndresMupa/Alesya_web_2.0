import { z } from "zod";
import { sameOrigin } from "@/lib/admin-auth";
import { fail, ok, readBody } from "@/lib/http";
import { hasLibrosAccess } from "@/lib/libros/access";
import { findLibro } from "@/lib/libros/catalog";
import { BOOK_SLUG } from "@/lib/libros/names";
import { recordVisit } from "@/lib/libros/visitas";
import { VISIT_EVENTS } from "@/lib/libros/visitas-core";
import { enforceRateLimit } from "@/lib/rate-limit";

const schema = z.object({ libro: z.string().regex(BOOK_SLUG), evento: z.enum(VISIT_EVENTS) });

/**
 * Cuenta que alguien abrió un libro, escuchó la introducción o la terminó. Solo con acceso a la biblioteca (clave canjeada o sesión
 * del panel), mismo origen, libro del catálogo y con tope por dirección. No guarda IP ni nada que identifique a la persona.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Solicitud no permitida.", 403);
  if (!(await hasLibrosAccess())) return fail("Acceso privado.", 403);
  const limited = await enforceRateLimit(request, { name: "libros_visita", limit: 90, windowMs: 15 * 60_000 });
  if (limited) return limited;
  const body = await readBody(request, schema, "Solicitud no válida."); if (body instanceof Response) return body;
  if (!(await findLibro(body.libro))) return fail("No encontrado.", 404);
  await recordVisit(body.libro, body.evento);
  return ok();
}
