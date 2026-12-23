"use server";
import { randomBytes } from "node:crypto";
import { content, db } from "@/lib/db";
import { deliveryFee, districts } from "@/lib/order";
import { checkCode, sendCode } from "@/lib/otp";

/** Public endpoint. Only ids and quantities are taken from the browser; prices come from the database. */
export async function placeOrder(
  lines: { id: number; qty: number }[], form: FormData,
): Promise<{ token: string } | { codeSent: true } | { error: string }> {
  const field = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const phone = field("phone", 20).replace(/[\s-]/g, "").replace(/^(\+?94)/, "0");
  const name = field("name", 80);
  const address = field("address", 300);
  const district = field("district", 40);
  const location = field("location", 40);
  if (!/^07\d{8}$/.test(phone)) return { error: "Enter a mobile number like 07X XXX XXXX." };
  if (!name) return { error: "Enter your name." };
  if (!address) return { error: "Enter your address." };
  if (!districts.includes(district)) return { error: "Choose your district." };
  if (!Array.isArray(lines) || !lines.length || lines.length > 30) return { error: "Your cart is empty." };

  const d = db();
  const find = d.prepare("SELECT name, price FROM products WHERE id = ? AND published = 1 AND price IS NOT NULL AND stock <> 'out'");
  const items = [];
  for (const l of lines) {
    const p = Number.isInteger(l?.id) && Number.isInteger(l?.qty) && l.qty >= 1 && l.qty <= 10 ? find.get(l.id) : undefined;
    if (!p) return { error: "Something in your cart is no longer available. Check your cart." };
    items.push({ name: String(p.name), price: Number(p.price), qty: l.qty });
  }

  // Everything else is valid: now confirm the phone. No code yet means "send one".
  const code = field("code", 6);
  if (!code) {
    const failed = await sendCode(phone);
    return failed ? { error: failed } : { codeSent: true };
  }
  const wrong = checkCode(phone, code);
  if (wrong) return { error: wrong };

  const c = content();
  const token = randomBytes(16).toString("hex"); // unguessable: the order page shows an address
  d.exec("BEGIN IMMEDIATE");
  try {
    const id = d.prepare("INSERT INTO orders(token, name, phone, address, district, location, fee) VALUES (?,?,?,?,?,?,?)")
      .run(token, name, phone, address, district, /^-?[\d.]+,-?[\d.]+$/.test(location) ? location : "",
        deliveryFee(district, { jaffna: c.delivery_jaffna, other: c.delivery_other })).lastInsertRowid;
    const add = d.prepare("INSERT INTO order_items(order_id, name, price, qty) VALUES (?,?,?,?)");
    items.forEach((i) => add.run(id, i.name, i.price, i.qty));
    d.exec("COMMIT");
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
  return { token };
}
