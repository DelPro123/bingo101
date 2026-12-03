import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { resources } from "@/lib/resources";
import { saveRecord } from "@/lib/actions";

export default async function Edit({ params }: { params: { resource: string; id: string } }) {
  const r = resources[params.resource];
  if (!r) notFound();
  const rec: any = params.id === "new" ? {} : await (db as any)[r.model].findUnique({ where: { id: params.id } });
  if (!rec) notFound();
  const games = r.fields.some(f => f.rel === "game") ? await db.game.findMany({ orderBy: { name: "asc" } }) : [];
  const isNew = params.id === "new";

  return (
    <>
      <h1>{isNew ? "New" : "Edit"} · {r.title}</h1>
      <form className="f" action={saveRecord.bind(null, r.key, params.id)}>
        {r.fields.map(f => {
          const v = rec[f.name] ?? (isNew ? f.def : undefined);
          const help = f.help && <small>{f.help}</small>;
          if (f.type === "bool") return <label key={f.name} className="chk"><input type="checkbox" name={f.name} defaultChecked={!!v} /> {f.label}</label>;
          if (f.type === "textarea") return <label key={f.name}>{f.label}{help}<textarea name={f.name} defaultValue={v ?? ""} required={f.required} rows={f.name === "content" ? 16 : 4} /></label>;
          if (f.type === "select") return <label key={f.name}>{f.label}<select name={f.name} defaultValue={String(v ?? f.options![0])}>{f.options!.map(o => <option key={o}>{o}</option>)}</select></label>;
          if (f.type === "relation") return <label key={f.name}>{f.label}<select name={f.name} defaultValue={v ?? ""}><option value="">None</option>{games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>;
          if (f.type === "datetime") return <label key={f.name}>{f.label}<input type="datetime-local" name={f.name} defaultValue={v ? new Date(v).toISOString().slice(0, 16) : ""} /></label>;
          return <label key={f.name}>{f.label}{help}<input type={f.type === "url" ? "url" : f.type === "number" ? "number" : "text"} name={f.name} defaultValue={v ?? ""} required={f.required} /></label>;
        })}
        <div style={{ display: "flex", gap: 10 }}><button className="btn btn-g">Save</button><Link className="btn btn-o" href={`/admin/${r.key}`}>Cancel</Link></div>
      </form>
    </>
  );
}
