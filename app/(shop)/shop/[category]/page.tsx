import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BannerScene } from "@/components/BannerScene";
import { ShopResults, ShopSearch } from "@/components/ShopBrowser";
import { getCatalogue } from "@/lib/catalogue";
import { categories, collections, type Product } from "@/lib/products";

type Props = { params: Promise<{ category: string }> };

function find(slug: string) {
  const c = categories.find((c) => c.slug === slug);
  if (c) return { ...c, has: (p: Product) => p.category === c.slug };
  const group = collections.find((g) => g.slug === slug);
  return group && { ...group, has: (p: Product) => group.types.includes(p.type) && (group.slug !== "appliances" || p.category === "electronics") };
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
        <div className="wrap banner-in banner-shop">
          <div><h1>{c.name}</h1><p className="lede">{c.blurb}</p><ShopSearch key={c.slug} within={c.name} /></div>
          <BannerScene name={c.slug} />
        </div>
      </div>
      <ShopResults list={(await getCatalogue()).products.filter(c.has)} within={c.name} />
    </main>
  );
}
