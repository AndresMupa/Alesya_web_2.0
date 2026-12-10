import "server-only";
import { createHmac } from "node:crypto";
import { appendFile, mkdir, open, stat } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { getAdmin } from "@/lib/admin-auth";
import { librosDirectory } from "@/lib/libros/catalog";
import { LIBROS_COOKIE } from "@/lib/libros/access";
import { parseVisits, type Visit, type VisitEvent } from "@/lib/libros/visitas-core";

const visitsFile = () => path.join(/* turbopackIgnore: true */ librosDirectory(), "visitas.ndjson");
const MAX_BYTES = 20 * 1024 * 1024;   // tope del archivo: ~250.000 eventos
const READ_BYTES = 4 * 1024 * 1024;   // al leer se toma solo el final (lo más reciente)

/** Huella corta del navegador: sale de la cookie de acceso con el secreto del servidor; no se puede revertir a la cookie ni a una persona. */
async function fingerprint() {
  const token = (await cookies()).get(LIBROS_COOKIE)?.value;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!token || !secret) return null;
  return createHmac("sha256", secret).update(`libros-visita-v1:${token}`).digest("base64url").slice(0, 12);
}

/** Anota un evento de quien está viendo la biblioteca. Nunca lanza: un fallo al contar no debe estorbar la lectura. */
export async function recordVisit(book: string, event: VisitEvent) {
  try {
    const team = Boolean(await getAdmin().catch(() => null));
    const v = team ? "equipo" : await fingerprint();
    if (!v) return;
    const file = visitsFile();
    await mkdir(path.dirname(file), { recursive: true });
    const size = await stat(file).then((info) => info.size).catch(() => 0);
    if (size > MAX_BYTES) { console.error("libros_visitas_full"); return; }
    const visit: Visit = { t: Math.floor(Date.now() / 1000), l: book, e: event, v, ...(team ? { x: 1 as const } : {}) };
    await appendFile(file, `${JSON.stringify(visit)}\n`, "utf8");
  } catch (error) { console.error("libros_visita_failed", error); }
}

/** Los eventos más recientes del archivo (últimos 4 MB). */
export async function readVisits(): Promise<Visit[]> {
  try {
    const handle = await open(/* turbopackIgnore: true */ visitsFile(), "r");
    try {
      const { size } = await handle.stat();
      const length = Math.min(size, READ_BYTES);
      const buffer = Buffer.alloc(length);
      await handle.read(buffer, 0, length, size - length);
      return parseVisits(buffer.toString("utf8"));
    } finally { await handle.close(); }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("libros_visitas_read_failed", error);
    return [];
  }
}
