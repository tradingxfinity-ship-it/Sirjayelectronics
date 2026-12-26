import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, type RawQuery } from "@/components/Listing";
import { categories, collections, getProduct, products } from "@/lib/products";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<RawQuery> };

function find(slug: string) {
  const c = categories.find((c) => c.slug === slug);
  if (c) return { ...c, list: products.filter((p) => p.category === c.slug) };
  const group = collections.find((g) => g.slug === slug);
  return group && { ...group, list: group.items.flatMap((s) => getProduct(s) ?? []) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = find(category);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const c = find(category);
  if (!c) notFound();
  return <Listing title={c.name} blurb={c.blurb} list={c.list} raw={await searchParams} base={`/shop/${c.slug}`} face={getProduct(c.face)!} />;
}
