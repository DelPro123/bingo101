import type { Metadata } from "next";
import { db } from "./db";
export const SITE = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");

type In = { title?: string | null; description?: string | null; image?: string | null; path: string; noindex?: boolean };
export function buildMetadata({ title, description, image, path, noindex }: In): Metadata {
  return {
    title: title || undefined,
    description: description || undefined,
    alternates: { canonical: SITE() + path },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: { title: title || undefined, description: description || undefined, url: SITE() + path, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: title || undefined, description: description || undefined, images: image ? [image] : undefined },
  };
}
/** Custom SEO for a path (admin > SEO pages) overrides the fallback. */
export async function pageSeo(path: string, fallback: Omit<In, "path">): Promise<Metadata> {
  const s = await db.seoPage.findUnique({ where: { path } });
  return buildMetadata({
    path,
    title: s?.metaTitle || fallback.title,
    description: s?.metaDescription || fallback.description,
    image: s?.featuredImage || fallback.image,
    noindex: s?.noindex,
  });
}
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
