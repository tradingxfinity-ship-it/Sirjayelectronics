import "server-only";
import { unstable_cache } from "next/cache";
import { db, dbOn } from "./db";
import type { Catalogue, Delivery, Product } from "./products";
import { samples } from "./samples";
import { sampleDelivery } from "./store-config";

/** Anything that changes products or delivery fees must call updateTag with this. */
export const CATALOGUE = "catalogue";

export type StoredProduct = Product & { hidden: boolean };

export function toProduct(r: postgresRow): StoredProduct {
  return {
    slug: r.slug, name: r.name, brand: r.brand, type: r.type, category: r.category, price: r.price, was: r.was ?? undefined, stock: r.stock ?? undefined,
    tint: r.tint, colors: r.colors, options: r.options ?? undefined, optionName: r.option_name ?? undefined, condition: r.condition ?? undefined,
    keywords: r.keywords ?? undefined, summary: r.summary, facts: r.facts, specs: r.specs, hidden: r.hidden,
  };
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type postgresRow = Record<string, any>;

const load = unstable_cache(async (): Promise<Catalogue> => {
  const sql = db();
  const [rows, delivery] = await Promise.all([
    sql`select * from products where not hidden order by place, created_at desc`,
    sql<Delivery[]>`select state, fee, days from delivery order by state`,
  ]);
  return { products: rows.map((r) => { const { hidden: _, ...p } = toProduct(r); return p; }), delivery: [...delivery] };
}, ["catalogue"], { tags: [CATALOGUE], revalidate: 300 });

/** Everything on sale now, with today's prices, stock and delivery fees. */
export const getCatalogue = async (): Promise<Catalogue> => (dbOn ? load() : { products: samples, delivery: sampleDelivery });
