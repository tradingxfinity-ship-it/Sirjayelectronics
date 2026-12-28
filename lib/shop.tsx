"use client";
import { createContext, useContext, useMemo } from "react";
import type { Line } from "./cart";
import { pickFrom, type Catalogue } from "./products";

function open({ products, delivery }: Catalogue) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const getProduct = (slug: string) => bySlug.get(slug);
  const unitPrice = (l: Line) => {
    const p = getProduct(l.slug);
    return p ? p.price + (p.options?.find((o) => o.label === l.option)?.add ?? 0) : 0;
  };
  return {
    products, getProduct, unitPrice,
    pick: (...slugs: string[]) => pickFrom(products, slugs),
    subtotal: (lines: Line[]) => lines.reduce((sum, l) => sum + unitPrice(l) * l.qty, 0),
    states: delivery.map((d) => d.state),
    deliveryFor: (state: string) => delivery.find((d) => d.state === state) ?? null,
    /** False once a product, colour or size has gone from the shop. */
    sells: (l: Line) => {
      const p = getProduct(l.slug);
      return !!p && p.colors.some((c) => c.name === l.color) && (l.option ? !!p.options?.some((o) => o.label === l.option) : !p.options);
    },
  };
}

const Shop = createContext<ReturnType<typeof open> | null>(null);

/** Gives every part of the shop the current products, prices and delivery fees. */
export function ShopProvider({ catalogue, children }: { catalogue: Catalogue; children: React.ReactNode }) {
  return <Shop value={useMemo(() => open(catalogue), [catalogue])}>{children}</Shop>;
}

export const useShop = () => useContext(Shop)!;
