import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Called by middleware only (Prisma can't run on the edge runtime).
export async function GET(req: Request) {
  if (req.headers.get("x-internal-key") !== process.env.SESSION_SECRET) return new NextResponse(null, { status: 403 });
  const path = new URL(req.url).searchParams.get("path") || "";
  const r = await db.redirect.findUnique({ where: { fromPath: path } });
  if (r) await db.redirect.update({ where: { id: r.id }, data: { hits: { increment: 1 } } }).catch(() => {});
  return NextResponse.json(r ? { to: r.toPath, status: r.statusCode } : { to: null });
}
