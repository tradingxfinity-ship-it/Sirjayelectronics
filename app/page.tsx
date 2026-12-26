import Image from "next/image";
import Link from "next/link";
import { AddButton } from "@/components/AddButton";
import { Deals } from "@/components/Deals";
import { DeliveryCheck } from "@/components/DeliveryCheck";
import { Hero } from "@/components/Hero";
import { Lineup } from "@/components/Lineup";
import { Photo } from "@/components/Photo";
import { PowerCheck } from "@/components/PowerCheck";
import { ProductCard } from "@/components/ProductCard";
import { Spotlight } from "@/components/Spotlight";
import { categories, getProduct, pick } from "@/lib/products";
import { naira } from "@/lib/store-config";

const phones = pick("iphone-16", "pixel-9-pro-xl", "xiaomi-15", "tecno-spark-20-pro");
const xm5 = getProduct("sony-wh-1000xm5")!;

const phoneBudgets = [
  { href: "/shop/phones?budget=100k-300k", label: "₦100,000 to ₦300,000" },
  { href: "/shop/phones?budget=300k-700k", label: "₦300,000 to ₦700,000" },
  { href: "/shop/phones?budget=over-700k", label: "Over ₦700,000" },
];

export default function Home() {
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
                <span className="tile-photo"><Photo product={getProduct(c.face)!} sizes="(max-width: 700px) 90vw, 620px" alt="" /></span>
                {c.slug === "electronics" && <span className="tile-photo tile-photo-back"><Photo product={getProduct("fridge-side-by-side")!} sizes="320px" alt="" /></span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Spotlight />
      <Deals />

      <section className="audio">
        <Image src="/scenes/audio.webp" alt="A woman with short blue hair listening to music on black over-ear headphones" fill sizes="100vw" className="audio-photo" />
        <div className="wrap audio-in">
          <div>
            <h2>Your music. Nobody’s generator.</h2>
            <p>Noise cancelling that turns the street down and leaves the song alone.</p>
          </div>
          <div className="audio-card">
            <span><Photo product={xm5} sizes="110px" alt="" /></span>
            <p><Link href={`/product/${xm5.slug}`}>{xm5.brand} {xm5.name}</Link><b>{naira(xm5.price)}</b></p>
            <AddButton product={xm5} className="btn btn-gold">Add</AddButton>
          </div>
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
      <PowerCheck />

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
