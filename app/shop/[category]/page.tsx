import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, type RawQuery } from "@/components/Listing";
import { categories, getProduct, products } from "@/lib/products";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<RawQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = categories.find((c) => c.slug === category);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const c = categories.find((c) => c.slug === category);
  if (!c) notFound();
  return <Listing title={c.name} blurb={c.blurb} list={products.filter((p) => p.category === c.slug)} raw={await searchParams} base={`/shop/${c.slug}`} face={getProduct(c.face)!} />;
}
