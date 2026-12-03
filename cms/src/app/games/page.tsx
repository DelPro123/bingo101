import Link from "next/link";
import { db } from "@/lib/db";
import { pageSeo } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const generateMetadata = () => pageSeo("/games", { title: "All games", description: "Every game we cover." });
export default async function Games() {
  const games = await db.game.findMany({ where: { published: true }, orderBy: { name: "asc" } });
  return <main><div className="wrap"><h1>All games</h1><div className="grid">{games.map(g => <article className="card" key={g.id}><h3><Link href={`/games/${g.slug}`}>{g.name}</Link></h3><p>{g.provider}</p></article>)}</div></div></main>;
}
