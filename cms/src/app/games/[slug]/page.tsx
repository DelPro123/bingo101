import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";

const get = (slug: string) => db.game.findFirst({ where: { slug, published: true }, include: { promos: { where: { active: true } } } });

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const g = await get(params.slug);
  if (!g) return {};
  return buildMetadata({ path: `/games/${g.slug}`, title: g.metaTitle || g.name, description: g.metaDescription || g.description?.slice(0, 160), image: g.ogImage || g.image });
}
export default async function Game({ params }: { params: { slug: string } }) {
  const g = await get(params.slug);
  if (!g) notFound();
  return (
    <main><div className="wrap prose">
      <h1>{g.name}</h1>{g.provider && <p>Provider: {g.provider}</p>}
      {g.image && <img src={g.image} alt={g.name} />}
      <p>{g.description}</p>
      {g.promos.map(p => <div className="promo" key={p.id} style={{ margin: "12px 0" }}><b>{p.code}</b> · {p.title}</div>)}
      <a className="btn btn-y" href={`/go/${g.slug}`} rel="sponsored nofollow">Play {g.name}</a>
    </div></main>
  );
}
