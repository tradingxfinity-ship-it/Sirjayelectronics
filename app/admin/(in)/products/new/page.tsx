import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProduct() {
  await requireAdmin();
  const brands = await db()`select distinct brand from products where brand <> '' order by brand`;
  return <ProductForm brands={brands.map((b) => b.brand)} />;
}
