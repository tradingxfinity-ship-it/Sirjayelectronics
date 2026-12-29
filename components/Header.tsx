"use client";
import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { categories } from "@/lib/products";
import { Logo } from "./Logo";
import { CartIcon } from "./TabBar";

export function Header() {
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  const path = usePathname();
  return (
    <header className="header">
      <div className="wrap header-row">
        <Link href="/" aria-label="Sirjay home"><Logo /></Link>
        <nav aria-label="Shop by category">
          <Link href="/shop" className="nav-shop" aria-current={path === "/shop" ? "page" : undefined}>Shop all</Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}`} aria-current={path === `/shop/${c.slug}` ? "page" : undefined}>{c.name}</Link>
          ))}
        </nav>
        {/* The Shop and category pages have their own, larger search box. */}
        {path !== "/shop" && !path.startsWith("/shop/") && <Form action="/shop" className="search" role="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx={9} cy={9} r={5.5} /><path d="M13.2 13.2 L17 17" /></svg>
          <input type="search" name="q" placeholder="Search" aria-label="Search products" />
        </Form>}
        <Link href="/cart" className="cart-link" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
          <CartIcon />Cart{count > 0 && <span className="count">{count}</span>}
        </Link>
      </div>
    </header>
  );
}
