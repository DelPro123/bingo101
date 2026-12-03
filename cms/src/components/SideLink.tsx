"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const on = href === "/admin" ? path === href : path.startsWith(href);
  return <Link href={href} className={on ? "on" : ""}>{children}</Link>;
}
