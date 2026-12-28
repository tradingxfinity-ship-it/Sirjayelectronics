import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";
import { allBrands } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProduct() {
  await requireAdmin();
  return <ProductForm brands={await allBrands()} />;
}
