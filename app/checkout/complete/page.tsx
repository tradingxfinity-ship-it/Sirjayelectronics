import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Order placed" };
export default function Complete() {
  return (
    <main className="wrap page">
      <div className="empty">
        <h1>That’s the end of the preview checkout</h1>
        <p>No order was sent and no payment was taken. Once payments are connected, customers will see their order number and delivery date here.</p>
        <Link href="/shop" className="btn">Keep shopping</Link>
      </div>
    </main>
  );
}
