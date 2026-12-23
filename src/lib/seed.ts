import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";

/** First-run data, taken from altomusicals.com. Runs only on an empty database. */
export function seed(d: DatabaseSync) {
  d.exec("BEGIN IMMEDIATE");
  try {
    if (!d.prepare("SELECT 1 FROM categories").get()) fill(d);
    addSettings(d);
    d.exec("COMMIT");
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

/** Copies a picture from seed/ into the database and returns its media id. */
function addPicture(d: DatabaseSync, file: string) {
  const ext = path.extname(file).slice(1);
  const mime = `image/${ext === "jpg" ? "jpeg" : ext}`;
  const data = readFileSync(path.join(process.cwd(), "seed", file));
  return Number(d.prepare("INSERT INTO media(mime, data) VALUES (?, ?)").run(mime, data).lastInsertRowid);
}

/** Also fills databases made before these settings existed. Never overwrites admin edits. */
function addSettings(d: DatabaseSync) {
  const set = d.prepare("INSERT OR IGNORE INTO content(key, value) VALUES (?, ?)");
  // The headline gained a red second half. Only the untouched first-run wording is split.
  if (d.prepare("SELECT 1 FROM content WHERE key = 'hero_title' AND value = ?").get("Find the instrument you'll love to play")) {
    d.prepare("UPDATE content SET value = 'Find the instrument' WHERE key = 'hero_title'").run();
    set.run("hero_accent", "you'll love to play.");
  }
  // The three photos at the top of the home page (stock photos, see seed/CREDITS.txt).
  ["hero-guitar.webp", "hero-keys.webp", "hero-violin.webp"].forEach((file, i) => {
    const key = `hero${i + 1}_image`;
    if (!d.prepare("SELECT 1 FROM content WHERE key = ?").get(key)) set.run(key, String(addPicture(d, file)));
  });
  Object.entries({
    hero_accent: "",
    hero_badge: "Musical instruments in Jaffna",
    catalog_title: "Instruments in the shop",
    catalog_text: "Prices in Sri Lankan rupees. Message us to check stock.",
    hours: "", // figures, hours and extra services stay hidden until the shop fills them in
    stat1_value: "", stat1_label: "", stat2_value: "", stat2_label: "", stat3_value: "", stat3_label: "",
    tier4_name: "", tier4_text: "", tier4_price: "", tier5_name: "", tier5_text: "", tier5_price: "",
    delivery_jaffna: "", // no fee given by the shop yet: empty means "confirmed when we call"
    delivery_other: "",
    workshop_label: "Workshop",
    workshop_title: "Luthier Bench & Setup Tiers",
    workshop_text: "Humidity-controlled bench service in Jaffna with clear LKR rates and turnaround notes.",
    workshop_button: "Request Bench Slot",
    tier1_name: "Playability Setup",
    tier1_text: "Truss rod relief, nut slot filing, saddle height, intonation, fretboard oil, and stringing.",
    tier1_price: "LKR 12,500",
    tier2_name: "Fret Level & Crown",
    tier2_text: "Buzz elimination, precision leveling beam, recrowning, polish, plus full setup.",
    tier2_price: "LKR 24,000",
    tier3_name: "Electronics & Preamp",
    tier3_text: "Jack & pot replacement, shielding, pickup wiring, and acoustic piezo diagnostics.",
    tier3_price: "LKR 9,500",
  }).forEach(([k, v]) => set.run(k, v));
}

function fill(d: DatabaseSync) {
  const media = (file: string) => addPicture(d, file);

  const cat = d.prepare("INSERT INTO categories(slug, name, image, sort) VALUES (?, ?, ?, ?)");
  const ids: Record<string, number> = {};
  ([
    ["guitars", "Guitars", "699fa68aa8c58.jpg"],
    ["keyboards", "Keyboards & Pianos", "6992d1f4a4382.jpg"],
    ["strings", "String Instruments", "6992d31931764.jpg"],
    ["wind", "Wind Instruments", "69a0f4c166937.jpg"],
    ["drums", "Drums & Percussion", "slide2.jpg"],
    ["accessories", "Accessories", ""],
  ] as const).forEach(([slug, name, file], i) => {
    ids[slug] = Number(cat.run(slug, name, file ? media(file) : null, i).lastInsertRowid);
  });

  const product = d.prepare(
    "INSERT INTO products(slug, name, brand, category_id, price, description, image, featured, sort) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)",
  );
  ([
    ["yamaha-f310", "Yamaha F310", "Yamaha", "guitars", 39500, "Steel-string acoustic guitar.", "699f9d4c6062c.webp"],
    ["yamaha-pac-012", "Yamaha PAC 012", "Yamaha", "guitars", 89500, "Electric guitar.", "699fa68aa8c58.jpg"],
    ["yamaha-psr-e283", "Yamaha PSR E283", "Yamaha", "keyboards", 58500, "Portable keyboard.", "6992d1f4a4382.jpg"],
    ["lark-violin", "Lark violin", "Lark", "strings", 11850, "Violin.", "699f9f156cba3.jpeg"],
    ["veena", "Veena", "", "strings", 160000, "Veena.", "6992d31931764.jpg"],
    ["melodica", "Melodica", "", "wind", 2950, "Melodica.", "69a0f4c166937.jpg"],
    ["yamaha-psr-sx600", "Yamaha PSR SX600", "Yamaha", "keyboards", 279500, "Arranger keyboard.", "6992d24dcca0e.jpg"],
    ["lark-supreme-violin", "Lark Supreme violin", "Lark", "strings", 17500, "Violin.", "699fa4728244e.jpeg"],
    ["yamaha-psr-sx720", "Yamaha PSR SX720", "Yamaha", "keyboards", 455000, "Arranger keyboard.", "6992d22498272.jpg"],
  ] as const).forEach(([slug, name, brand, c, price, text, file], i) => {
    product.run(slug, name, brand, ids[c], price, text, media(file), i);
  });

  const set = d.prepare("INSERT INTO content(key, value) VALUES (?, ?)");
  Object.entries({
    hero_title: "Find the instrument you'll love to play",
    hero_text: "Guitars, keyboards, violins and veena at our shop in Jaffna.",
    hero_button: "Shop instruments",
    about_title: "Visit Alto Musicals",
    about_text: "A musical instrument shop in Jaffna. Message or call us to check stock, or come in and play.",
    address: "183 1st Cross Street, Jaffna",
    phone: "+94 77 556 3030",
    whatsapp: "94775563030",
    email: "altomusicals@gmail.com",
  }).forEach(([k, v]) => set.run(k, v));
}
