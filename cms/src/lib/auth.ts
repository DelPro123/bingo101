import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

export const COOKIE = "cms_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET!);

export async function createSession(uid: string) {
  const token = await new SignJWT({ uid }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function getSessionUid() {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key())).payload.uid as string; } catch { return null; }
}
export async function requireAdmin() {
  const uid = await getSessionUid();
  const user = uid ? await db.adminUser.findUnique({ where: { id: uid } }) : null;
  if (!user || !user.active) redirect("/admin/login");
  return user;
}
