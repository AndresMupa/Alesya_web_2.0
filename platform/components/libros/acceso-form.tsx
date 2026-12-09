"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut } from "lucide-react";

/** Formulario de la clave de la biblioteca privada de Robótica. Al acertar, recarga la página con el catálogo. */
export function LibrosAccesoForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clave = String(new FormData(event.currentTarget).get("clave") ?? "");
    if (!clave) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/libros/acceso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clave }) });
      if (response.ok) { router.refresh(); return; }
      const body = await response.json().catch(() => null) as { message?: string } | null;
      setError(body?.message ?? "No pudimos validar la clave. Inténtalo de nuevo.");
    } catch { setError("Sin conexión. Revisa tu internet e inténtalo de nuevo."); }
    setBusy(false);
  }

  return <form className="libros-form" onSubmit={submit}>
    <label htmlFor="libros-clave">Clave de acceso</label>
    <input id="libros-clave" name="clave" type="password" autoComplete="current-password" autoFocus required maxLength={256} aria-invalid={Boolean(error)} aria-describedby={error ? "libros-error" : undefined} />
    {error && <p id="libros-error" className="libros-error" role="alert">{error}</p>}
    <button type="submit" className="button button-dark" disabled={busy}><KeyRound size={17} aria-hidden="true" /> {busy ? "Validando…" : "Entrar"}</button>
  </form>;
}

/** Cierra el acceso en este navegador (computadores compartidos). */
export function LibrosSalirButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function salir() {
    setBusy(true);
    await fetch("/api/libros/acceso", { method: "DELETE" }).catch(() => undefined);
    router.refresh();
  }
  return <button type="button" className="libros-salir" onClick={salir} disabled={busy}><LogOut size={15} aria-hidden="true" /> Cerrar acceso en este equipo</button>;
}
