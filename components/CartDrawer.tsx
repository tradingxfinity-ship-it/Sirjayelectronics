"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ADDED, lineId, useCart } from "@/lib/cart";
import { useShop } from "@/lib/shop";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

export function CartDrawer() {
  const { getProduct, subtotal, unitPrice } = useShop();
  const dialog = useRef<HTMLDialogElement>(null);
  const lines = useCart();
  const [latest, setLatest] = useState<string[]>([]);
  useEffect(() => {
    const open = (e: Event) => {
      setLatest((e as CustomEvent<string[]>).detail);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    addEventListener(ADDED, open);
    return () => removeEventListener(ADDED, open);
  }, []);
  const close = () => dialog.current?.close();
  // Newest first, so what was just added is always in view.
  const shown = [...lines].sort((a, b) => Number(latest.includes(lineId(b))) - Number(latest.includes(lineId(a))));
  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="drawer-title" onClick={(e) => e.target === dialog.current && close()}>
      <div className="drawer-in">
        <div className="drawer-head">
          <h2 id="drawer-title">Added to your cart</h2>
          <button onClick={close} className="icon-btn" aria-label="Close cart"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg></button>
        </div>
        <ul>
          {shown.map((l) => {
            const p = getProduct(l.slug)!;
            const id = lineId(l);
            return (
              <li key={id + (latest.includes(id) ? l.qty : "")} data-new={latest.includes(id) || undefined}>
                <span className="thumb" style={{ background: p.tint }}><Photo product={p} color={l.color} sizes="88px" alt="" /></span>
                <span><b>{p.brand} {p.name}</b><small>{[l.color, l.option].filter(Boolean).join(", ")}</small><small>{l.qty} × {naira(unitPrice(l))}</small></span>
              </li>
            );
          })}
        </ul>
        <div className="drawer-foot">
          <p><span>Subtotal</span><b>{naira(subtotal(lines))}</b></p>
          <Link href="/checkout" onClick={close} className="btn btn-gold btn-wide">Check out</Link>
          <Link href="/cart" onClick={close} className="btn btn-ghost btn-wide">View cart</Link>
        </div>
      </div>
    </dialog>
  );
}
