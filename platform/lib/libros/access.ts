import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getAdmin } from "@/lib/admin-auth";

/**
 * Acceso a la biblioteca privada de Robótica (/libros-robotica). Una sola clave compartida, guardada como secreto del
 * entorno (`LIBROS_ROBOTICA_CLAVE`). Quien la escribe recibe una cookie firmada; si la clave cambia, todas las cookies
 * anteriores dejan de valer. El equipo con sesión del panel entra sin clave. Sin la variable configurada, nadie entra.
 */
export const LIBROS_COOKIE = "alesya_libros";
const COOKIE_DAYS = 30;

const configuredKey = () => { const key = process.env.LIBROS_ROBOTICA_CLAVE?.trim(); return key && key.length >= 8 && key.length <= 128 ? key : null; };
function signingKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  // Clave propia derivada del secreto del panel: esta cookie nunca sirve como sesión administrativa (ni al revés).
  return createHmac("sha256", secret).update("alesya-libros-acceso-v1").digest();
}
export const librosConfigured = () => configuredKey() !== null && signingKey() !== null;

const sign = (key: Buffer, payload: string) => createHmac("sha256", key).update(payload).digest("base64url");
const version = (clave: string) => createHash("sha256").update(clave).digest("hex").slice(0, 16);

/** Compara la clave escrita con la configurada sin revelar diferencias por tiempo. */
export function keyMatches(input: string) {
  const clave = configuredKey();
  if (!clave || input.length > 256) return false;
  const a = createHash("sha256").update(input).digest(), b = createHash("sha256").update(clave).digest();
  return timingSafeEqual(a, b);
}

export function accessCookieValue() {
  const key = signingKey(), clave = configuredKey();
  if (!key || !clave) return null;
  const payload = Buffer.from(JSON.stringify({ v: version(clave), exp: Math.floor(Date.now() / 1000) + COOKIE_DAYS * 86_400 })).toString("base64url");
  return `${payload}.${sign(key, payload)}`;
}

export const accessCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: COOKIE_DAYS * 86_400 };

function validCookie(token: string | undefined) {
  const key = signingKey(), clave = configuredKey();
  if (!key || !clave || !token || token.length > 1024) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  const expected = Buffer.from(sign(key, payload)), actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { v?: unknown; exp?: unknown };
    return data.v === version(clave) && typeof data.exp === "number" && data.exp > Date.now() / 1000;
  } catch { return false; }
}

/** ¿Este visitante puede ver la biblioteca? Con la clave canjeada en este navegador o con sesión del panel. */
export async function hasLibrosAccess() {
  if (validCookie((await cookies()).get(LIBROS_COOKIE)?.value)) return true;
  return Boolean(await getAdmin().catch(() => null));
}
