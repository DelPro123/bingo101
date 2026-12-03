export type Field = {
  name: string; label: string; help?: string; required?: boolean; list?: boolean; def?: string | number | boolean;
  type: "text" | "textarea" | "url" | "bool" | "number" | "datetime" | "select" | "relation";
  options?: string[]; rel?: "game";
};
export type Resource = { key: string; model: string; title: string; slugFrom?: string; fields: Field[]; order: object };

const seo: Field[] = [
  { name: "metaTitle", label: "Meta title", help: "Aim for under 60 characters" , type: "text" },
  { name: "metaDescription", label: "Meta description", help: "Aim for 120–160 characters", type: "textarea" },
];

export const resources: Record<string, Resource> = {
  games: { key: "games", model: "game", title: "Games", slugFrom: "name", order: { createdAt: "desc" }, fields: [
    { name: "name", label: "Game name", type: "text", required: true, list: true },
    { name: "slug", label: "Slug", type: "text", help: "Leave empty to generate from the name" },
    { name: "provider", label: "Provider", type: "text", list: true },
    { name: "affiliateLink", label: "Affiliate link", type: "url", required: true, help: "Visitors reach it through /go/<slug>" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image URL", type: "url" },
    { name: "published", label: "Published", type: "bool", def: true, list: true },
    ...seo,
    { name: "ogImage", label: "Social image URL", type: "url" },
  ]},
  promos: { key: "promos", model: "promoCode", title: "Promo codes", order: { createdAt: "desc" }, fields: [
    { name: "code", label: "Code", type: "text", required: true, list: true },
    { name: "title", label: "Title", type: "text", required: true, list: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "gameId", label: "Game", type: "relation", rel: "game" },
    { name: "expiresAt", label: "Expires", type: "datetime", list: true },
    { name: "active", label: "Active", type: "bool", def: true, list: true },
  ]},
  posts: { key: "posts", model: "post", title: "Blog posts", slugFrom: "title", order: { createdAt: "desc" }, fields: [
    { name: "title", label: "Title", type: "text", required: true, list: true },
    { name: "slug", label: "Slug", type: "text", help: "Leave empty to generate from the title" },
    { name: "status", label: "Status", type: "select", options: ["draft", "published"], def: "draft", list: true },
    { name: "excerpt", label: "Excerpt", type: "textarea" },
    { name: "content", label: "Content (Markdown)", type: "textarea", required: true },
    { name: "featuredImage", label: "Featured image URL", type: "url" },
    ...seo,
  ]},
  seo: { key: "seo", model: "seoPage", title: "SEO pages", order: { path: "asc" }, fields: [
    { name: "path", label: "Path", type: "text", required: true, list: true, help: "Example: / or /blog or /games" },
    ...seo.map(f => ({ ...f, list: f.name === "metaTitle" })),
    { name: "featuredImage", label: "Featured image URL", type: "url" },
    { name: "noindex", label: "Hide from search engines", type: "bool", list: true },
  ]},
  redirects: { key: "redirects", model: "redirect", title: "Redirects", order: { fromPath: "asc" }, fields: [
    { name: "fromPath", label: "From path", type: "text", required: true, list: true, help: "Example: /old-page" },
    { name: "toPath", label: "To (path or full URL)", type: "text", required: true, list: true },
    { name: "statusCode", label: "Type", type: "select", options: ["301", "302", "307", "308"], def: "301", list: true },
    { name: "hits", label: "Hits", type: "number", def: 0, list: true },
  ]},
  admins: { key: "admins", model: "adminUser", title: "Admin users", order: { createdAt: "asc" }, fields: [
    { name: "phone", label: "Phone (+country code)", type: "text", required: true, list: true },
    { name: "name", label: "Name", type: "text", list: true },
    { name: "active", label: "Active", type: "bool", def: true, list: true },
  ]},
};
