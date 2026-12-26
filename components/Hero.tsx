"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pick } from "@/lib/products";
import { Photo } from "./Photo";

// Each slide is a kind of product. `gap` is the space between products (negative overlaps them), `tuck` how far they overlap on phones. `items` stand side by side: [slug, height as a share of the tallest], `enter` is how the products arrive, and `em` is how wide the word is set, so every word fills a phone screen.
type Item = [slug: string, height: number, extra?: { color?: string; front?: boolean }];
const groups: { word: string; enter: "fan" | "power" | "drop" | "open" | "beat"; em: number; href: string; light: string; gap: number; tuck: number; items: Item[] }[] = [
  { word: "Phones", enter: "fan", em: 4.05, href: "/shop/phones", light: "#e0a94a", gap: -5, tuck: 12, items: [["galaxy-s25-ultra", 86], ["iphone-16-pro-max", 100], ["infinix-note-40-pro", 86]] },
  { word: "Televisions", enter: "power", em: 5.85, href: "/shop/televisions", light: "#5a8cf0", gap: -22, tuck: 56, items: [["smart-tv-55", 66], ["smart-tv-65", 88, { front: true }], ["smart-tv-43", 56]] },
  { word: "Appliances", enter: "drop", em: 6.05, href: "/shop/appliances", light: "#1fc58a", gap: 2, tuck: -4, items: [["fridge-freezer", 93], ["washing-machine-7kg", 56], ["fridge-side-by-side", 100]] },
  { word: "Laptops", enter: "open", em: 4.4, href: "/shop/laptops", light: "#5aa2f0", gap: -14, tuck: 32, items: [["dell-laptop", 72], ["macbook-air-13", 94, { front: true }], ["macbook-pro-14", 74]] },
  { word: "Audio", enter: "beat", em: 3.2, href: "/shop/audio", light: "#e0a94a", gap: -16, tuck: 30, items: [["jbl-flip", 50, { color: "Red", front: true }], ["sony-wireless-headphones", 84], ["sony-wh-1000xm5", 100], ["jbl-flip", 40, { front: true }], ["galaxy-buds", 32, { front: true }]] },
];
// Width divided by height of each cut-out, so a group can be sized to fit any screen.
const shape: Record<string, number> = {
  "galaxy-s25-ultra": 1.023, "iphone-16-pro-max": 0.659, "infinix-note-40-pro": 0.499,
  "smart-tv-65": 1.56, "smart-tv-43": 1.572, "smart-tv-55": 1.636, "fridge-freezer": 0.362, "washing-machine-7kg": 0.716, "fridge-side-by-side": 0.508,
  "dell-laptop": 1.235, "macbook-air-13": 1.025, "macbook-pro-14": 1.37, "jbl-flip": 1.908, "jbl-flip Red": 1.524, "sony-wh-1000xm5": 0.823, "sony-wireless-headphones": 1.006, "galaxy-buds": 0.957,
};
const wide = ([slug, h, extra]: Item) => h * (shape[`${slug} ${extra?.color}`] ?? shape[slug]);
const span = (items: Item[], gap: number) => items.reduce((sum, item) => sum + wide(item) + gap, -gap);
const slides = groups.map((g) => ({
  ...g,
  products: g.items.map((item, i) => { const [slug, h, extra] = item; return { product: pick(slug)[0], h, w: wide(item), color: extra?.color, front: extra?.front || (g.items.length === 3 && h === 100), side: i - (g.items.length - 1) / 2 }; }),
  wide: span(g.items, g.gap),
  narrow: span(g.items, -g.tuck),
}));

export function Hero() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing || held) return;
    const t = setTimeout(() => setAt((n) => (n + 1) % slides.length), 3500);
    return () => clearTimeout(t);
  }, [at, playing, held]);

  const now = slides[at];
  return (
    <section className="hero" style={{ "--light": now.light } as React.CSSProperties}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-stage">
        {slides.map((s, i) => (
          <div key={s.word} className="hero-slide" data-enter={s.enter} data-on={i === at || undefined}>
            <span className="hero-word" aria-hidden="true" style={{ "--em": s.em } as React.CSSProperties}>{[...s.word].map((c, n) => <i key={n} style={{ "--n": n } as React.CSSProperties}>{c}</i>)}</span>
            <div className="hero-group">
              <div className="hero-row" style={{ "--wide": s.wide, "--narrow": s.narrow, "--gap": s.gap, "--tuck": s.tuck } as React.CSSProperties}>
                {s.products.map(({ product, h, w, color, front, side }, n) => (
                  <Link key={n} href={s.href} tabIndex={n ? -1 : undefined} aria-hidden={n ? true : undefined} aria-label={`Shop ${s.word.toLowerCase()}`} data-front={front || undefined}
                    style={{ "--h": h, "--w": w, "--n": n, "--side": side } as React.CSSProperties}>
                    <Photo product={product} color={color} cutout sizes="(max-width: 700px) 60vw, 560px" priority={i === 0} alt="" />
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
            <button key={s.word} className="hero-tab" aria-pressed={i === at} title={s.word} onClick={() => { setAt(i); setPlaying(false); }}>
              <span>{s.word}</span>
            </button>
          ))}
          <button className="hero-pause" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M6 4h3v12H6zM11 4h3v12h-3z" /> : <path d="M6 3.5 16 10 6 16.5z" />}</svg>
          </button>
        </div>
      </div>
    </section>
  );
}
