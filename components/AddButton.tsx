"use client";
import { addToCart } from "@/lib/cart";
import { soldOut, type Product } from "@/lib/products";

export function AddButton({ product: p, color, className, children }: { product: Product; color?: string; className: string; children: React.ReactNode }) {
  return (
    <button className={className} disabled={soldOut(p)} aria-label={soldOut(p) ? `${p.name} is sold out` : typeof children === "string" && children.length > 6 ? undefined : `Add ${p.name} to cart`}
      onClick={() => addToCart({ slug: p.slug, color: color ?? p.colors[0].name, option: p.options?.[0].label, qty: 1 })}>
      {soldOut(p) && typeof children === "string" ? "Sold out" : children}
    </button>
  );
}
