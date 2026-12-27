import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Photo } from "@/components/Photo";
import { ShopResults } from "@/components/ShopBrowser";
import { categories, collections, getProduct, products } from "@/lib/products";

type Props = { params: Promise<{ category: string }> };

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

export default async function CategoryPage({ params }: Props) {
  await connection(); // the filters come from the address, so each visit is rendered fresh
  const { category } = await params;
  const c = find(category);
  if (!c) notFound();
  return (
    <main>
      <div className="banner">
        <div className="wrap banner-in">
          <div><h1>{c.name}</h1><p className="lede">{c.blurb}</p></div>
          <span className="banner-photo"><Photo product={getProduct(c.face)!} cutout sizes="420px" priority alt="" /></span>
        </div>
      </div>
      <ShopResults list={c.list} />
    </main>
  );
}
