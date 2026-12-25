"use client";
import Link from "next/link";
import { lineId, MAX_QTY, setQty, subtotal, unitPrice, useCart, useReady } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

export function EmptyCart() {
  return (
    <div className="empty">
      <h2>Your cart is empty</h2>
      <p>Add a product and it will stay here until you’re ready to order.</p>
      <Link href="/shop" className="btn">See all products</Link>
    </div>
  );
}

export function CartView() {
  const lines = useCart();
  const ready = useReady();
  if (!ready) return <div className="loading" />;
  if (!lines.length) return <EmptyCart />;
  return (
    <div className="split">
      <ul className="lines">
        {lines.map((l) => {
          const p = getProduct(l.slug)!;
          const id = lineId(l);
          return (
            <li key={id}>
              <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true"><span className="thumb" style={{ background: p.tint }}><Photo product={p} color={l.color} sizes="112px" alt="" /></span></Link>
              <div>
                <Link href={`/product/${p.slug}`} className="line-name">{p.brand} {p.name}</Link>
                <p className="muted">{[l.color, l.option].filter(Boolean).join(", ")}</p>
                <div className="qty">
                  <button onClick={() => setQty(id, l.qty - 1)} disabled={l.qty === 1} aria-label={`One fewer ${p.name}`}>−</button>
                  <span aria-live="polite">{l.qty}</span>
                  <button onClick={() => setQty(id, l.qty + 1)} disabled={l.qty === MAX_QTY} aria-label={`One more ${p.name}`}>+</button>
                  <button className="text-btn" onClick={() => setQty(id, 0)} aria-label={`Remove ${p.name}`}>Remove</button>
                </div>
              </div>
              <p className="line-price">{naira(unitPrice(l) * l.qty)}</p>
            </li>
          );
        })}
      </ul>
      <aside className="summary">
        <dl><div className="total"><dt>Subtotal</dt><dd>{naira(subtotal(lines))}</dd></div></dl>
        <p className="muted">Delivery is added at checkout, once you choose your state.</p>
        <Link href="/checkout" className="btn btn-gold btn-wide">Check out</Link>
      </aside>
    </div>
  );
}
