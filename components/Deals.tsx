"use client";
import Link from "next/link";
import { useRef } from "react";
import { percentOff, soldOut } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

export function Deals() {
  const deals = useShop().products.filter((p) => p.was && !soldOut(p)).sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 12);
  const rail = useRef<HTMLUListElement>(null);
  const move = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.7, behavior: "smooth" });
  if (!deals.length) return null;
  return (
    <section className="deals">
      <div className="wrap deals-head">
        <h2>Big price drops</h2>
        <div className="rail-nav">
          <button onClick={() => move(-1)} aria-label="Previous deals"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" /></svg></button>
          <button onClick={() => move(1)} aria-label="More deals"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg></button>
        </div>
      </div>
      <ul className="rail" ref={rail}>
        {deals.map((p) => (
          <li key={p.slug} className="deal">
            <span className="deal-photo"><Photo product={p} sizes="(max-width: 640px) 75vw, 320px" alt="" /></span>
            <span className="deal-off" aria-hidden="true">−{percentOff(p)}%</span>
            <div className="deal-foot">
              <p>
                <Link href={`/product/${p.slug}`}><span className="deal-brand">{p.brand} </span>{p.name}</Link>
                <b>{naira(p.price)}</b><s><span className="sr">was </span>{naira(p.was!)}</s>
              </p>
              <AddButton product={p} className="btn btn-gold">Add</AddButton>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
