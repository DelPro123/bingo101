import Link from "next/link";
import { db } from "@/lib/db";
import { pageSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const generateMetadata = () => pageSeo("/", { title: "Games, promo codes and guides", description: "Browse games, grab promo codes and read our latest guides." });

export default async function Home() {
  const now = new Date();
  const [games, promos, posts] = await Promise.all([
    db.game.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.promoCode.findMany({ where: { active: true, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }, orderBy: { createdAt: "desc" }, take: 4 }),
    db.post.findMany({ where: { status: "published" }, orderBy: { publishedAt: "desc" }, take: 3 }),
  ]);
  return (
    <main><div className="wrap">
      <h1>Games, promo codes and guides</h1>
      <h2>Promo codes</h2>
      <div className="grid">{promos.map(p => <div className="promo" key={p.id}><b>{p.code}</b><div>{p.title}</div></div>)}</div>
      <h2 style={{ marginTop: 40 }}>Games</h2>
      <div className="grid">{games.map(g => <article className="card" key={g.id}><h3><Link href={`/games/${g.slug}`}>{g.name}</Link></h3><p>{g.provider}</p><a className="btn btn-y" href={`/go/${g.slug}`} rel="sponsored nofollow">Play now</a></article>)}</div>
      <h2 style={{ marginTop: 40 }}>Latest posts</h2>
      <div className="grid">{posts.map(p => <article className="card" key={p.id}><h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p></article>)}</div>
    </div></main>
  );
}
