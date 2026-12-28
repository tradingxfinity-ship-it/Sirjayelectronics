"use client";
import Link from "next/link";
import { useState } from "react";
import { fill, type Product } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { Shelf, type ShelfItem } from "./Shelf";

// Four in each, so the cards stay the same size and in the same places when you switch.
const kinds: { name: string; href: string; first: string[]; pool: (p: Product) => boolean; brand?: boolean }[] = [
  { name: "iPhones", href: "/shop/phones?brand=Apple", first: ["iphone-17-pro-max", "iphone-16-pro-max", "iphone-16"], pool: (p) => p.type === "phones" && p.brand === "Apple" },
  { name: "Android phones", href: "/shop/phones", first: ["galaxy-s25-ultra", "pixel-9-pro-xl", "infinix-note-40-pro", "tecno-spark-20-pro"], pool: (p) => p.type === "phones" && p.brand !== "Apple", brand: true },
  { name: "Laptops and tablets", href: "/shop/gadgets", first: ["macbook-air-13", "macbook-pro-14", "dell-laptop", "ipad-pro"], pool: (p) => p.type === "laptops" || p.type === "tablets", brand: true },
  { name: "Home electronics", href: "/shop/electronics", first: ["smart-tv-65", "fridge-side-by-side", "washing-machine-7kg", "split-ac"], pool: (p) => p.category === "electronics", brand: true },
];

function itemsFor(list: Product[], { name, first, pool }: (typeof kinds)[number]): ShelfItem[] {
  const four = fill(list, first, 4, pool);
  if (name !== "iPhones") return four.map((product) => ({ product }));
  // One colour of each model, then their other colours, until there are four. Blue is left out of the sample set.
  const models = four.flatMap((product) => product.colors.filter((c) => c.name !== "Ultramarine" || product.colors.length === 1).map((c, n) => ({ product, color: c.name, n })));
  const chosen = [...models].sort((a, b) => a.n - b.n).slice(0, 4);
  return models.filter((m) => chosen.includes(m));
}

/** One kind of product at a time, with a button for each kind. */
export function Kinds() {
  const [at, setAt] = useState(0);
  const { products } = useShop();
  const now = kinds[at];
  return (
    <section className="kinds">
      <div className="wrap">
        <div className="section-head">
          <h2>{now.name}</h2>
          <div className="kind-picks" role="group" aria-label="Kind of product">
            {kinds.map((k, i) => <button key={k.name} aria-pressed={i === at} onClick={() => setAt(i)}>{k.name}</button>)}
          </div>
        </div>
        <Shelf key={now.name} items={itemsFor(products, now)} showBrand={now.brand} boxed />
        <Link href={now.href} className="btn btn-line">{now.href === "/shop/gadgets" ? "Shop all gadgets" : now.href === "/shop/phones" ? "Shop all phones" : `Shop all ${now.name.replace("Home ", "")}`}</Link>
      </div>
    </section>
  );
}
