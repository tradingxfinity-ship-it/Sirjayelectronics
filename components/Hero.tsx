"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { pick, products } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

// Each slide is a kind of product. `items` stand side by side: [slug, height as a share of the tallest, wide screens only].
type Item = [slug: string, height: number, wideOnly?: boolean];
const groups: { word: string; href: string; light: string; category?: string; items: Item[] }[] = [
  { word: "Phones", href: "/shop/phones", category: "phones", light: "#e0a94a", items: [["iphone-16", 80, true], ["galaxy-s25-ultra", 86], ["iphone-16-pro-max", 100], ["infinix-note-40-pro", 86], ["tecno-spark-20-pro", 80, true]] },
  { word: "Televisions", href: "/shop?q=television", light: "#5a8cf0", items: [["smart-tv-65", 84], ["smart-tv-43", 56]] },
  { word: "Appliances", href: "/shop/electronics", category: "electronics", light: "#1fc58a", items: [["table-fan", 48, true], ["fridge-freezer", 93], ["washing-machine-7kg", 56], ["fridge-side-by-side", 100], ["microwave", 25, true]] },
  { word: "Laptops", href: "/shop?q=laptop", light: "#5aa2f0", items: [["dell-laptop", 76], ["macbook-air-13", 92]] },
  { word: "Audio", href: "/shop?q=audio", light: "#e0a94a", items: [["jbl-flip", 46], ["sony-wh-1000xm5", 100], ["galaxy-buds", 44]] },
];
// Width divided by height of each cut-out, so a group can be sized to fit any screen.
const shape: Record<string, number> = {
  "iphone-16": 0.49, "galaxy-s25-ultra": 1.023, "iphone-16-pro-max": 0.659, "infinix-note-40-pro": 0.499, "tecno-spark-20-pro": 0.511,
  "smart-tv-65": 1.56, "smart-tv-43": 1.572, "table-fan": 0.743, "fridge-freezer": 0.362, "washing-machine-7kg": 0.716, "fridge-side-by-side": 0.508, "microwave": 1.827,
  "dell-laptop": 1.235, "macbook-air-13": 1.025, "jbl-flip": 1.908, "sony-wh-1000xm5": 0.823, "galaxy-buds": 0.957,
};
const GAP = 4;
const span = (items: Item[]) => items.reduce((sum, [slug, h]) => sum + h * shape[slug] + GAP, -GAP);
const slides = groups.map((g) => ({
  ...g,
  from: Math.min(...products.filter((p) => (g.category ? p.category === g.category : g.items.some(([slug]) => slug === p.slug))).map((p) => p.price)),
  face: pick(g.items.reduce((a, b) => (b[1] > a[1] ? b : a))[0])[0],
  products: g.items.map(([slug, h, wideOnly]) => ({ product: pick(slug)[0], h, w: h * shape[slug], wideOnly })),
  wide: span(g.items),
  narrow: span(g.items.filter((i) => !i[2])),
}));

export function Hero() {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing || held) return;
    const t = setTimeout(() => setAt((n) => (n + 1) % slides.length), 5500);
    return () => clearTimeout(t);
  }, [at, playing, held]);

  function tilt(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
    stage.current.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
  }

  const now = slides[at];
  return (
    <section className="hero" ref={stage} onPointerMove={tilt} style={{ "--light": now.light } as React.CSSProperties}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-stage">
        {slides.map((s, i) => (
          <div key={s.word} className="hero-slide" data-on={i === at || undefined} data-past={i < at || undefined}>
            <span className="hero-word" aria-hidden="true" style={{ "--len": s.word.length } as React.CSSProperties}>{s.word}</span>
            <div className="hero-group">
              <div className="hero-row" style={{ "--wide": s.wide, "--narrow": s.narrow, "--gap": GAP } as React.CSSProperties}>
                {s.products.map(({ product, h, w, wideOnly }, n) => (
                  <Link key={product.slug} href={`/product/${product.slug}`} aria-label={`${product.brand} ${product.name}`} data-wide-only={wideOnly}
                    style={{ "--h": h, "--w": w, "--n": n } as React.CSSProperties}>
                    <Photo product={product} sizes="(max-width: 700px) 60vw, 560px" priority={i === 0} alt="" />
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
          <p>{now.word} from <b>{naira(now.from)}</b></p>
          <Link href={now.href} className="btn btn-gold">Shop {now.word.toLowerCase()}</Link>
        </div>
        <div className="hero-picks">
          {slides.map((s, i) => (
            <button key={s.word} aria-label={`Show ${s.word.toLowerCase()}`} aria-pressed={i === at} onClick={() => { setAt(i); setPlaying(false); }}>
              <Photo product={s.face} sizes="64px" alt="" />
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
