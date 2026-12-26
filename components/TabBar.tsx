"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";

export const CartIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11h10.2L20 7.5H6M9 19.5h.01M16.5 19.5h.01" /></svg>;

/** Phone-only menu within thumb reach. Product and checkout pages have their own bottom action. */
export function TabBar() {
  const path = usePathname();
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  if (path.startsWith("/product/") || path.startsWith("/checkout")) return null;
  const search = () => {
    scrollTo({ top: 0 });
    document.querySelector<HTMLInputElement>(".search input")?.focus();
  };
  return (
    <nav className="tab-bar" aria-label="Main menu">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4z" /></svg>Home</Link>
      <Link href="/shop" aria-current={path.startsWith("/shop") ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" /></svg>Shop</Link>
      <button onClick={search}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 10.8a6.2 6.2 0 1 1-12.4 0 6.2 6.2 0 0 1 12.4 0zM15.4 15.4 20 20" /></svg>Search</button>
      <Link href="/cart" aria-current={path === "/cart" ? "page" : undefined}><CartIcon />Cart{count > 0 && <span className="count">{count}</span>}</Link>
    </nav>
  );
}
