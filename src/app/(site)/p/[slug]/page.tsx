import Link from "next/link";
import { notFound } from "next/navigation";
import { Buy } from "@/components/buy";
import { ProductCard, StockBadge } from "@/components/product-card";
import { categories, content, productBySlug, search } from "@/lib/db";
import { media, price, tel, whatsapp } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: productBySlug((await params).slug)?.name };
}

export default async function Page({ params }: Props) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const c = content();
  const catSlug = categories().find((k) => k.id === p.category_id)?.slug;
  const related = search({ cat: catSlug }).filter((x) => x.id !== p.id).slice(0, 4);
  return (
    <div className="wrap">
      <p className="crumbs"><Link href="/shop">Shop</Link> / <Link href={`/shop?cat=${catSlug}`}>{p.category}</Link></p>
      <div className="detail">
        <div className="detail-image">{p.image && <img src={media(p.image)} alt={p.name} />}</div>
        <div className="info">
          {p.brand && <p className="eyebrow">{p.brand}</p>}
          <h1>{p.name}</h1>
          <p className="detail-price">{price(p.price)}</p>
          <StockBadge stock={p.stock} />
          {p.description && <p>{p.description}</p>}
          {p.price != null && p.stock !== "out" && <Buy id={p.id} />}
          <div className="actions">
            <a className="btn" target="_blank" rel="noopener" href={whatsapp(c.whatsapp, `Hello, is the ${p.name} available?`)}>Ask on WhatsApp</a>
            <a className="btn" href={tel(c.phone)}>Call the shop</a>
          </div>
          <dl className="facts">
            <dt>Category</dt><dd>{p.category}</dd>
            {p.price != null && <><dt>Payment</dt><dd>Cash on delivery</dd></>}
            <dt>Shop</dt><dd>{c.address}</dd>
          </dl>
        </div>
      </div>
      {related.length > 0 && (
        <section className="block">
          <div className="section-head"><h2>More {p.category.toLowerCase()}</h2></div>
          <div className="products">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </div>
  );
}
