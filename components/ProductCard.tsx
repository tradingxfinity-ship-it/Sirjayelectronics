import Link from "next/link";
import { percentOff, soldOut, type Product } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

export function ProductCard({ product: p }: { product: Product }) {
  return (
    <li className="card" data-sold={soldOut(p) || undefined} style={{ "--tint": p.tint } as React.CSSProperties}>
      <div className="card-stage">
        <span className="card-photo"><Photo product={p} sizes="(max-width: 640px) 45vw, (max-width: 960px) 30vw, 290px" alt="" /></span>
        {!soldOut(p) && p.was && <span className="off">{percentOff(p)}% off</span>}
        <AddButton product={p} className="quick-add">Add</AddButton>
      </div>
      <Link href={`/product/${p.slug}`} className="card-link">
        <span className="card-brand">{p.brand}</span>
        <span className="card-name">{p.name}</span>
        <span className="card-price">{p.options && <small>From </small>}{naira(p.price)}{p.was && <s><span className="sr">was </span>{naira(p.was)}</s>}</span>
      </Link>
    </li>
  );
}
