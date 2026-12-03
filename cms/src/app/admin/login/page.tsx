"use client";
import { useState } from "react";
import "../admin.css";

export default function Login() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(url: string, body: object) {
    setBusy(true); setErr("");
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(j.error || "Something went wrong"); return false; }
    return true;
  }
  return (
    <div className="cover"><div className="login">
      <h2>Admin sign in</h2>
      {step === "phone" ? (
        <form className="f" style={{ border: 0, padding: 0 }} onSubmit={async e => { e.preventDefault(); if (await post("/api/auth/request-otp", { phone })) setStep("code"); }}>
          <label>Phone number<input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+639171234567" required autoFocus /></label>
          <button className="btn btn-g" disabled={busy}>Send code</button>
        </form>
      ) : (
        <form className="f" style={{ border: 0, padding: 0 }} onSubmit={async e => { e.preventDefault(); if (await post("/api/auth/verify-otp", { phone, code })) location.href = "/admin"; }}>
          <label>6-digit code sent to {phone}<input type="text" inputMode="numeric" maxLength={6} value={code} onChange={e => setCode(e.target.value)} required autoFocus autoComplete="one-time-code" /></label>
          <button className="btn btn-g" disabled={busy}>Sign in</button>
          <button type="button" className="btn btn-o" onClick={() => { setStep("phone"); setCode(""); setErr(""); }}>Use another number</button>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div></div>
  );
}
