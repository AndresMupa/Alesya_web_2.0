import { cookies } from "next/headers";
import { z } from "zod";
import { sameOrigin } from "@/lib/admin-auth";
import { fail, ok, readBody } from "@/lib/http";
import { accessCookieOptions, accessCookieValue, keyMatches, LIBROS_COOKIE, librosConfigured } from "@/lib/libros/access";
import { enforceRateLimit } from "@/lib/rate-limit";
import { securityLog } from "@/lib/security-log";

const schema = z.object({ clave: z.string().min(1).max(256) });

/** Canjea la clave de la biblioteca privada de Robótica. Con límite de intentos por IP (y global contra ataques repartidos). */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Solicitud no permitida.", 403);
  if (!librosConfigured()) return fail("La biblioteca privada no está disponible por ahora.", 503);
  const limited = await enforceRateLimit(request, { name: "libros_clave", limit: 8, globalLimit: 300, windowMs: 15 * 60_000 });
  if (limited) return limited;
  const body = await readBody(request, schema, "Escribe la clave de acceso."); if (body instanceof Response) return body;
  if (!keyMatches(body.clave)) { securityLog("libros_clave_rejected", request, { route: "libros-acceso" }); return fail("Esa clave no es correcta. Revísala e inténtalo de nuevo.", 401); }
  const value = accessCookieValue();
  if (!value) return fail("La biblioteca privada no está disponible por ahora.", 503);
  (await cookies()).set(LIBROS_COOKIE, value, accessCookieOptions);
  return ok();
}

/** Cierra el acceso en este navegador (computadores compartidos). */
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return fail("Solicitud no permitida.", 403);
  (await cookies()).set(LIBROS_COOKIE, "", { ...accessCookieOptions, maxAge: 0 });
  return ok();
}
