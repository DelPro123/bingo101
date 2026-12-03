import Link from "next/link";
import { db } from "@/lib/db";
import { pageSeo } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const generateMetadata = () => pageSeo("/blog", { title: "Blog", description: "Guides and news." });
export default async function Blog() {
  const posts = await db.post.findMany({ where: { status: "published" }, orderBy: { publishedAt: "desc" } });
  return <main><div className="wrap"><h1>Blog</h1><div className="grid">{posts.map(p => <article className="card" key={p.id}>{p.featuredImage && <img src={p.featuredImage} alt="" />}<h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p></article>)}</div></div></main>;
}
