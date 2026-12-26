import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

export type ShelfItem = { product: Product; color?: string; note?: ReactNode };

/** Several products standing in a row on a coloured section. Swipes sideways on phones. */
export function Shelf({ items, showBrand }: { items: ShelfItem[]; showBrand?: boolean }) {
  return (
    <ul className="shelf">
      {items.map(({ product: p, color, note }) => (
        <li key={p.slug + color}>
          <span className="shelf-photo"><Photo product={p} color={color} sizes="(max-width: 640px) 55vw, 280px" alt="" /></span>
          <Link href={`/product/${p.slug}`}>{showBrand && `${p.brand} `}{p.name}</Link>
          {note}
          <p><span>{p.options && "From "}<b>{naira(p.price)}</b></span><AddButton product={p} color={color} className="shelf-add">Add</AddButton></p>
        </li>
      ))}
    </ul>
  );
}
