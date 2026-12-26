import Link from "next/link";
import { filterProducts, type Query } from "@/lib/filter";
import type { Product } from "@/lib/products";
import { Photo } from "./Photo";
import { Filters } from "./Filters";
import { ProductCard } from "./ProductCard";

export type RawQuery = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function Listing({ title, blurb, list, raw, base, face }: { title: string; blurb?: string; list: Product[]; raw: RawQuery; base: string; face: Product }) {
  const query: Query = { q: one(raw.q), brand: one(raw.brand), budget: one(raw.budget), sort: one(raw.sort) };
  const shown = filterProducts(list, query);
  const brands = [...new Set(list.map((p) => p.brand))].sort();
  const star = query.q && shown.length ? shown.find((p) => p.colors[0].cutout) : face;
  return (
    <main>
      <div className="banner">
        <div className="wrap banner-in">
          <div>
          <h1>{query.q ? `Results for “${query.q}”` : title}</h1>
          {blurb && !query.q && <p className="lede">{blurb}</p>}
          </div>
          {star && <span className="banner-photo"><Photo product={star} cutout sizes="420px" priority alt="" /></span>}
        </div>
      </div>
      <div className="wrap page">
      <div className="listing-head">
        <p className="result-count" role="status">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
        <Filters query={query} brands={brands} />
      </div>
      {shown.length ? (
        <ul className="grid">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</ul>
      ) : (
        <div className="empty">
          <h2>Nothing matches that</h2>
          <p>Try a different brand or budget, or search for a shorter word such as “charger”.</p>
          <Link href={base} className="btn">Clear filters</Link>
        </div>
      )}
      </div>
    </main>
  );
}
