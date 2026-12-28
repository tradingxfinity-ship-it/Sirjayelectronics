"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addToCart } from "@/lib/cart";
import { soldOut } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

type Spot = { slug: string; at: [number, number, number, number]; shelf?: boolean; label?: string };

// One room for each budget. A bigger budget adds more appliances, not only dearer ones.
// `at` is in centimetres: left edge, height off the floor, width, height.
const plans: { name: string; items: Spot[] }[] = [
  { name: "Budget", items: [
    { slug: "fridge-single-door", at: [50, 0, 55, 103] },
    { slug: "washing-machine-twin-tub", at: [165, 0, 78, 92] },
    { slug: "smart-tv-43", at: [296, 98, 98, 62] },
    { slug: "table-fan", at: [327, 0, 35, 47] },
    { slug: "microwave", at: [462, 95, 50, 27], shelf: true },
  ] },
  { name: "Mid-range", items: [
    { slug: "fridge-double-door", at: [42, 0, 55, 156], label: "Double-door fridge" },
    { slug: "split-ac", at: [140, 160, 100, 30] },
    { slug: "washing-machine-7kg", at: [160, 0, 60, 84] },
    { slug: "smart-tv-55", at: [278, 92, 123, 75] },
    { slug: "bluetti-ac50b", at: [321, 0, 38, 30], label: "Power station" },
    { slug: "microwave", at: [475, 105, 50, 27], shelf: true },
    { slug: "table-fan", at: [482, 0, 35, 47] },
  ] },
  { name: "Premium", items: [
    { slug: "fridge-side-by-side", at: [15, 0, 91, 179] },
    { slug: "split-ac", at: [115, 158, 100, 30] },
    { slug: "washing-machine-7kg", at: [135, 0, 60, 84] },
    { slug: "smart-tv-65", at: [240, 95, 145, 93] },
    { slug: "bluetti-ac50b", at: [244, 0, 38, 30], label: "Power station" },
    { slug: "table-fan", at: [328, 0, 35, 47] },
    { slug: "tower-ac", at: [423, 0, 37, 187], label: "Standing AC" },
    { slug: "firman-generator", at: [494, 0, 78, 64], label: "Generator" },
    { slug: "microwave-42l", at: [506, 122, 54, 31], shelf: true },
  ] },
];

/** Appliances for a whole house at three budgets, drawn to scale. Swipes sideways on phones. */
export function Lineup() {
  const { getProduct } = useShop();
  // Anything sold out or taken off the shop leaves the room.
  const rooms = plans.map((r) => ({ ...r, items: r.items.filter((i) => { const p = getProduct(i.slug); return p && !soldOut(p); }) }));
  const totals = rooms.map((r) => r.items.reduce((n, i) => n + getProduct(i.slug)!.price, 0));
  const [at, setAt] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  // Which sides still have products out of sight.
  const [more, setMore] = useState({ left: false, right: true });
  const look = () => {
    const el = scroller.current;
    if (el) setMore({ left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 });
  };
  useEffect(() => {
    look();
    const watch = new ResizeObserver(look);
    if (scroller.current) watch.observe(scroller.current);
    return () => watch.disconnect();
  }, [at]);
  const addAll = () => addToCart(...rooms[at].items.map(({ slug }) => {
    const p = getProduct(slug)!;
    return { slug, color: p.colors[0].name, option: p.options?.[0].label, qty: 1 };
  }));
  const move = (dir: number) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.75, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (rooms.some((r) => !r.items.length)) return null;
  return (
    <section className="lineup" aria-labelledby="lineup-title">
      <div className="wrap section-head">
        <div>
          <h2 id="lineup-title">Kit out the whole house</h2>
          <p>A bigger budget gets you more.</p>
        </div>
        <div className="lineup-buy">
          <button className="btn btn-gold" onClick={addAll}>Add all {rooms[at].items.length} for {naira(totals[at])}</button>
          <Link href="/shop/electronics" className="btn btn-line">See all electronics</Link>
        </div>
        <div className="budgets" role="group" aria-label="Budget">
          {rooms.map((r, i) => <button key={r.name} aria-pressed={i === at} onClick={() => setAt(i)}>{r.name}<small><span>{r.items.length} items, </span>{naira(totals[i])}</small></button>)}
        </div>
      </div>
      <div className="wrap swipe-hint" hidden={!more.left && !more.right}>
        <span>Swipe to see all {rooms[at].items.length}</span>
        <button onClick={() => move(-1)} disabled={!more.left} aria-label="Previous appliances"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" /></svg></button>
        <button onClick={() => move(1)} disabled={!more.right} data-nudge={!more.left || undefined} aria-label="More appliances"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg></button>
      </div>
      <div key={at} ref={scroller} onScroll={look} data-left={more.left || undefined} data-right={more.right || undefined} className="room-scroll" tabIndex={0} role="group" aria-label={`${rooms[at].name} appliances`}>
        <ul className="room" style={{ "--end": Math.max(...rooms[at].items.map((i) => i.at[0] + i.at[2])), "--top": Math.max(...rooms[at].items.map((i) => i.at[1] + i.at[3])) } as React.CSSProperties}>
          {rooms[at].items.map(({ slug, at: [x, y, w, h], shelf, label }) => {
            const p = getProduct(slug)!;
            return (
              <li key={slug} data-shelf={shelf} data-wall={y > 0 || undefined} style={{ "--x": x, "--y": y, "--w": w, "--h": h } as React.CSSProperties}>
                <Link href={`/product/${slug}`}>
                  <span className="room-photo"><Photo product={p} cutout sizes={`${w * 3}px`} alt="" /></span>
                  <span className="room-tag">{label ?? p.name}<b>{naira(p.price)}</b></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
