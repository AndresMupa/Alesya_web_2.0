/** Avisa al servidor que se abrió un libro, se escuchó su introducción o se terminó. Falla en silencio: contar nunca debe estorbar. */
export function registrarVisita(libro: string, evento: "abrir" | "audio" | "fin") {
  try {
    void fetch("/api/libros/visita", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ libro, evento }), keepalive: true }).catch(() => undefined);
  } catch { /* sin conteo */ }
}
