import Image from "next/image";
import Link from "next/link";
import { AddButton } from "@/components/AddButton";
import { Deals } from "@/components/Deals";
import { DeliveryCheck } from "@/components/DeliveryCheck";
import { Hero } from "@/components/Hero";
import { Kinds } from "@/components/Kinds";
import { Lineup } from "@/components/Lineup";
import { Art, Photo } from "@/components/Photo";
import { PowerStations } from "@/components/PowerStations";
import { ProductCard } from "@/components/ProductCard";
import { getCatalogue } from "@/lib/catalogue";
import { categories, fill } from "@/lib/products";
import { naira } from "@/lib/store-config";

const phoneBudgets = [
  { href: "/shop/phones?budget=100k-300k", label: "₦100,000 to ₦300,000" },
  { href: "/shop/phones?budget=300k-700k", label: "₦300,000 to ₦700,000" },
  { href: "/shop/phones?budget=over-700k", label: "Over ₦700,000" },
];

export default async function Home() {
  const { products } = await getCatalogue();
  const phones = fill(products, ["iphone-16", "pixel-9-pro-xl", "xiaomi-15", "tecno-spark-20-pro"], 4, (p) => p.type === "phones");
  const audio = fill(products, ["oraimo-boompop-pro", "oraimo-spacebox-active", "oraimo-spacebuds-2"], 3, (p) => p.type === "audio");
  return (
    <main>
      <Hero />

      <section className="wrap section">
        <h2>What are you after?</h2>
        <ul className="bento">
          {categories.map((c) => (
            <li key={c.slug} className={`tile tile-${c.slug}`}>
              <Link href={`/shop/${c.slug}`}>
                <span className="tile-copy"><b>{c.name}</b>{c.blurb}</span>
                <span className="tile-photo"><Art file={c.face} sizes="(max-width: 700px) 90vw, 620px" /></span>
                {c.slug === "electronics" && <span className="tile-photo tile-photo-back"><Art file="fridge-side-by-side" sizes="320px" /></span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Kinds />
      <Deals />

      <section className="audio">
        <Image src="/scenes/audio.webp" alt="A woman with short blue hair listening to music on black over-ear headphones" fill sizes="100vw" className="audio-photo" />
        <div className="wrap audio-in">
          <div>
            <h2>Headphones, speakers and earbuds</h2>
            <Link href="/shop/audio" className="btn btn-line">Shop all audio</Link>
          </div>
          <ul className="audio-list">
            {audio.map((p) => (
              <li key={p.slug} className="audio-card">
                <span><Photo product={p} sizes="110px" alt="" /></span>
                <p><Link href={`/product/${p.slug}`}>{p.brand} {p.name}</Link><b>{naira(p.price)}</b></p>
                <AddButton product={p} className="btn btn-gold">Add</AddButton>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Phones for every budget</h2>
          <ul className="budget-links">{phoneBudgets.map((b) => <li key={b.href}><Link href={b.href}>{b.label}</Link></li>)}</ul>
        </div>
        <ul className="grid">{phones.map((p) => <ProductCard key={p.slug} product={p} />)}</ul>
      </section>

      <Lineup />
      <PowerStations />

      <section className="delivery">
        <Image src="/scenes/night-road.webp" alt="" fill sizes="100vw" className="delivery-photo" />
        <div className="wrap delivery-in">
          <h2>From our shelf to all 36 states and Abuja</h2>
          <DeliveryCheck />
        </div>
      </section>
    </main>
  );
}
