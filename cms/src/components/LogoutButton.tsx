"use client";
export default function LogoutButton() {
  return <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/admin/login"; }}>Sign out</button>;
}
