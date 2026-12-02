// Example promos for the landing, taken from the app's mock feed (apps/app/src/mock/fixtures/promos.ts, a copy of a
// real v1 Telegram feed). Downloads each product photo and writes img/p/<n>.webp + js/promos.json.
//   node scripts/promos.mjs <path to promos.ts>
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PICK = [
  "Air Fryer Philco 6,5L", "Tênis Kappa Pulse", "Cafeteira Nescafé Dolce Gusto", "Smartphone Motorola Moto G77",
  "Alvejante 1kg", "Abajur Recarregável", "Kit Celebridades Lola", "Faqueiro Hércules", "Balança Digital Bioimpedância",
  "Spray Multiusos Desengripa", "2x Lava Roupas Líquido Ciclo Rápido Omo", "I2GO Headphone", "Sanduicheira Elétrica Cadence",
  "Mixer de Mão 200W Elgin", "Deo Parfum Feminino Una Artisan",
];
const root = path.resolve(import.meta.dirname, "..");
const src = await readFile(process.argv[2], "utf8");
const objs = src.split(/\n  \{\n/).slice(1);
const field = (o, k) => o.match(new RegExp(`\\b${k}:\\s*\\n?\\s*('([^']*)'|[\\d_]+|null|true|false)`))?.[1];
const str = (v) => (v && v.startsWith("'") ? v.slice(1, -1) : v === "null" || v == null ? null : v);
await mkdir(path.join(root, "img/p"), { recursive: true });
const out = [];
for (const o of objs) {
  const title = str(field(o, "title"));
  if (!title || !PICK.some((p) => title.startsWith(p))) continue;
  const n = out.length + 1;
  const img = str(field(o, "imageUrl"));
  try {
    const r = await fetch(img, { headers: { "user-agent": "Mozilla/5.0 (tabaratasso landing preview)" } });
    if (!r.ok) throw new Error(r.status);
    await sharp(Buffer.from(await r.arrayBuffer())).resize(480, 480, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).webp({ quality: 82 }).toFile(path.join(root, `img/p/${n}.webp`));
  } catch (e) {
    console.log("image FAIL", title, e.message);
    continue;
  }
  const cents = (v) => (v == null || v === "null" ? null : Number(String(v).replaceAll("_", "")));
  out.push({
    n, title, store: str(field(o, "store")),
    price: cents(field(o, "priceCents")), was: cents(field(o, "originalPriceCents")),
    minutesAgo: Number(field(o, "minutesAgo")), coupon: str(field(o, "couponCode")), freeShipping: field(o, "freeShipping") === "true", flash: field(o, "flashSale") === "true",
  });
}
await writeFile(path.join(root, "js/promos.json"), JSON.stringify(out, null, 1));
console.log(out.length, "promos");
for (const p of out) console.log(p.n, p.store, p.price, p.was, p.coupon, p.title.slice(0, 50));
