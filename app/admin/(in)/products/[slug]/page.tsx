import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";
import { toProduct } from "@/lib/catalogue";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Change a product" };

export default async function EditProduct({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const [[row], brands] = await Promise.all([
    db()`select * from products where slug = ${(await params).slug}`,
    db()`select distinct brand from products where brand <> '' order by brand`,
  ]);
  if (!row) notFound();
  return <ProductForm product={toProduct(row)} brands={brands.map((b) => b.brand)} />;
}
