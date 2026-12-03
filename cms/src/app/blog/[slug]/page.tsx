import { notFound } from "next/navigation";
import { marked } from "marked";
import { db } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";

const get = (slug: string) => db.post.findFirst({ where: { slug, status: "published" } });

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await get(params.slug);
  if (!p) return {};
  return buildMetadata({ path: `/blog/${p.slug}`, title: p.metaTitle || p.title, description: p.metaDescription || p.excerpt, image: p.featuredImage });
}
export default async function Post({ params }: { params: { slug: string } }) {
  const p = await get(params.slug);
  if (!p) notFound();
  const html = await marked.parse(p.content); // content is written by trusted admins only
  return (
    <main><article className="wrap prose">
      <h1>{p.title}</h1>
      {p.publishedAt && <p><time dateTime={p.publishedAt.toISOString()}>{p.publishedAt.toLocaleDateString()}</time></p>}
      {p.featuredImage && <img src={p.featuredImage} alt="" />}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </article></main>
  );
}
