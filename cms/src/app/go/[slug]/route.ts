import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Affiliate links go through here so you can change them in one place and count clicks.
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const g = await db.game.findUnique({ where: { slug: params.slug } });
  if (!g) return NextResponse.redirect(new URL("/games", req.url));
  await db.game.update({ where: { id: g.id }, data: { clicks: { increment: 1 } } }).catch(() => {});
  const res = NextResponse.redirect(g.affiliateLink, 302);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
