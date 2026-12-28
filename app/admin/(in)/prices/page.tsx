import type { Metadata } from "next";
import { PriceList } from "@/components/admin/PriceList";
import { requireAdmin } from "@/lib/admin";
import { allProducts } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Prices and stock" };

export default async function Prices({ searchParams }: { searchParams: Promise<{ low?: string }> }) {
  await requireAdmin();
  const list = await allProducts(true);
  return (
    <>
      <header className="admin-head"><h1>Prices and stock</h1></header>
      <PriceList list={list} lowFirst={!!(await searchParams).low} />
    </>
  );
}
