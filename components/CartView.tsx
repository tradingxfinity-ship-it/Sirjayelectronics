"use client";
import Link from "next/link";
import { useState } from "react";
import { clearCart, deliveryState, lineId, MAX_QTY, putBack, setQty, useCart, useReady, type Line } from "@/lib/cart";
import { pickFrom, soldOut, type Category, type Product } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { naira } from "@/lib/store-config";
import { BannerScene } from "./BannerScene";
import { Deals } from "./Deals";
import { Photo } from "./Photo";
import { ProductCard } from "./ProductCard";
import { Starts } from "./Starts";

// What to suggest under the cart, by what is already in it.
const goesWith: Record<Category, string[]> = {
  phones: ["fast-charger-67w", "oraimo-spacebuds-2", "power-bank-10000", "usb-c-cable", "apple-watch"],
  accessories: ["oraimo-spacebuds-fit", "oraimo-boompop-air", "power-bank-10000", "fast-charger-67w", "apple-watch"],
  gadgets: ["power-bank-10000", "oraimo-spacebox-active", "usb-c-cable", "oraimo-boompop-pro", "fast-charger-67w"],
  electronics: ["itel-power-tank", "table-fan", "oraimo-spacebox-max", "microwave", "bluetti-ac50b"],
};

function suggestions(lines: Line[], products: Product[]) {
  const inCart = new Set(lines.map((l) => l.slug));
  const kinds = [...new Set(pickFrom(products, lines.map((l) => l.slug)).map((p) => p.category))];
  // One from each kind in turn, so a mixed cart gets a mixed row.
  const mixed = [0, 1, 2, 3, 4].flatMap((i) => kinds.map((k) => goesWith[k][i]));
  return [...new Set([...pickFrom(products, mixed), ...products])].filter((p) => !inCart.has(p.slug) && !soldOut(p)).slice(0, 4);
}

const bin = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.5h13M8 5V3.2h4V5M5.2 5.5l.7 11.3h8.2l.7-11.3M8.4 8.8v4.8M11.6 8.8v4.8" /></svg>;

export function EmptyCart({ children }: { children?: React.ReactNode }) {
  return (
    <main>
      <div className="banner">
        <div className="wrap banner-in">
          <div>
            <h1>Your cart is empty</h1>
            <p className="lede">Anything you add will wait here until you’re ready to order.</p>
            <Link href="/shop" className="btn btn-gold btn-big">Start shopping</Link>
          </div>
          <BannerScene name="cart" />
        </div>
      </div>
      {children && <div className="wrap cart-note-row">{children}</div>}
      <Starts title="Where do you want to start?" />
      <Deals />
    </main>
  );
}

export function CartView() {
  const { products, getProduct, unitPrice, subtotal, deliveryFor, states } = useShop();
  const lines = useCart();
  const ready = useReady();
  const [state, setState] = useState(deliveryState.get);
  const [removed, setRemoved] = useState<{ lines: Line[]; at: number; note: string } | null>(null);

  if (!ready) return <main><div className="banner cart-top"><div className="wrap"><h1>Your cart</h1></div></div><div className="loading" /></main>;

  // Shown until something else is removed, so a slip of the thumb is easy to fix.
  const undo = removed?.lines.some((r) => !lines.some((l) => lineId(l) === lineId(r))) && (
    <p className="cart-undo" role="status">
      <span>{removed.note}</span>
      <button onClick={() => { putBack(removed.lines, removed.at); setRemoved(null); }}>Undo</button>
    </p>
  );
  if (!lines.length) return <EmptyCart>{undo}</EmptyCart>;

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const goods = subtotal(lines);
  const saved = lines.reduce((sum, l) => { const p = getProduct(l.slug)!; return sum + (p.was ? (p.was - p.price) * l.qty : 0); }, 0);
  const delivery = deliveryFor(state);
  const total = goods + (delivery?.fee ?? 0);

  return (
    <main>
      <div className="banner cart-top">
        <div className="wrap">
          <h1>Your cart</h1>
          <button className="cart-clear" onClick={() => { setRemoved({ lines, at: 0, note: "Cart cleared" }); clearCart(); scrollTo({ top: 0 }); }}>{bin}Clear cart</button>
        </div>
      </div>
      <div className="wrap cart">
        <div className="cart-main">
          {undo}
          <ul className="cart-lines">
            {lines.map((l, at) => {
              const p = getProduct(l.slug)!;
              const id = lineId(l);
              return (
                <li key={id}>
                  <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true" className="thumb"><Photo product={p} color={l.color} sizes="(max-width: 640px) 110px, 150px" alt="" /></Link>
                  <div className="cart-what">
                    <Link href={`/product/${p.slug}`} className="line-name">{p.brand} {p.name}</Link>
                    <p className="muted">{[l.color, l.option].filter(Boolean).join(", ")}</p>
                    {soldOut(p) ? <p className="error">Sold out. Remove it to order the rest.</p> : l.qty === p.stock && <p className="stock-left">That’s all we have left</p>}
                  </div>
                  <p className="cart-price">
                    <b>{naira(unitPrice(l) * l.qty)}</b>
                    {l.qty > 1 && <small>{naira(unitPrice(l))} each</small>}
                  </p>
                  <div className="cart-tools">
                    <div className="stepper" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button onClick={() => setQty(id, l.qty - 1)} disabled={l.qty === 1} aria-label={`One fewer ${p.name}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10h11" /></svg></button>
                      <span aria-live="polite">{l.qty}</span>
                      <button onClick={() => setQty(id, l.qty + 1)} disabled={l.qty >= Math.min(MAX_QTY, p.stock ?? MAX_QTY)} aria-label={`One more ${p.name}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4.5v11M4.5 10h11" /></svg></button>
                    </div>
                    <button className="cart-remove" onClick={() => { setRemoved({ lines: [l], at, note: `${p.name} removed` }); setQty(id, 0); }} aria-label={`Remove ${p.name}`}>
                      {bin}Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <aside className="cart-sum">
          <h2>Order summary</h2>
          <label>
            Deliver to
            <select value={state} onChange={(e) => { setState(e.target.value); deliveryState.set(e.target.value); }}>
              <option value="">Choose your state</option>
              {states.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <dl aria-live="polite">
            <div><dt>Subtotal, {count} {count === 1 ? "item" : "items"}</dt><dd>{naira(goods)}</dd></div>
            <div><dt>Delivery{delivery && <small>{delivery.days}</small>}</dt><dd>{delivery ? naira(delivery.fee) : "Choose a state"}</dd></div>
            <div className="total"><dt>Total</dt><dd>{naira(total)}</dd></div>
          </dl>
          {saved > 0 && <p className="cart-saved">You’re saving {naira(saved)}</p>}
          <Link href="/checkout" className="btn btn-gold btn-wide btn-big">Check out</Link>
          <Link href="/shop" className="cart-more">Keep shopping</Link>
        </aside>
      </div>
      <section className="wrap cart-also">
        <h2>Goes well with your order</h2>
        <ul className="grid">{suggestions(lines, products).map((p) => <ProductCard key={p.slug} product={p} />)}</ul>
      </section>
      <div className="cart-bar">
        <p><small>{delivery ? "Total" : "Total before delivery"}</small><b>{naira(total)}</b></p>
        <Link href="/checkout" className="btn btn-gold">Check out</Link>
      </div>
    </main>
  );
}
