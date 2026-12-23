import Link from "next/link";
import type { Product, Stock } from "@/lib/db";
import { media, price } from "@/lib/format";
import { AddButton } from "./buy";

const labels = { in: "In stock", low: "Low stock", out: "Out of stock" };

export const StockBadge = ({ stock }: { stock: Stock }) =>
  stock ? <span className={`stock ${stock}`}>{labels[stock]}</span> : null;

export function ProductCard({ p }: { p: Product }) {
  return (
    <article className="card">
      <Link href={`/p/${p.slug}`} className="card-link">
        <div className="card-image">
          {p.image && <img src={media(p.image)} alt="" loading="lazy" />}
          <span className="pill">{p.category}</span>
          <StockBadge stock={p.stock} />
        </div>
        <div className="card-text">
          <p className="card-meta">{p.tag || p.brand}</p>
          <h3>{p.name}</h3>
        </div>
      </Link>
      <div className="card-foot">
        <b className="card-price">{price(p.price)}</b>
        {p.price == null || p.stock === "out"
          ? <Link className="btn" href={`/p/${p.slug}`}>View details</Link>
          : <AddButton id={p.id} name={p.name} />}
      </div>
    </article>
  );
}
