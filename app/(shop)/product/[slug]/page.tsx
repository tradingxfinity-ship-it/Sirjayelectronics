import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { getCatalogue } from "@/lib/catalogue";
import { categories, pickFrom, soldOut } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getCatalogue()).products.map((p) => ({ slug: p.slug }));

const find = async (slug: string) => (await getCatalogue()).products.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  return p ? { title: `${p.brand} ${p.name}`, description: p.summary } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await find((await params).slug);
  if (!p) notFound();
  const { products } = await getCatalogue();
  const category = categories.find((c) => c.slug === p.category)!;
  const related = products
    .filter((o) => o.category === p.category && o.slug !== p.slug && !soldOut(o))
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 4);
  const extras = pickFrom(products, (p.category === "phones" ? ["fast-charger-67w", "power-bank-10000", "oraimo-spacebuds-2"] : p.category === "electronics" ? ["jackery-explorer-2000", "split-ac", "microwave", "table-fan"] : p.category === "accessories" ? ["iphone-16", "oraimo-spacebuds-2", "power-bank-10000"] : ["usb-c-cable", "power-bank-10000", "fast-charger-67w"])).filter((o) => o.slug !== p.slug && !soldOut(o)).slice(0, 3);
  return (
    <main className="wrap page product-page">
      <nav aria-label="Breadcrumb" className="crumbs"><Link href="/shop">Shop all</Link><span aria-hidden="true">/</span><Link href={`/shop/${category.slug}`}>{category.name}</Link></nav>
      <ProductView key={p.slug} product={p} extras={extras} />
      {related.length > 0 && <section className="section">
        <h2>Similar prices in {category.name.toLowerCase()}</h2>
        <ul className="grid">{related.map((o) => <ProductCard key={o.slug} product={o} />)}</ul>
      </section>}
    </main>
  );
}
