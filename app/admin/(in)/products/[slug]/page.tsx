import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";
import { allBrands, oneProduct } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Change a product" };

export default async function EditProduct({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const [product, brands] = await Promise.all([oneProduct((await params).slug), allBrands()]);
  if (!product) notFound();
  return <ProductForm product={product} brands={brands} />;
}
