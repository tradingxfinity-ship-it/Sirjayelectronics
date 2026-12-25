import Image from "next/image";
import type { Product } from "@/lib/products";

/** A product cut-out, fitted inside its (positioned) parent. */
export function Photo({ product: p, color, sizes, priority, alt }: { product: Product; color?: string; sizes: string; priority?: boolean; alt?: string }) {
  const c = p.colors.find((c) => c.name === color) ?? p.colors[0];
  return <Image src={c.image} alt={alt ?? `${p.brand} ${p.name}`} fill sizes={sizes} preload={priority} decoding={priority ? "sync" : "async"} className="photo" />;
}
