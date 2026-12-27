"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pick } from "@/lib/products";
import { Photo } from "./Photo";

// Each slide is a kind of product. `gap` is the space between products (negative overlaps them), `tuck` how far they overlap on phones. `items` stand side by side: [slug, height as a share of the tallest], `enter` is how the products arrive, and `em` is how wide the word is set, so every word fills a phone screen. `fan` spreads the products like a hand of cards; its number is the width of the whole fan, and `tilt` straightens a phone that leans in its photo. `over` stands a product in front of the one before it, by that much.
type Item = [slug: string, height: number, extra?: { color?: string; front?: boolean; tilt?: number; cutout?: string; over?: number }];
const groups: { word: string; enter: "fan" | "power" | "drop" | "open" | "beat"; em: number; href: string; light: string; gap: number; tuck: number; fan?: number; items: Item[] }[] = [
  { word: "Phones", enter: "fan", em: 4.05, href: "/shop/phones", light: "#e0a94a", gap: 0, tuck: 0, fan: 164, items: [["tecno-spark-20-pro", 82, { tilt: 5 }], ["pixel-9-pro-xl", 82, { tilt: 2.4 }], ["iphone-17-pro-max", 82], ["infinix-note-40-pro", 82, { tilt: 3.5 }], ["galaxy-s25-ultra", 82, { cutout: "/products/galaxy-s25-ultra-front.webp" }]] },
  { word: "Televisions", enter: "power", em: 5.85, href: "/shop/televisions", light: "#5a8cf0", gap: -22, tuck: 56, items: [["smart-tv-55", 66], ["smart-tv-65", 88, { front: true }], ["smart-tv-43", 56]] },
  { word: "Electronics", enter: "drop", em: 5.85, href: "/shop/electronics", light: "#1fc58a", gap: 2, tuck: -4, items: [["washing-machine-7kg", 54], ["fridge-freezer", 93], ["fridge-side-by-side", 100], ["firman-generator", 53, { front: true, over: 41 }]] },
  { word: "Laptops", enter: "open", em: 4.4, href: "/shop/laptops", light: "#5aa2f0", gap: -14, tuck: 32, items: [["dell-laptop", 72], ["macbook-air-13", 94, { front: true }], ["macbook-pro-14", 74]] },
  { word: "Audio", enter: "beat", em: 3.2, href: "/shop/audio", light: "#e0a94a", gap: -12, tuck: 14, items: [["oraimo-spacebuds-fit", 46, { front: true }], ["oraimo-boompop-air", 84], ["oraimo-spacebox-max", 100, { front: true }], ["oraimo-boompop-pro", 82], ["oraimo-spacebuds-2", 54, { front: true }]] },
];
// Width divided by height of each cut-out, so a group can be sized to fit any screen.
const shape: Record<string, number> = {
  "tecno-spark-20-pro": 0.511, "pixel-9-pro-xl": 0.483, "iphone-17-pro-max": 0.485, "infinix-note-40-pro": 0.499, "galaxy-s25-ultra": 0.47,
  "smart-tv-65": 1.56, "smart-tv-43": 1.572, "smart-tv-55": 1.636, "fridge-freezer": 0.362, "washing-machine-7kg": 0.716, "fridge-side-by-side": 0.508, "firman-generator": 1.212,
  "dell-laptop": 1.235, "macbook-air-13": 1.025, "macbook-pro-14": 1.37, "oraimo-spacebuds-fit": 0.7, "oraimo-boompop-air": 0.63, "oraimo-spacebox-max": 0.565, "oraimo-boompop-pro": 0.75, "oraimo-spacebuds-2": 0.7,
};
const wide = ([slug, h, extra]: Item) => h * (shape[`${slug} ${extra?.color}`] ?? shape[slug]);
const span = (items: Item[], gap: number) => items.reduce((sum, item) => sum + wide(item) + gap - (item[2]?.over ?? 0), -gap);
const slides = groups.map((g) => ({
  ...g,
  products: g.items.map((item, i) => { const [slug, h, extra] = item; return { product: pick(slug)[0], h, w: wide(item), color: extra?.color, tilt: extra?.tilt, cutout: extra?.cutout, over: extra?.over, front: extra?.front || (g.items.length === 3 && h === 100), side: i - (g.items.length - 1) / 2 }; }),
  wide: g.fan ?? span(g.items, g.gap),
  narrow: g.fan ? g.fan - 10 : span(g.items, -g.tuck),
}));

export function Hero() {
  const [at, setAt] = useState(0);
  // Only someone moving through the slide by keyboard holds it, so the link they are on doesn't vanish.
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setAt((n) => (n + 1) % slides.length), 3500);
    return () => clearTimeout(t);
  }, [at, held]);

  const now = slides[at];
  return (
    <section className="hero" style={{ "--light": now.light } as React.CSSProperties}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))} onBlur={() => setHeld(false)}>
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-stage">
        {slides.map((s, i) => (
          <div key={s.word} className="hero-slide" data-enter={s.enter} data-on={i === at || undefined}>
            <span className="hero-word" aria-hidden="true" style={{ "--em": s.em } as React.CSSProperties}>{[...s.word].map((c, n) => <i key={n} style={{ "--n": n } as React.CSSProperties}>{c}</i>)}</span>
            <div className="hero-group">
              <div className="hero-row" style={{ "--wide": s.wide, "--narrow": s.narrow, "--gap": s.gap, "--tuck": s.tuck } as React.CSSProperties}>
                {s.products.map(({ product, h, w, color, front, side, tilt, cutout, over }, n) => (
                  <Link key={n} href={s.href} tabIndex={n ? -1 : undefined} aria-hidden={n ? true : undefined} aria-label={`Shop ${s.word.toLowerCase()}`} data-front={front || undefined} data-over={over ? "" : undefined}
                    style={{ "--h": h, "--w": w, "--n": n, "--side": side, "--tilt": `${tilt ?? 0}deg`, "--over": over } as React.CSSProperties}>
                    <Photo product={product} color={color} cutout={cutout ?? true} sizes="(max-width: 700px) 60vw, 560px" priority={i === 0} alt="" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="wrap hero-foot">
        <h1>Phones, gadgets and home electronics, delivered across Nigeria</h1>
        <div className="hero-buy">
          <Link href={now.href} className="btn btn-gold">Shop {now.word.toLowerCase()}</Link>
        </div>
        <div className="hero-tabs" role="group" aria-label="Show products">
          {slides.map((s, i) => (
            <button key={s.word} className="hero-tab" aria-pressed={i === at} title={s.word} onClick={() => setAt(i)}>
              <span>{s.word}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
