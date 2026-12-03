import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "@/lib/seo";

export const metadata: Metadata = { metadataBase: new URL(SITE()), title: { default: "My Site", template: "%s | My Site" } };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="site-h"><div className="wrap"><Link href="/">My Site</Link><Link href="/games">Games</Link><Link href="/blog">Blog</Link></div></header>
      {children}
    </body></html>
  );
}
