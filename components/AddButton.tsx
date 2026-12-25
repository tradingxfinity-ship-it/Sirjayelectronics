"use client";
import { addToCart } from "@/lib/cart";
import type { Product } from "@/lib/products";

export function AddButton({ product: p, color, className, children }: { product: Product; color?: string; className: string; children: React.ReactNode }) {
  return (
    <button className={className} aria-label={typeof children === "string" && children.length > 6 ? undefined : `Add ${p.name} to cart`}
      onClick={() => addToCart({ slug: p.slug, color: color ?? p.colors[0].name, option: p.options?.[0].label, qty: 1 })}>
      {children}
    </button>
  );
}
