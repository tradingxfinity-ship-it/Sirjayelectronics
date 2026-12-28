import type { Metadata } from "next";
import Link from "next/link";
import { ProductList } from "@/components/admin/ProductList";
import { requireAdmin } from "@/lib/admin";
import { toProduct } from "@/lib/catalogue";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Products" };
const said: Record<string, string> = { added: "Product added. It’s in the shop now.", changed: "Changes saved. The shop shows them now.", deleted: "Product deleted." };

export default async function Products({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const list = (await db()`select * from products order by place, created_at desc`).map(toProduct);
  const { saved } = await searchParams;
  return (
    <>
      <header className="admin-head"><h1>Products</h1><Link href="/admin/products/new" className="btn btn-gold">Add a product</Link></header>
      {saved && said[saved] && <p className="note" role="status">{said[saved]}</p>}
      <ProductList list={list} />
    </>
  );
}
