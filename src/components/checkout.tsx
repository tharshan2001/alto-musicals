"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/app/(site)/checkout/actions";
import { setCart, setQty, useCart } from "@/lib/cart";
import { media, price } from "@/lib/format";
import { deliveryFee, districts, type Fees } from "@/lib/order";

export type Item = { id: number; slug: string; name: string; price: number; image: number | null };

export function useLines(items: Item[]) {
  const cart = useCart();
  // Lines for products that are gone or no longer priced are dropped.
  const lines = cart?.flatMap((l) => {
    const p = items.find((i) => i.id === l.id);
    return p ? [{ ...p, qty: l.qty }] : [];
  });
  return { lines, subtotal: lines?.reduce((n, l) => n + l.price * l.qty, 0) ?? 0 };
}

function District({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label>District
      <select name="district" required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose your district</option>
        {districts.map((d) => <option key={d}>{d}</option>)}
      </select>
    </label>
  );
}

function Totals({ count, subtotal, district, fees }: { count: number; subtotal: number; district: string; fees: Fees }) {
  const fee = district ? deliveryFee(district, fees) : null;
  return (
    <dl className="totals">
      <dt>Items ({count})</dt><dd>{price(subtotal)}</dd>
      <dt>Delivery</dt><dd>{!district ? "Choose district" : fee === null ? "We confirm by phone" : price(fee)}</dd>
      <dt className="grand">Total</dt><dd className="grand">{price(subtotal + (fee ?? 0))}{fee === null && " + fee"}</dd>
    </dl>
  );
}

const Empty = () => (
  <div className="empty"><p>Your cart is empty.</p><p><Link className="btn" href="/shop">Shop instruments</Link></p></div>
);

const savedDistrict = () => (typeof window === "undefined" ? "" : sessionStorage.getItem("alto_district") ?? "");

function useDistrict() {
  const [district, set] = useState(savedDistrict);
  return [district, (v: string) => { set(v); sessionStorage.setItem("alto_district", v); }] as const;
}

export function CartLines({ lines }: { lines: (Item & { qty: number })[] }) {
  return (
    <ul>
      {lines.map((l) => (
        <li key={l.id} className="line">
          {l.image && <img src={media(l.image)} alt="" />}
          <div>
            <Link href={`/p/${l.slug}`}>{l.name}</Link>
            <b>{price(l.price)}</b>
            <div className="qty">
              <button type="button" aria-label={`One less ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
              <span>{l.qty}</span>
              <button type="button" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
              <button type="button" className="remove" onClick={() => setQty(l.id, 0)}>Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartView({ items, fees }: { items: Item[]; fees: Fees }) {
  const { lines, subtotal } = useLines(items);
  const [district, setDistrict] = useDistrict();
  if (!lines) return null;
  if (!lines.length) return <Empty />;
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return (
    <div className="form">
      <CartLines lines={lines} />
      <District value={district} onChange={setDistrict} />
      <Totals count={count} subtotal={subtotal} district={district} fees={fees} />
      <p>Pay when it reaches you.</p>
      <Link className="btn red" href="/checkout">Check out</Link>
    </div>
  );
}

export function CheckoutView({ items, fees }: { items: Item[]; fees: Fees }) {
  const router = useRouter();
  const { lines, subtotal } = useLines(items);
  const [district, setDistrict] = useDistrict();
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [pending, start] = useTransition();
  if (placed) return <p className="empty">Order placed. Opening your order…</p>;
  if (!lines) return null;
  if (!lines.length) return <Empty />;

  const locate = () => {
    setNote("Finding your location…");
    if (!navigator.geolocation) return setNote("This browser cannot share a location.");
    navigator.geolocation.getCurrentPosition(
      (p) => { setLocation(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`); setNote("Location added."); },
      () => setNote("Could not get your location. You can order without it."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const send = (data: FormData) => {
    setError("");
      start(async () => {
        const result = await placeOrder(lines.map(({ id, qty }) => ({ id, qty })), data);
        if ("error" in result) return setError(result.error);
        if ("codeSent" in result) return setCodeSent(true);
        setPlaced(true);
        setCart([]);
        router.push(`/order/${result.token}`);
      });
  };

  return (
    <form className="form" method="post" onSubmit={(e) => { e.preventDefault(); send(new FormData(e.currentTarget)); }}>
      <label>Phone number<input type="tel" name="phone" placeholder="07X XXX XXXX" autoComplete="tel" required onChange={() => setCodeSent(false)} />
        <small>We send a code by SMS to confirm your order.</small></label>
      <label>Name<input type="text" name="name" placeholder="Your name" autoComplete="name" required maxLength={80} /></label>
      <label>Address<input type="text" name="address" placeholder="House and street" autoComplete="street-address" required maxLength={300} /></label>
      <District value={district} onChange={setDistrict} />
      <div className="location">
        <div><b>Exact location (optional)</b><br />Only used to deliver your order. Add it when you are at the delivery address.
          {note && <><br /><span role="status">{note}</span></>}</div>
        <button type="button" className="btn" onClick={locate}>{location ? "Update" : "Add"}</button>
      </div>
      <input type="hidden" name="location" value={location} />
      <h3>Payment</h3>
      <div className="pay">Cash on delivery <span aria-hidden="true">✓</span></div>
      <Totals count={lines.reduce((n, l) => n + l.qty, 0)} subtotal={subtotal} district={district} fees={fees} />
      {codeSent && (
        <label>Code from the SMS
          <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus />
          <small>Sent to your phone. It works for 5 minutes.</small>
        </label>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn red" disabled={pending}>{pending ? "Please wait…" : codeSent ? "Confirm order" : "Place order"}</button>
      {codeSent && (
        <button type="button" className="btn ghost" disabled={pending} onClick={(e) => {
          const data = new FormData(e.currentTarget.form!);
          data.delete("code");
          send(data);
        }}>Send a new code</button>
      )}
    </form>
  );
}
