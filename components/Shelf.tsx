import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

export type ShelfItem = { product: Product; color?: string; note?: ReactNode };

/** Several products in a row on a coloured section. Swipes sideways on phones. `boxed` puts each one in a white card. */
export function Shelf({ items, showBrand, boxed }: { items: ShelfItem[]; showBrand?: boolean; boxed?: boolean }) {
  return (
    <ul className={boxed ? "shelf shelf-boxed" : "shelf"}>
      {items.map(({ product: p, color, note }) => (
        <li key={p.slug + color}>
          <span className="shelf-photo"><Photo product={p} color={color} sizes="(max-width: 640px) 55vw, 280px" alt="" /></span>
          {boxed && showBrand && <small>{p.brand}</small>}
          <Link href={`/product/${p.slug}`}>{!boxed && showBrand && `${p.brand} `}{p.name}</Link>
          {note}
          <p><span>{p.options && !boxed && "From "}<b>{naira(p.price)}</b></span><AddButton product={p} color={color} className="shelf-add">{boxed ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg> : "Add"}</AddButton></p>
        </li>
      ))}
    </ul>
  );
}
