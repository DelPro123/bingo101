import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { resources } from "@/lib/resources";

export default async function Dashboard() {
  const me = await requireAdmin();
  const items = await Promise.all(Object.values(resources).map(async r => ({ r, n: await (db as any)[r.model].count() })));
  return (
    <>
      <div className="bar">
        <div><h1>Welcome back{me.name ? `, ${me.name}` : ""}</h1><p className="sub" style={{ margin: 0 }}>Here is what is on your site.</p></div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-o" href="/admin/promos/new">New promo</Link>
          <Link className="btn btn-g" href="/admin/posts/new">New post</Link>
        </div>
      </div>
      <div className="grid" style={{ marginTop: 24 }}>
        {items.map(({ r, n }) => (
          <Link key={r.key} href={`/admin/${r.key}`} className="card">
            <h3>{r.title}</h3><p className="n">{n}</p><span className="go">Manage →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
