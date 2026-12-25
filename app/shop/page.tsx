import type { Metadata } from "next";
import { Listing, type RawQuery } from "@/components/Listing";
import { getProduct, products } from "@/lib/products";

export const metadata: Metadata = { title: "All products" };

export default async function Shop({ searchParams }: { searchParams: Promise<RawQuery> }) {
  return <Listing title="Everything in the shop" list={products} raw={await searchParams} base="/shop" face={getProduct("ipad-pro")!} />;
}
