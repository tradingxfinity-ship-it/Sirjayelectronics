import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap page">
      <div className="empty">
        <h1>We can’t find that page</h1>
        <p>The link may be old, or the product may no longer be sold.</p>
        <Link href="/shop" className="btn">See all products</Link>
      </div>
    </main>
  );
}
