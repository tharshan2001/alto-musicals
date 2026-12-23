import { Catalog } from "@/components/catalog";
import { isStatic } from "@/lib/static";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, search } from "@/lib/db";

export const metadata = { title: "Shop instruments" };

/** The Pages build has no server to search or sort with: tabs only. */
function StaticShop() {
  const all = search({});
  const shown = new Set(all.map((p) => p.category_id));
  return (
    <div className="wrap" style={{ paddingTop: 32 }}>
      <Catalog
        head={<h2>All instruments</h2>}
        tabs={categories().filter((k) => shown.has(k.id)).map(({ id, name }) => ({ id, name }))}
        items={all.map((p) => ({ id: p.id, category: p.category_id, card: <ProductCard p={p} /> }))}
      />
    </div>
  );
}

type Params = Promise<{ [k: string]: string | string[] | undefined }>;

export default async function Shop({ searchParams }: { searchParams: Params }) {
  if (isStatic) return <StaticShop />;
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const q = one("q")?.trim().slice(0, 80);
  const cat = one("cat");
  const max = Number(one("max")) || undefined;
  const sort = one("sort");
  const cats = categories();
  const found = search({ q, cat, max });
  if (sort === "low" || sort === "high") {
    const dir = sort === "low" ? 1 : -1; // products without a price go last either way
    found.sort((a, b) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir));
  }

  const url = (params: Record<string, string | number | undefined>) => {
    const s = new URLSearchParams(Object.entries(params).flatMap(([k, v]) => (v ? [[k, String(v)]] : []))).toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const chip = (label: string, href: string, on: boolean) => (
    <Link key={label} href={href} className={on ? "chip on" : "chip"} aria-current={on ? "page" : undefined}>{label}</Link>
  );
  const title = q ? `Results for “${q}”` : cats.find((k) => k.slug === cat)?.name ?? (max ? "Under Rs. 20,000" : "All instruments");

  return (
    <div className="wrap shop">
      <aside aria-label="Filter">
        <form className="search" action="/shop" role="search">
          <input name="q" defaultValue={q} placeholder="Search instruments" aria-label="Search instruments" />
        </form>
        <div className="filters">
          {chip("All instruments", "/shop", !q && !cat && !max)}
          {cats.map((k) => chip(k.name, url({ cat: k.slug, sort }), cat === k.slug))}
          {chip("Under Rs. 20,000", url({ max: 20000, sort }), max === 20000)}
        </div>
      </aside>
      <div>
        <div className="section-head">
          <div><h2>{title}</h2><p>{found.length} instrument{found.length === 1 ? "" : "s"}</p></div>
          <div className="actions">
            {chip("Recommended", url({ q, cat, max }), !sort)}
            {chip("Price: low", url({ q, cat, max, sort: "low" }), sort === "low")}
            {chip("Price: high", url({ q, cat, max, sort: "high" }), sort === "high")}
          </div>
        </div>
        {found.length
          ? <div className="products">{found.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <p className="empty">Nothing listed here yet. Message us on WhatsApp and ask.</p>}
      </div>
    </div>
  );
}
