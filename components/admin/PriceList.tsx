"use client";
import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { savePrices, type Result } from "@/app/admin/actions";
import type { StoredProduct } from "@/lib/catalogue";
import { categories } from "@/lib/products";
import { NumberBox } from "./bits";
import { matches } from "./ProductList";

type Edit = { price?: number; stock?: number };

/** Every price and stock count in one list, saved together. */
export function PriceList({ list, lowFirst }: { list: StoredProduct[]; lowFirst: boolean }) {
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [q, setQ] = useState("");
  const [kind, setKind] = useState(lowFirst ? "low" : "");
  const [result, setResult] = useState<Result>({});
  const [saving, save] = useTransition();
  const changed = list.flatMap((p) => {
    const e = edits[p.slug];
    if (!e) return [];
    const c = { slug: p.slug, ...("price" in e && e.price !== p.price ? { price: e.price } : {}), ...("stock" in e && e.stock !== p.stock ? { stock: e.stock ?? null } : {}) };
    return Object.keys(c).length > 1 ? [c] : [];
  });
  // Warn before closing the page with changes that aren't saved.
  const unsaved = changed.length > 0;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [unsaved]);
  const edit = (slug: string, e: Edit) => { setEdits((all) => ({ ...all, [slug]: { ...all[slug], ...e } })); setResult({}); };
  const shown = list.filter((p) => matches(p, q.trim()) && (!kind || (kind === "low" ? p.stock !== undefined && p.stock <= 3 : p.category === kind)));
  const kinds = [{ slug: "", name: "All" }, { slug: "low", name: "Running low" }, ...categories];
  return (
    <>
      <input type="search" className="find-box" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a product" aria-label="Find a product" />
      <div className="tabs" role="group" aria-label="Show">{kinds.map((k) => <button key={k.slug} aria-pressed={kind === k.slug} onClick={() => setKind(k.slug)}>{k.name}</button>)}</div>
      {shown.length ? (
        <ul className="panel prices">
          {shown.map((p) => {
            const e = edits[p.slug] ?? {};
            const price = "price" in e ? e.price : p.price, stock = "stock" in e ? e.stock : p.stock;
            return (
              <li key={p.slug} className="price-row" data-changed={changed.some((c) => c.slug === p.slug) || undefined}>
                <span className="thumb"><Image src={p.colors[0].image} alt="" fill sizes="64px" className="photo" /></span>
                <span className="row-what"><b>{p.name}</b><small>{p.brand}{p.hidden && ", hidden"}</small></span>
                <label>Price<NumberBox money value={price} onChange={(n) => edit(p.slug, { price: n })} aria-label={`Price of ${p.brand} ${p.name}`} /></label>
                <label>In stock<NumberBox value={stock} onChange={(n) => edit(p.slug, { stock: n })} placeholder="Not counted" aria-label={`${p.brand} ${p.name} in stock`} /></label>
              </li>
            );
          })}
        </ul>
      ) : <p className="panel pad quiet">{kind === "low" ? "Everything you count has more than 3 left." : "No product matches that."}</p>}
      {(unsaved || result.ok || result.error) && (
        <div className="save-bar">
          {result.error && <p className="note note-bad" role="alert">{result.error}</p>}
          {!unsaved && result.ok && <p className="note" role="status">{result.ok}</p>}
          {unsaved && <><button type="button" className="btn btn-ghost btn-big" onClick={() => { setEdits({}); setResult({}); }} disabled={saving}>Undo</button>
            <button type="button" className="btn btn-gold btn-big" disabled={saving} onClick={() => save(async () => setResult(await savePrices(changed).catch(() => ({ error: "That didn’t save. Check your internet and try again." }))))}>{saving ? "Saving" : `Save ${changed.length} ${changed.length === 1 ? "change" : "changes"}`}</button></>}
        </div>
      )}
    </>
  );
}
