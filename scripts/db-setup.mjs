// Prepares a new database: makes the tables, then adds the sample products and delivery fees if there are none.
// Safe to run again. It never overwrites or removes anything already there.
import { readFile } from "node:fs/promises";
import { samples } from "../lib/samples.ts";
import { sampleDelivery } from "../lib/store-config.ts";
import { sql } from "./connect.mjs";

await sql.unsafe(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
console.log("Tables ready");

const [{ n }] = await sql`select count(*)::int as n from products`;
if (n) console.log(`Products left alone (${n} already there)`);
else {
  const json = (v) => (v ? sql.json(v) : null);
  await sql.begin(async (tx) => {
    for (const [place, p] of samples.entries()) {
      await tx`insert into products ${tx({ slug: p.slug, name: p.name, brand: p.brand, type: p.type, category: p.category, price: p.price, was: p.was ?? null, stock: p.stock ?? null, tint: p.tint, colors: json(p.colors), options: json(p.options), option_name: p.optionName ?? null, condition: p.condition ?? null, keywords: p.keywords ?? null, summary: p.summary, facts: json(p.facts), specs: json(p.specs), place })}`;
    }
  });
  console.log(`${samples.length} sample products added`);
}
await sql`insert into delivery ${sql(sampleDelivery, "state", "fee", "days")} on conflict do nothing`;
console.log("Delivery fees ready");
await sql.end();

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: "POST",
    headers: { apikey: SUPABASE_SECRET_KEY, Authorization: `Bearer ${SUPABASE_SECRET_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id: "products", name: "products", public: true, file_size_limit: 5_000_000, allowed_mime_types: ["image/webp"] }),
  });
  const said = await res.text();
  if (res.ok) console.log("Photo storage ready");
  else if (/already exists|Duplicate/i.test(said)) console.log("Photo storage was already there");
  else { console.error("Photo storage not made:", res.status, said); process.exitCode = 1; }
} else console.log("Photo storage skipped: SUPABASE_URL and SUPABASE_SECRET_KEY are not set");
