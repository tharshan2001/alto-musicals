"use server";
import { content, db } from "@/lib/db";
import { services } from "@/lib/services";

export type CallbackState = { error?: string; sent?: string };

/** Public endpoint: everything is checked here, and sending is limited. */
export async function requestCallback(_: CallbackState, form: FormData): Promise<CallbackState> {
  const field = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = field("name", 80);
  const phone = field("phone", 20).replace(/[\s-]/g, "").replace(/^(\+?94)/, "0");
  const notes = field("notes", 1000);
  const asked = field("topic", 120);
  const topic = services(content()).some((s) => s.name === asked) ? asked : "Stock enquiry";
  if (field("website", 100)) return { sent: name }; // hidden field only a bot fills in
  if (!name) return { error: "Enter your name." };
  if (!/^0\d{9}$/.test(phone)) return { error: "Enter a phone number like 07X XXX XXXX." };

  const d = db();
  const recent = (where: string, ...args: string[]) =>
    Number(d.prepare(`SELECT COUNT(*) AS n FROM enquiries WHERE created > datetime('now', '-1 hour') ${where}`).get(...args)!.n);
  if (recent("AND phone = ?", phone) >= 3) return { error: "We already have your requests. We will call you." };
  if (recent("") >= 30) return { error: "Too many requests just now. Please call the shop." };
  d.prepare("INSERT INTO enquiries(name, phone, topic, notes) VALUES (?, ?, ?, ?)").run(name, phone, topic, notes);
  return { sent: name };
}
