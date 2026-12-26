import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import Link from "next/link";
import { CartDrawer } from "@/components/CartDrawer";
import { Header } from "@/components/Header";
import { Logo } from "@/components/Logo";
import { TabBar } from "@/components/TabBar";
import { categories } from "@/lib/products";
import { storeConfig } from "@/lib/store-config";
import "./globals.css";

// latin-ext carries the naira sign.
const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font" });

export const metadata: Metadata = {
  title: { default: "Sirjay: phones, gadgets and electronics in Nigeria", template: "%s | Sirjay" },
  description: "Shop phones, accessories, gadgets, TVs, fridges, washing machines and ACs, delivered to every state in Nigeria.",
  robots: storeConfig.live ? undefined : { index: false },
};
export const viewport: Viewport = { themeColor: "#022c1f", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={mona.variable}>
      <body>
        <Header />
        <CartDrawer />
        {children}
        <footer className="footer">
          <div className="wrap footer-row">
            <Logo />
            <nav aria-label="Footer">
              {categories.map((c) => <Link key={c.slug} href={`/shop/${c.slug}`}>{c.name}</Link>)}
              <Link href="/shop">All products</Link>
            </nav>
            {!storeConfig.live && <p>This is a preview. Products, prices and deals are samples, and orders are not real.</p>}
          </div>
        </footer>
        <TabBar />
      </body>
    </html>
  );
}
