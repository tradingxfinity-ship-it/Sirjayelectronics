"use client";
import Link from "next/link";
import { useState } from "react";
import { getProduct } from "@/lib/products";
import { Shelf, type ShelfItem } from "./Shelf";

const list = (...slugs: string[]): ShelfItem[] => slugs.map((s) => ({ product: getProduct(s)! }));
const iphones: ShelfItem[] = ["iphone-17-pro-max", "iphone-16-pro-max", "iphone-16"].flatMap((s) => {
  const product = getProduct(s)!;
  return product.colors.map((c) => ({ product, color: c.name, note: <small>{c.name}</small> }));
}).filter((i) => i.color !== "Ultramarine");
// Four in each, so the cards stay the same size and in the same places when you switch.
const kinds = [
  { name: "iPhones", href: "/shop/phones?brand=Apple", items: iphones },
  { name: "Android phones", href: "/shop/phones", items: list("galaxy-s25-ultra", "pixel-9-pro-xl", "infinix-note-40-pro", "tecno-spark-20-pro"), brand: true },
  { name: "Laptops and tablets", href: "/shop/gadgets", items: list("macbook-air-13", "macbook-pro-14", "dell-laptop", "ipad-pro"), brand: true },
  { name: "Home electronics", href: "/shop/electronics", items: list("smart-tv-65", "fridge-side-by-side", "washing-machine-7kg", "split-ac"), brand: true },
];

/** One kind of product at a time, with a button for each kind. */
export function Kinds() {
  const [at, setAt] = useState(0);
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
        <Shelf key={now.name} items={now.items} showBrand={now.brand} boxed />
        <Link href={now.href} className="btn btn-line">{now.href === "/shop/gadgets" ? "Shop all gadgets" : now.href === "/shop/phones" ? "Shop all phones" : `Shop all ${now.name.replace("Home ", "")}`}</Link>
      </div>
    </section>
  );
}
