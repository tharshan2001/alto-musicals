import { base, isStatic } from "@/lib/static";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { CartDrawer } from "@/components/cart-link";
import { cartItems, categories, content } from "@/lib/db";
import { tel } from "@/lib/format";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = content();
  const links = [["/#instruments", "Instruments"], ...(c.workshop_title ? [["/#workshop", "Workshop"]] : []), ["/shop", "Shop"], ["/#visit", "Visit us"]];
  return (
    <>
      <header className="site">
        <div className="bar wrap">
          <Link href="/" aria-label="Alto Musicals, home"><Brand /></Link>
          <nav className="desk" aria-label="Main">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <div className="bar-end">
            <CartDrawer items={cartItems()} phone={c.whatsapp} />
            <details className="menu">
              <summary aria-label="Menu">☰</summary>
              {/* plain links: a full load closes the menu */}
              <ul>
                {links.map(([href, label]) => <li key={href}><a href={base + href}>{label}</a></li>)}
                {!isStatic && categories().map((k) => <li key={k.id}><a href={`/shop?cat=${k.slug}`}>{k.name}</a></li>)}
                <li><a href={tel(c.phone)}>Call {c.phone}</a></li>
              </ul>
            </details>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap foot">
          <p><b>Alto <em>Musicals</em></b> · {c.address} · <a href={tel(c.phone)}>{c.phone}</a></p>
          <p>© {new Date().getFullYear()} Alto Musicals</p>
        </div>
      </footer>
    </>
  );
}
