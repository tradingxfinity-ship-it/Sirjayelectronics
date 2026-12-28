"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { StoredProduct } from "@/lib/catalogue";
import { categories } from "@/lib/products";
import { naira } from "@/lib/store-config";

export const matches = (p: StoredProduct, q: string) => q.toLowerCase().split(/\s+/).every((w) => `${p.brand} ${p.name} ${p.keywords ?? ""}`.toLowerCase().includes(w));

export function ProductList({ list }: { list: StoredProduct[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const shown = list.filter((p) => matches(p, q.trim()) && (!kind || (kind === "hidden" ? p.hidden : p.category === kind)));
  const kinds = [{ slug: "", name: "All" }, ...categories, ...(list.some((p) => p.hidden) ? [{ slug: "hidden", name: "Hidden" }] : [])];
  return (
    <>
      <input type="search" className="find-box" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a product" aria-label="Find a product" />
      <div className="tabs" role="group" aria-label="Show">{kinds.map((k) => <button key={k.slug} aria-pressed={kind === k.slug} onClick={() => setKind(k.slug)}>{k.name}</button>)}</div>
      {shown.length ? (
        <ul className="panel two-up">
          {shown.map((p) => (
            <li key={p.slug}><Link href={`/admin/products/${p.slug}`} className="row" data-hidden={p.hidden || undefined}>
              <span className="thumb"><Image src={p.colors[0].image} alt="" fill sizes="64px" className="photo" /></span>
              <span className="row-what"><b>{p.name}</b><small>{p.brand}</small></span>
              <span className="row-end"><b>{naira(p.price)}</b>{p.hidden ? <i>Hidden</i> : p.stock !== undefined && (p.stock > 3 ? <small>{p.stock} left</small> : <i data-low={p.stock}>{p.stock ? `${p.stock} left` : "Sold out"}</i>)}</span>
            </Link></li>
          ))}
        </ul>
      ) : <p className="panel pad quiet">{list.length ? "No product matches that." : "No products yet. Add your first one."}</p>}
    </>
  );
}
