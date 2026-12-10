import { PageHeader, Metric } from "@/components/admin/kit";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibros } from "@/lib/libros/catalog";
import { readVisits } from "@/lib/libros/visitas";
import { summarize, type Counts } from "@/lib/libros/visitas-core";

export const metadata = { title: "Biblioteca de libros" };
export const dynamic = "force-dynamic";

const when = (seconds: number) => new Date(seconds * 1000).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" });
const day = (key: string) => new Date(`${key}T12:00:00-05:00`).toLocaleDateString("es-CO", { timeZone: "America/Bogota", weekday: "short", day: "numeric", month: "short" });
const currentTime = () => Date.now();
const share = (part: number, total: number) => (total ? `${Math.round((part / total) * 100)} %` : "–");

export default async function LibrosVisitasPage() {
  await requireAdmin();
  const [books, visits] = await Promise.all([listLibros(), readVisits()]);
  const summary = summarize(visits, currentTime());
  const titles = new Map(books.map((book) => [book.slug, book.titulo]));
  const rows: Array<{ libro: string } & Counts> = [...summary.porLibro];
  for (const book of books) if (!rows.some((row) => row.libro === book.slug)) rows.push({ libro: book.slug, aperturas: 0, navegadores: 0, escuchas: 0, completas: 0 });
  const peak = Math.max(1, ...summary.porDia.map((item) => item.aperturas));
  return <>
    <PageHeader title="Biblioteca de libros" description="Quién entró a /libros-robotica, qué libros abrió y cuántos escucharon la introducción narrada." />
    <section className="adm-metrics adm-metrics-4">
      <Metric label="Aperturas hoy" value={summary.hoy.aperturas} hint={`${summary.hoy.navegadores} navegadores`} />
      <Metric label="Últimos 7 días" value={summary.semana.aperturas} hint={`${summary.semana.navegadores} navegadores`} />
      <Metric label="Últimos 30 días" value={summary.mes.aperturas} hint={`${summary.mes.navegadores} navegadores`} />
      <Metric label="Escucharon la introducción (30 d)" value={summary.mes.escuchas} hint={`${share(summary.mes.escuchas, summary.mes.aperturas)} de las aperturas · ${summary.mes.completas} la terminaron`} />
    </section>
    <section className="panel adm-section">
      <div className="panel-header"><h2>Por libro</h2><span>Últimos 30 días</span></div>
      <table className="admin-table adm-table">
        <thead><tr><th>Libro</th><th>Aperturas</th><th>Navegadores</th><th>Escucharon</th><th>Terminaron</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.libro}><td>{titles.get(row.libro) ?? row.libro}</td><td>{row.aperturas}</td><td>{row.navegadores}</td><td>{row.escuchas}</td><td>{row.completas}</td></tr>)}</tbody>
      </table>
    </section>
    <section className="panel adm-section">
      <div className="panel-header"><h2>Por día</h2><span>Últimos 14 días (hora de Colombia)</span></div>
      <table className="admin-table adm-table">
        <thead><tr><th>Día</th><th>Aperturas</th><th>Navegadores</th><th /></tr></thead>
        <tbody>{summary.porDia.map((item) => <tr key={item.dia}><td>{day(item.dia)}</td><td>{item.aperturas}</td><td>{item.navegadores}</td><td><span style={{ display: "block", height: 8, width: `${Math.round((item.aperturas / peak) * 100)}%`, minWidth: item.aperturas ? 4 : 0, borderRadius: 4, background: "var(--signal-cyan, #17a2b8)" }} /></td></tr>)}</tbody>
      </table>
    </section>
    <section className="panel adm-section">
      <p className="adm-muted">{summary.ultima ? <>Última entrada: <strong>{when(summary.ultima)}</strong>. </> : "Todavía no hay entradas registradas. "}Se cuentan <strong>navegadores</strong>, no personas: quien entra desde otro equipo o borra sus cookies cuenta de nuevo, y varias personas en un mismo equipo cuentan como una. No se guarda ninguna dirección IP ni dato personal. Las visitas del equipo con sesión del panel no se suman a estas cifras{summary.equipo ? ` (${summary.equipo} en los últimos 30 días)` : ""}. Los eventos se guardan en la carpeta privada de datos (<code>libros-robotica/visitas.ndjson</code>).</p>
    </section>
  </>;
}
