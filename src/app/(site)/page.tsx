import { isStatic } from "@/lib/static";
import Link from "next/link";
import { Catalog } from "@/components/catalog";
import { ProductCard } from "@/components/product-card";
import { Visit } from "@/components/visit";
import { Workshop } from "@/components/workshop";
import { categories, content, featured } from "@/lib/db";
import { media } from "@/lib/format";

type Params = Promise<{ [k: string]: string | string[] | undefined }>;

export default async function Home({ searchParams }: { searchParams: Params }) {
  const { topic } = isStatic ? ({} as Awaited<Params>) : await searchParams;
  const c = content();
  const products = featured();
  const photos = [1, 2, 3].map((n) => c[`hero${n}_image`]).filter(Boolean);
  const shown = new Set(products.map((p) => p.category_id));
  const stats = [1, 2, 3].filter((n) => c[`stat${n}_value`]);
  return (
    <>
      <section className="band white hero-band">
        <div className="wrap hero">
          <div>
            {c.hero_badge && <p className="badge-pill">{c.hero_badge}</p>}
            <h1>{c.hero_title} {c.hero_accent && <em>{c.hero_accent}</em>}</h1>
            <p className="lead">{c.hero_text}</p>
            <div className="actions">
              <Link className="btn red big" href="/#instruments">{c.hero_button}</Link>
              {c.workshop_title && <Link className="btn big" href="/#workshop">{c.workshop_button}</Link>}
            </div>
            {stats.length > 0 && (
              <dl className="stats">
                {stats.map((n) => <div key={n}><dt>{c[`stat${n}_value`]}</dt><dd>{c[`stat${n}_label`]}</dd></div>)}
              </dl>
            )}
          </div>
          {photos.length > 0 && (
            <div className={`gallery n${photos.length}`}>
              {photos.map((id) => <img key={id} src={media(id)} alt="" />)}
            </div>
          )}
        </div>
      </section>

      <section className="band" id="instruments">
        <div className="wrap">
          <Catalog
            head={<div><p className="eyebrow">Catalogue</p><h2>{c.catalog_title}</h2><p>{c.catalog_text}</p></div>}
            tabs={categories().filter((k) => shown.has(k.id)).map(({ id, name }) => ({ id, name }))}
            items={products.map((p) => ({ id: p.id, category: p.category_id, card: <ProductCard p={p} /> }))}
          />
          <p className="more"><Link className="btn" href="/shop">See all instruments</Link></p>
        </div>
      </section>

      <Workshop c={c} />
      <Visit c={c} topic={typeof topic === "string" ? topic : undefined} />
    </>
  );
}
