"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "../Logo";

const links = [
  { href: "/admin", name: "Home", icon: "M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4z" },
  { href: "/admin/orders", name: "Orders", icon: "M5 7.500h14l-1 13H6zM8.500 10V6.500a3.500 3.500 0 0 1 7 0V10" },
  { href: "/admin/products", name: "Products", icon: "M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" },
  { href: "/admin/prices", name: "Prices", long: "Prices and stock", icon: "M12 3.500h8.500V12L12 20.500 3.500 12zM16.500 7.500h.01" },
  { href: "/admin/delivery", name: "Delivery", long: "Delivery fees", icon: "M2 6h12v11H2zM14 10h4.500l3.500 3.500V17h-8M6.500 19.500h.01M17.500 19.500h.01", pc: true },
  { href: "/admin/account", name: "More", long: "Account", icon: "M5 12h.01M12 12h.01M19 12h.01", pcIcon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500" },
];

export function AdminNav({ fresh }: { fresh: number }) {
  const path = usePathname();
  const at = (href: string) => (href === "/admin" ? path === href : path.startsWith(href)) || (href === "/admin/account" && path === "/admin/delivery" ? "within" : false);
  return (
    <nav className="admin-nav" aria-label="Admin">
      <Link href="/admin" className="admin-logo" aria-label="Admin home"><Logo /></Link>
      {links.map((l) => (
        <Link key={l.href} href={l.href} data-pc={l.pc} data-within={at(l.href) === "within" || undefined} aria-current={at(l.href) === true ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={l.icon} className={l.pcIcon && "on-phone"} />{l.pcIcon && <path d={l.pcIcon} className="on-pc" />}</svg>
          <span className={l.long && "on-phone"}>{l.name}</span>{l.long && <span className="on-pc">{l.long}</span>}
          {l.name === "Orders" && fresh > 0 && <b className="count" aria-label={`${fresh} new`}>{fresh}</b>}
        </Link>
      ))}
      <Link href="/" className="admin-shop" target="_blank">View the shop</Link>
    </nav>
  );
}
