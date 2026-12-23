import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seed } from "./seed";

export type Category = { id: number; slug: string; name: string; image: number | null; sort: number };
export type Product = {
  id: number; slug: string; name: string; brand: string; category_id: number; price: number | null;
  description: string; image: number | null; featured: number; published: number; sort: number;
  tag: string; stock: Stock; category: string;
};
export type Stock = "" | "in" | "low" | "out"; // "" shows no label: the shop has not said
export type Enquiry = { id: number; name: string; phone: string; topic: string; notes: string; done: number; created: string };

const g = globalThis as { altoDb?: DatabaseSync };

export function db() {
  if (g.altoDb) return g.altoDb;
  const dir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  const d = new DatabaseSync(path.join(dir, "alto.db"));
  d.exec(`PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY AUTOINCREMENT, mime TEXT NOT NULL, data BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, image INTEGER, sort INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, brand TEXT NOT NULL DEFAULT '',
      category_id INTEGER NOT NULL REFERENCES categories(id), price INTEGER, description TEXT NOT NULL DEFAULT '', image INTEGER,
      featured INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS content(key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
      address TEXT NOT NULL, district TEXT NOT NULL, location TEXT NOT NULL DEFAULT '', fee INTEGER, status TEXT NOT NULL DEFAULT 'New',
      created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS otp(id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT NOT NULL, hash TEXT NOT NULL, sent INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0);
    -- name and price are copied so later product edits do not change past orders
    CREATE TABLE IF NOT EXISTS order_items(order_id INTEGER NOT NULL REFERENCES orders(id), name TEXT NOT NULL, price INTEGER NOT NULL, qty INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, topic TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`);
  // Columns added after the first release.
  const have = new Set(d.prepare("PRAGMA table_info(products)").all().map((r) => r.name));
  for (const col of ["tag", "stock"]) {
    if (!have.has(col)) d.exec(`ALTER TABLE products ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
  }
  seed(d);
  return (g.altoDb = d);
}

const rows = <T>(sql: string, ...args: (string | number)[]) =>
  db().prepare(sql).all(...args).map((r) => ({ ...r }) as T);

const SELECT = "SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id";
const ORDER = " ORDER BY p.sort, p.id";

export const categories = () => rows<Category>("SELECT * FROM categories ORDER BY sort, id");
export const allProducts = () => rows<Product>(SELECT + ORDER);
export const productById = (id: number) => rows<Product>(SELECT + " WHERE p.id = ?", id)[0];
export const productBySlug = (slug: string) => rows<Product>(SELECT + " WHERE p.slug = ? AND p.published = 1", slug)[0];
export const featured = () => rows<Product>(SELECT + " WHERE p.published = 1 AND p.featured = 1" + ORDER);

export function search({ q, cat, max }: { q?: string; cat?: string; max?: number }) {
  const where = ["p.published = 1"];
  const args: (string | number)[] = [];
  if (q) {
    where.push("(p.name || ' ' || p.brand || ' ' || c.name || ' ' || p.description) LIKE ?");
    args.push(`%${q}%`);
  }
  if (cat) { where.push("c.slug = ?"); args.push(cat); }
  if (max) { where.push("p.price <= ?"); args.push(max); }
  return rows<Product>(`${SELECT} WHERE ${where.join(" AND ")}${ORDER}`, ...args);
}

/** What the cart may hold: published, priced, not out of stock. */
export const cartItems = () => search({}).flatMap(({ id, slug, name, price, image, stock }) =>
  price == null || stock === "out" ? [] : [{ id, slug, name, price, image }]);

export function content(): Record<string, string> {
  return Object.fromEntries(rows<{ key: string; value: string }>("SELECT * FROM content").map((r) => [r.key, r.value]));
}

export type Order = {
  id: number; token: string; name: string; phone: string; address: string; district: string; location: string;
  fee: number | null; status: string; created: string; items: { name: string; price: number; qty: number }[];
};

function withItems(list: Omit<Order, "items">[]): Order[] {
  return list.map((o) => ({ ...o, items: rows<Order["items"][number]>("SELECT name, price, qty FROM order_items WHERE order_id = ?", o.id) }));
}
export const orders = () => withItems(rows("SELECT * FROM orders ORDER BY id DESC LIMIT 200"));
export const orderByToken = (token: string) => withItems(rows("SELECT * FROM orders WHERE token = ?", token))[0];

export const enquiries = () => rows<Enquiry>("SELECT * FROM enquiries ORDER BY done, id DESC LIMIT 200");

/** Delete pictures nothing points to any more. */
export function sweepMedia() {
  db().exec(`DELETE FROM media WHERE id NOT IN (
    SELECT image FROM products WHERE image IS NOT NULL
    UNION SELECT image FROM categories WHERE image IS NOT NULL
    UNION SELECT CAST(value AS INTEGER) FROM content WHERE key LIKE '%\\_image' ESCAPE '\\')`);
}
