import "../admin.css";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import SideLink from "@/components/SideLink";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

const groups = [
  { title: "Content", items: [["games", "Games"], ["promos", "Promo codes"], ["posts", "Blog posts"]] },
  { title: "Search & traffic", items: [["seo", "SEO pages"], ["redirects", "Redirects"]] },
  { title: "Settings", items: [["admins", "Admin users"]] },
];

export default async function Panel({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  return (
    <div className="cover"><div className="adm">
      <nav className="side" aria-label="Admin">
        <div className="brand"><i>C</i><b>Bingo101 Dashboard</b></div>
        <SideLink href="/admin">Dashboard</SideLink>
        {groups.map(g => (
          <div key={g.title} style={{ display: "contents" }}>
            <span className="grp">{g.title}</span>
            {g.items.map(([k, label]) => <SideLink key={k} href={`/admin/${k}`}>{label}</SideLink>)}
          </div>
        ))}
        <span className="grp">Site</span>
        <Link href="/" target="_blank">View site ↗</Link>
        <Link href="/sitemap.xml" target="_blank">Sitemap ↗</Link>
        <div className="me">{me.name || me.phone}<LogoutButton /></div>
      </nav>
      <div className="adm-main">{children}</div>
    </div></div>
  );
}
