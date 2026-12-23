import { requireAdmin } from "@/lib/auth";
import { orders } from "@/lib/db";
import { price, tel } from "@/lib/format";
import { statuses } from "@/lib/order";
import { setOrderStatus } from "../../actions";

export default async function Orders() {
  await requireAdmin();
  const list = orders();
  return (
    <>
      <div className="head"><h2>Orders ({list.length})</h2></div>
      {!list.length && <p className="empty">No orders yet.</p>}
      {list.map((o) => (
        <article key={o.id} className="order">
          <div>
            <b>#{o.id} · {o.status}</b> <small>{new Date(o.created + "Z").toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</small>
            <p>{o.name} · <a href={tel(o.phone)}>{o.phone}</a></p>
            <p>{o.address}, {o.district}
              {o.location && <> · <a target="_blank" rel="noopener" href={`https://www.google.com/maps?q=${o.location}`}>Map</a></>}</p>
            <ul>{o.items.map((i) => <li key={i.name}>{i.qty} × {i.name} · {price(i.price * i.qty)}</li>)}</ul>
            <p><b>{price(o.items.reduce((n, i) => n + i.price * i.qty, 0) + (o.fee ?? 0))}{o.fee === null && " + delivery"}</b></p>
          </div>
          <form action={setOrderStatus} className="actions">
            <input type="hidden" name="id" value={o.id} />
            <select name="status" defaultValue={o.status} key={o.status} aria-label={`Status of order ${o.id}`}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="btn">Update</button>
          </form>
        </article>
      ))}
    </>
  );
}
