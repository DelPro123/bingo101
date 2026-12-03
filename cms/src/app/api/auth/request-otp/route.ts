import { NextResponse } from "next/server";
import { createHash, randomInt } from "crypto";
import { db } from "@/lib/db";
import { normalizePhone, sendSms } from "@/lib/sms";

const hashCode = (phone: string, code: string) =>
  createHash("sha256").update(`${phone}:${code}:${process.env.SESSION_SECRET}`).digest("hex");

export async function POST(req: Request) {
  const { phone: raw } = await req.json().catch(() => ({}));
  const phone = normalizePhone(String(raw || ""));
  if (!phone) return NextResponse.json({ error: "Enter your phone with country code, like +639171234567" }, { status: 400 });

  const recent = await db.otpCode.count({ where: { phone, createdAt: { gt: new Date(Date.now() - 10 * 60_000) } } });
 if (process.env.NODE_ENV === "production" && recent >= 3) return NextResponse.json({ error: "Too many codes requested. Try again in 10 minutes." }, { status: 429 });

  // Same response whether or not the number is an admin, so numbers can't be probed.
  const admin = await db.adminUser.findUnique({ where: { phone } });
  if (admin?.active) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await db.otpCode.create({ data: { phone, codeHash: hashCode(phone, code), expiresAt: new Date(Date.now() + 5 * 60_000) } });
    await sendSms(phone, `Your admin login code is ${code}. It expires in 5 minutes.`);
  } else {
    await db.otpCode.create({ data: { phone, codeHash: "-", expiresAt: new Date() } }); // keeps rate limit consistent
  }
  return NextResponse.json({ ok: true });
}
