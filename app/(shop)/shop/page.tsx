import type { Metadata } from "next";
import { connection } from "next/server";
import { BannerScene } from "@/components/BannerScene";
import { ShopResults, ShopSearch } from "@/components/ShopBrowser";
import { mixed } from "@/lib/filter";
import { getCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Shop", description: "Every phone, gadget, accessory and home appliance in one place. Search, filter by type, price and brand, and order." };

export default async function Shop() {
  await connection(); // the filters come from the address, so each visit is rendered fresh
  return (
    <main>
      <div className="banner"><div className="wrap banner-in banner-shop"><div><h1>Shop</h1><ShopSearch /></div><BannerScene name="shop" /></div></div>
      <ShopResults list={mixed((await getCatalogue()).products)} />
    </main>
  );
}
