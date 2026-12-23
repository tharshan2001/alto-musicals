"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { sections } from "@/lib/content-fields";
import { db, sweepMedia } from "@/lib/db";
import { statuses } from "@/lib/order";

export type State = { error?: string; saved?: number };

// Server actions are public endpoints: every one except login starts with requireAdmin().

let fails: number[] = []; // in memory, shared by all visitors: enough for a one-admin shop

export async function login(_: State, form: FormData): Promise<State> {
  fails = fails.filter((t) => t > Date.now() - 15 * 60_000);
  if (fails.length >= 10) return { error: "Too many wrong tries. Wait 15 minutes." };
  if (!checkPassword(String(form.get("password") ?? ""))) {
    fails.push(Date.now());
    return { error: "Wrong password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const text = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";

function freeSlug(table: "products" | "categories", name: string) {
  const base = slugify(name);
  const taken = db().prepare(`SELECT 1 FROM ${table} WHERE slug = ?`);
  let slug = base;
  for (let i = 2; taken.get(slug); i++) slug = `${base}-${i}`;
  return slug;
}

/** Returns the new media id, null when no file was chosen, or throws a message for the admin. */
async function upload(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} is over 5 MB.`);
  const data = Buffer.from(await file.arrayBuffer());
  // Trust the file's first bytes, not the name or the browser's type.
  const mime =
    data.subarray(0, 3).toString("hex") === "ffd8ff" ? "image/jpeg"
    : data.subarray(0, 4).toString("hex") === "89504e47" ? "image/png"
    : data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP" ? "image/webp"
    : null;
  if (!mime) throw new Error(`${file.name} is not a JPG, PNG or WebP picture.`);
  return Number(db().prepare("INSERT INTO media(mime, data) VALUES (?, ?)").run(mime, data).lastInsertRowid);
}

const fail = (e: unknown): State => ({ error: e instanceof Error ? e.message : "Could not save." });

function done() {
  sweepMedia();
  revalidatePath("/", "layout");
  return { saved: Date.now() };
}

export async function saveProduct(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = Number(form.get("id")) || null;
  const name = text(form, "name", 120);
  const category = Number(form.get("category_id"));
  const rawPrice = text(form, "price");
  const price = rawPrice === "" ? null : Number(rawPrice);
  if (!name) return { error: "Enter a name." };
  if (!db().prepare("SELECT 1 FROM categories WHERE id = ?").get(category)) return { error: "Choose a category." };
  if (price !== null && (!Number.isInteger(price) || price < 0)) return { error: "Price must be a whole number of rupees." };
  try {
    const image = await upload(form.get("image"));
    const values = [
      name, text(form, "brand", 60), category, price, text(form, "description", 2000),
      form.get("featured") ? 1 : 0, form.get("published") ? 1 : 0, Math.trunc(Number(form.get("sort"))) || 0,
      text(form, "tag", 60), ["in", "low", "out"].includes(text(form, "stock")) ? text(form, "stock") : "",
    ];
    if (id) {
      db().prepare("UPDATE products SET name=?, brand=?, category_id=?, price=?, description=?, featured=?, published=?, sort=?, tag=?, stock=?, image=COALESCE(?, image) WHERE id=?")
        .run(...values, image, id);
    } else {
      db().prepare("INSERT INTO products(name, brand, category_id, price, description, featured, published, sort, tag, stock, image, slug) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
        .run(...values, image, freeSlug("products", name));
    }
  } catch (e) {
    return fail(e);
  }
  done();
  redirect("/admin");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  db().prepare("DELETE FROM products WHERE id = ?").run(Number(form.get("id")));
  done();
  redirect("/admin");
}

export async function saveCategory(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = Number(form.get("id")) || null;
  const name = text(form, "name", 60);
  const sort = Math.trunc(Number(form.get("sort"))) || 0;
  if (!name) return { error: "Enter a name." };
  if (id) db().prepare("UPDATE categories SET name=?, sort=? WHERE id=?").run(name, sort, id);
  else db().prepare("INSERT INTO categories(name, sort, slug) VALUES (?,?,?)").run(name, sort, freeSlug("categories", name));
  return done();
}

export async function deleteCategory(form: FormData) {
  await requireAdmin();
  // The button is only offered for empty categories; the condition enforces it.
  db().prepare("DELETE FROM categories WHERE id = ? AND NOT EXISTS (SELECT 1 FROM products WHERE category_id = categories.id)")
    .run(Number(form.get("id")));
  done();
}

export async function saveContent(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const set = db().prepare("INSERT INTO content(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  try {
    for (const f of sections.flatMap((s) => s.fields)) {
      if (f.type === "image") {
        const image = await upload(form.get(f.key));
        if (image) set.run(f.key, String(image));
      } else if (form.has(f.key)) {
        set.run(f.key, text(form, f.key, 2000));
      }
    }
  } catch (e) {
    sweepMedia();
    return fail(e);
  }
  return done();
}

export async function setOrderStatus(form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  if (statuses.includes(status)) db().prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, Number(form.get("id")));
  revalidatePath("/admin/orders");
}

export async function updateEnquiry(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (form.get("do") === "delete") db().prepare("DELETE FROM enquiries WHERE id = ?").run(id);
  else db().prepare("UPDATE enquiries SET done = 1 - done WHERE id = ?").run(id);
  revalidatePath("/admin/enquiries");
}
