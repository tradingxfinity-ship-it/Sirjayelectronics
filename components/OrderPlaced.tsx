"use client";
import Link from "next/link";
import { useState } from "react";
import { lastOrder, lineId, useReady } from "@/lib/cart";
import { useShop } from "@/lib/shop";
import { naira, storeConfig } from "@/lib/store-config";
import { BannerScene } from "./BannerScene";
import { Photo } from "./Photo";
import { Starts } from "./Starts";

export function OrderPlaced() {
  const ready = useReady();
  const { sells, subtotal, deliveryFor } = useShop();
  const [order] = useState(lastOrder.get);
  if (!ready) return <main><div className="banner cart-top" /><div className="loading" /></main>;

  // Opened without ordering first, such as from an old bookmark.
  if (!order) {
    return (
      <main>
        <div className="banner">
          <div className="wrap banner-in">
            <div>
              <h1>No recent order here</h1>
              <p className="lede">After you check out, your order details will show on this page.</p>
              <Link href="/shop" className="btn btn-gold btn-big">Start shopping</Link>
            </div>
            <BannerScene name="cart" />
          </div>
        </div>
        <Starts title="Where do you want to start?" />
      </main>
    );
  }

  const delivery = deliveryFor(order.state);
  const lines = order.lines.filter(sells);
  const goods = subtotal(lines);
  return (
    <main>
      <div className="banner cart-top placed-top">
        <div className="wrap">
          <svg className="placed-tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" /><path d="m14 24.5 7 7 13-14.5" /></svg>
          <div>
            <h1>Thank you for your order</h1>
            <p>{delivery ? `It should reach you in ${order.state} in ${delivery.days}.` : "We’ll be in touch about delivery."}</p>
          </div>
        </div>
      </div>
      <div className="wrap cart">
        <div className="cart-main sheet">
          {/* Until payments are connected, say plainly that nothing was ordered. */}
          {!storeConfig.live && <p className="preview-note"><b>This is a preview.</b> {order.number ? "Your test order was saved for the shop to see, but no payment was taken." : "No order was sent and no payment was taken. The order number is a sample."}</p>}
          <dl className="placed-facts">
            <div><dt>Order number</dt><dd>SJ-{order.number ?? 10001}</dd></div>
            <div><dt>Delivering to</dt><dd>{order.state}</dd></div>
            <div><dt>Payment</dt><dd>{order.method}</dd></div>
          </dl>
          <section>
            <h2>What happens next</h2>
            <ol className="placed-steps">
              <li><b>We confirm your order</b><span>You’ll get a message once your payment is in.</span></li>
              <li><b>We pack it and send it out</b><span>The courier gets your address and phone number.</span></li>
              <li><b>It arrives at your door</b><span>Keep your phone close in case the courier calls.</span></li>
            </ol>
          </section>
        </div>
        <aside className="cart-sum">
          <h2>Your order</h2>
          <OrderLines lines={lines} />
          <dl>
            <div><dt>Subtotal</dt><dd>{naira(goods)}</dd></div>
            {delivery && <div><dt>Delivery</dt><dd>{naira(delivery.fee)}</dd></div>}
            <div className="total"><dt>Total</dt><dd>{naira(goods + (delivery?.fee ?? 0))}</dd></div>
          </dl>
          <Link href="/shop" className="btn btn-gold btn-wide btn-big">Keep shopping</Link>
        </aside>
      </div>
    </main>
  );
}

/** Small list of what is being bought, for the dark summary box. */
export function OrderLines({ lines }: { lines: NonNullable<ReturnType<typeof lastOrder.get>>["lines"] }) {
  const { getProduct, unitPrice } = useShop();
  return (
    <ul className="sum-lines">
      {lines.map((l) => {
        const p = getProduct(l.slug)!;
        return (
          <li key={lineId(l)}>
            <span className="thumb"><Photo product={p} color={l.color} sizes="64px" alt="" /></span>
            <span><b>{p.name}</b><small>{[l.color, l.option, l.qty > 1 && `${l.qty} pieces`].filter(Boolean).join(", ")}</small></span>
            <span>{naira(unitPrice(l) * l.qty)}</span>
          </li>
        );
      })}
    </ul>
  );
}
