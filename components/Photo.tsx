import Image from "next/image";
import type { Product } from "@/lib/products";

/** A product's square photo, filling its (positioned) parent. `cutout` uses the version without a background, for featured spots only. */
export function Photo({ product: p, color, cutout, sizes, priority, alt }: { product: Product; color?: string; cutout?: boolean; sizes: string; priority?: boolean; alt?: string }) {
  const c = p.colors.find((c) => c.name === color) ?? p.colors[0];
  return <Image src={(cutout && c.cutout) || c.image} alt={alt ?? `${p.brand} ${p.name}`} fill sizes={sizes} preload={priority} decoding={priority ? "sync" : "async"} className={cutout ? "photo cutout" : "photo"} />;
}

/** A cut-out picture for decoration, by file name. It stays the same whatever is in the shop. */
export function Art({ file, sizes, priority }: { file: string; sizes: string; priority?: boolean }) {
  return <Image src={`/products/${file}.webp`} alt="" fill sizes={sizes} preload={priority} decoding={priority ? "sync" : "async"} className="photo cutout" />;
}
