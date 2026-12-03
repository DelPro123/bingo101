import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { resources } from "@/lib/resources";
import { deleteRecord } from "@/lib/actions";

const show = (v: unknown) => v instanceof Date ? v.toLocaleDateString() : typeof v === "boolean" ? (v ? "Yes" : "No") : v == null || v === "" ? "–" : String(v);

export default async function List({ params }: { params: { resource: string } }) {
  const r = resources[params.resource];
  if (!r) notFound();
  const rows: any[] = await (db as any)[r.model].findMany({ orderBy: r.order });
  const cols = r.fields.filter(f => f.list);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>{r.title}</h1><Link className="btn btn-g" href={`/admin/${r.key}/new`}>Add new</Link>
      </div>
      <table>
        <thead><tr>{cols.map(c => <th key={c.name}>{c.label}</th>)}<th /></tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              {cols.map((c, i) => <td key={c.name}>{i === 0 ? <Link href={`/admin/${r.key}/${row.id}`}>{show(row[c.name])}</Link> : show(row[c.name])}</td>)}
              <td style={{ textAlign: "right" }}>
                <form action={deleteRecord.bind(null, r.key, row.id)}><button className="btn btn-o" style={{ padding: "4px 10px" }}>Delete</button></form>
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={cols.length + 1}>Nothing here yet. Add the first one.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
