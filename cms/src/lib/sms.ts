export function normalizePhone(raw: string) {
  const p = raw.replace(/[\s()-]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;
}
export async function sendSms(to: string, body: string) {
  if (process.env.SMS_PROVIDER === "twilio") {
    const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: tok, TWILIO_FROM: from } = process.env;
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: to, From: from!, Body: body }),
    });
    if (!res.ok) throw new Error("SMS failed: " + res.status);
    return;
  }
  console.log(`[SMS to ${to}] ${body}`); // dev only
}
