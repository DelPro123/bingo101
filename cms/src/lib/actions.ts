"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { requireAdmin } from "./auth";
import { resources } from "./resources";
import { slugify } from "./seo";
import { normalizePhone } from "./sms";

const model = (m: string) => (db as any)[m];

export async function saveRecord(key: string, id: string, fd: FormData) {
  const me = await requireAdmin();
  const r = resources[key];
  if (!r) throw new Error("Unknown resource");
  const data: Record<string, any> = {};
  for (const f of r.fields) {
    const v = fd.get(f.name);
    const s = v == null ? "" : String(v).trim();
    if (f.type === "bool") data[f.name] = v === "on";
    else if (f.type === "number") data[f.name] = s === "" ? Number(f.def ?? 0) : Number(s);
    else if (f.name === "statusCode") data[f.name] = Number(s || f.def);
    else if (f.type === "datetime") data[f.name] = s ? new Date(s) : null;
    else data[f.name] = s === "" ? (f.required ? "" : null) : s;
  }
  if (r.slugFrom) data.slug = slugify(data.slug || data[r.slugFrom]);
  if (key === "admins") {
    const p = normalizePhone(data.phone);
    if (!p) throw new Error("Phone must be in +countrycode format");
    data.phone = p;
    if (id === me.id && !data.active) data.active = true; // never lock yourself out
  }
  if (key === "redirects" && !data.fromPath.startsWith("/")) data.fromPath = "/" + data.fromPath;
  if (key === "posts" && data.status === "published" && !(id !== "new" && (await db.post.findUnique({ where: { id } }))?.publishedAt)) data.publishedAt = new Date();
  if (id === "new") await model(r.model).create({ data });
  else await model(r.model).update({ where: { id }, data });
  revalidatePath("/", "layout");
  redirect(`/admin/${key}`);
}

export async function deleteRecord(key: string, id: string) {
  const me = await requireAdmin();
  const r = resources[key];
  if (!r || (key === "admins" && id === me.id)) return;
  await model(r.model).delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(`/admin/${key}`);
}
