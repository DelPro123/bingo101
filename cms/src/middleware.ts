import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const cache = new Map<string, { to: string | null; status: number; exp: number }>();

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1. Protect the admin panel
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const t = req.cookies.get("cms_session")?.value;
    try {
      if (!t) throw new Error();
      await jwtVerify(t, new TextEncoder().encode(process.env.SESSION_SECRET!));
    } catch {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  // 2. Database-driven redirects (cached for 60s per instance)
  const hit = cache.get(pathname);
  let r = hit && hit.exp > Date.now() ? hit : undefined;
  if (!r) {
    try {
      const res = await fetch(`${req.nextUrl.origin}/api/redirect?path=${encodeURIComponent(pathname)}`, { headers: { "x-internal-key": process.env.SESSION_SECRET! } });
      const j = await res.json();
      r = { to: j.to, status: j.status ?? 301, exp: Date.now() + 60_000 };
      cache.set(pathname, r);
    } catch { return NextResponse.next(); }
  }
  if (r.to) {
    const url = /^https?:\/\//.test(r.to) ? r.to : new URL(r.to + search, req.url).toString();
    return NextResponse.redirect(url, r.status);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|sitemap.xml|robots.txt|uploads).*)"] };
