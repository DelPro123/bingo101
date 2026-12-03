import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE } from "@/lib/seo";
export const dynamic = "force-dynamic";

// Served as XML at /sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [games, posts, hidden] = await Promise.all([
    db.game.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.post.findMany({ where: { status: "published" }, select: { slug: true, updatedAt: true } }),
    db.seoPage.findMany({ where: { noindex: true }, select: { path: true } }),
  ]);
  const skip = new Set(hidden.map(h => h.path));
  const base = SITE();
  const entries: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/games`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/blog`, changeFrequency: "daily", priority: 0.8 },
    ...games.map(g => ({ url: `${base}/games/${g.slug}`, lastModified: g.updatedAt, priority: 0.7 })),
    ...posts.map(p => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
  return entries.filter(e => !skip.has(e.url.replace(base, "") || "/"));
}
