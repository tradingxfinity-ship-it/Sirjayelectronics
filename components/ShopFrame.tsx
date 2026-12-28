import Link from "next/link";
import { getCatalogue } from "@/lib/catalogue";
import { categories } from "@/lib/products";
import { ShopProvider } from "@/lib/shop";
import { storeConfig } from "@/lib/store-config";
import { CartDrawer } from "./CartDrawer";
import { Header } from "./Header";
import { Logo } from "./Logo";
import { TabBar } from "./TabBar";

/** What surrounds every shop page: header, cart, footer and phone menu. The admin dashboard has its own. */
export async function ShopFrame({ children }: { children: React.ReactNode }) {
  return (
    <ShopProvider catalogue={await getCatalogue()}>
      <Header />
      <CartDrawer />
      {children}
      <footer className="footer">
        <div className="wrap footer-row">
          <Logo />
          <nav aria-label="Footer">
            {categories.map((c) => <Link key={c.slug} href={`/shop/${c.slug}`}>{c.name}</Link>)}
            <Link href="/shop">Shop all</Link>
          </nav>
          {!storeConfig.live && <p>This is a preview. Products, prices and deals are samples, and orders are not real.</p>}
        </div>
      </footer>
      <TabBar />
    </ShopProvider>
  );
}
