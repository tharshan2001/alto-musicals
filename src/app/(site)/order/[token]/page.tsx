import Link from "next/link";
import { notFound } from "next/navigation";
import { content, orderByToken } from "@/lib/db";
import { price, tel, whatsapp } from "@/lib/format";

export const metadata = { title: "Your order", robots: { index: false } };

export default async function Placed({ params }: { params: Promise<{ token: string }> }) {
  const o = orderByToken((await params).token);
  if (!o) notFound();
  const c = content();
  const total = o.items.reduce((n, i) => n + i.price * i.qty, 0) + (o.fee ?? 0);
  return (
    <div className="checkout form">
      <h2>Thank you, {o.name}</h2>
      <p>Order #{o.id} is in. We will call {o.phone} about delivery. Pay when it reaches you.</p>
      <dl className="totals">
        {o.items.map((i) => <div key={i.name} className="pair"><dt>{i.qty} × {i.name}</dt><dd>{price(i.price * i.qty)}</dd></div>)}
        <dt>Delivery</dt><dd>{o.fee === null ? "We confirm by phone" : price(o.fee)}</dd>
        <dt className="grand">Total</dt><dd className="grand">{price(total)}{o.fee === null && " + fee"}</dd>
      </dl>
      <p>Delivering to {o.address}, {o.district}.</p>
      <div className="actions">
        <a className="btn" target="_blank" rel="noopener" href={whatsapp(c.whatsapp, `Hello, about my order #${o.id}`)}>Message us</a>
        <a className="btn" href={tel(c.phone)}>Call the shop</a>
        <Link className="btn ghost" href="/shop">Keep looking</Link>
      </div>
    </div>
  );
}
