"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { pick } from "@/lib/products";
import { Photo } from "./Photo";

// Each slide is a kind of product. `gap` is the space between products (negative overlaps them), `tuck` how far they overlap on phones. `items` stand side by side: [slug, height as a share of the tallest, wide screens only].
type Item = [slug: string, height: number, wideOnly?: boolean];
const groups: { word: string; href: string; light: string; gap: number; tuck: number; items: Item[] }[] = [
  { word: "Phones", href: "/shop/phones", light: "#e0a94a", gap: -5, tuck: 12, items: [["iphone-16", 80, true], ["galaxy-s25-ultra", 86], ["iphone-16-pro-max", 100], ["infinix-note-40-pro", 86], ["tecno-spark-20-pro", 80, true]] },
  { word: "Televisions", href: "/shop/televisions", light: "#5a8cf0", gap: 2, tuck: 40, items: [["smart-tv-65", 84], ["smart-tv-43", 56]] },
  { word: "Appliances", href: "/shop/appliances", light: "#1fc58a", gap: 2, tuck: -4, items: [["table-fan", 48, true], ["fridge-freezer", 93], ["washing-machine-7kg", 56], ["fridge-side-by-side", 100], ["microwave", 25, true]] },
  { word: "Laptops", href: "/shop/laptops", light: "#5aa2f0", gap: -6, tuck: 24, items: [["dell-laptop", 76], ["macbook-air-13", 92]] },
  { word: "Audio", href: "/shop/audio", light: "#e0a94a", gap: 0, tuck: 10, items: [["jbl-flip", 46], ["sony-wh-1000xm5", 100], ["galaxy-buds", 44]] },
];
// Width divided by height of each cut-out, so a group can be sized to fit any screen.
const shape: Record<string, number> = {
  "iphone-16": 0.49, "galaxy-s25-ultra": 1.023, "iphone-16-pro-max": 0.659, "infinix-note-40-pro": 0.499, "tecno-spark-20-pro": 0.511,
  "smart-tv-65": 1.56, "smart-tv-43": 1.572, "table-fan": 0.743, "fridge-freezer": 0.362, "washing-machine-7kg": 0.716, "fridge-side-by-side": 0.508, "microwave": 1.827,
  "dell-laptop": 1.235, "macbook-air-13": 1.025, "jbl-flip": 1.908, "sony-wh-1000xm5": 0.823, "galaxy-buds": 0.957,
};
const span = (items: Item[], gap: number) => items.reduce((sum, [slug, h]) => sum + h * shape[slug] + gap, -gap);
const slides = groups.map((g) => ({
  ...g,
  products: g.items.map(([slug, h, wideOnly]) => ({ product: pick(slug)[0], h, w: h * shape[slug], wideOnly })),
  wide: span(g.items, g.gap),
  narrow: span(g.items.filter((i) => !i[2]), -g.tuck),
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
              <div className="hero-row" style={{ "--wide": s.wide, "--narrow": s.narrow, "--gap": s.gap, "--tuck": s.tuck } as React.CSSProperties}>
                {s.products.map(({ product, h, w, wideOnly }, n) => (
                  <Link key={product.slug} href={s.href} tabIndex={n ? -1 : undefined} aria-hidden={n ? true : undefined} aria-label={`Shop ${s.word.toLowerCase()}`} data-wide-only={wideOnly} data-front={(s.products.length > 2 && h === 100) || undefined}
                    style={{ "--h": h, "--w": w, "--n": n } as React.CSSProperties}>
                    <Photo product={product} cutout sizes="(max-width: 700px) 60vw, 560px" priority={i === 0} alt="" />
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
            <button key={s.word} className="hero-tab" aria-pressed={i === at} data-run={(i === at && playing && !held) || undefined} onClick={() => { setAt(i); setPlaying(false); }}>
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
