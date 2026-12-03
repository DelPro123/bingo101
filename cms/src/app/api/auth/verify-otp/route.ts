import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/sms";
import { createHash } from "crypto";

const hash = (phone: string, code: string) => createHash("sha256").update(`${phone}:${code}:${process.env.SESSION_SECRET}`).digest("hex");

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const phone = normalizePhone(String(body.phone || ""));
  const code = String(body.code || "").trim();
  const fail = NextResponse.json({ error: "That code is wrong or expired. Request a new one." }, { status: 401 });
  if (!phone || !/^\d{6}$/.test(code)) return fail;

  const otp = await db.otpCode.findFirst({ where: { phone, used: false, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.attempts >= 5) return fail;
  await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });

  const a = Buffer.from(otp.codeHash), b = Buffer.from(hash(phone, code));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return fail;

  const admin = await db.adminUser.findUnique({ where: { phone } });
  if (!admin?.active) return fail;
  await db.otpCode.update({ where: { id: otp.id }, data: { used: true } });
  await createSession(admin.id);
  return NextResponse.json({ ok: true });
}
