import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";

const VALID = 5 * 60_000;

const hash = (phone: string, code: string) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`otp:${phone}:${code}`).digest();

/** Sends through Notify.lk. Without keys, development prints the message to the server log instead. */
async function sendSms(phone: string, message: string) {
  const { NOTIFY_USER_ID: user_id, NOTIFY_API_KEY: api_key, NOTIFY_SENDER_ID: sender_id } = process.env;
  if (!user_id || !api_key || !sender_id) {
    if (process.env.NODE_ENV === "production") throw new Error("SMS is not configured");
    console.log(`[SMS not configured] to ${phone}: ${message}`);
    return;
  }
  const res = await fetch("https://app.notify.lk/api/v1/send", {
    method: "POST",
    body: new URLSearchParams({ user_id, api_key, sender_id, to: "94" + phone.slice(1), message }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => null);
  if (body?.status !== "success") throw new Error(`Notify.lk refused the message (HTTP ${res.status})`);
}

/** Returns an error message for the customer, or null when a code is on its way. */
export async function sendCode(phone: string) {
  const d = db();
  const now = Date.now();
  d.prepare("DELETE FROM otp WHERE sent < ?").run(now - 3600_000);
  const mine = d.prepare("SELECT COUNT(*) AS n, MAX(sent) AS last FROM otp WHERE phone = ?").get(phone)!;
  const all = d.prepare("SELECT COUNT(*) AS n FROM otp").get()!;
  if (Number(mine.last) > now - 60_000) return "Please wait a minute before asking for another code.";
  // Every SMS costs the shop money, so cap both one number and the whole site.
  if (Number(mine.n) >= 5 || Number(all.n) >= 60) return "Too many codes just now. Please call the shop.";

  const code = String(randomInt(1_000_000)).padStart(6, "0");
  // Recorded before sending, so parallel requests cannot slip past the limits.
  d.prepare("INSERT INTO otp(phone, hash, sent) VALUES (?, ?, ?)").run(phone, hash(phone, code).toString("hex"), now);
  try {
    await sendSms(phone, `Use the code ${code} to confirm your Alto Musicals order.`);
  } catch (e) {
    console.error(e);
    return "We could not send the SMS. Please call the shop.";
  }
  return null;
}

/** Only the newest code counts, for 5 minutes and 5 tries. */
export function checkCode(phone: string, code: string) {
  const d = db();
  const row = d.prepare("SELECT id, hash, sent, tries FROM otp WHERE phone = ? ORDER BY id DESC LIMIT 1").get(phone);
  if (!row || Number(row.sent) < Date.now() - VALID || Number(row.tries) >= 5) return "That code has expired. Ask for a new one.";
  d.prepare("UPDATE otp SET tries = tries + 1 WHERE id = ?").run(row.id);
  if (!timingSafeEqual(hash(phone, code), Buffer.from(String(row.hash), "hex"))) return "Wrong code.";
  d.prepare("UPDATE otp SET hash = '00', tries = 5 WHERE id = ?").run(row.id); // used once; row stays for the limits
  return null;
}
