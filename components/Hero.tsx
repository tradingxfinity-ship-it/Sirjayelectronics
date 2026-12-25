"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { pick } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

// `word` is the giant type behind the product, `light` the colour of its backlight.
const slides = [
  { slug: "iphone-16-pro-max", word: "Pro Max", light: "#e0a94a", scale: 1 },
  { slug: "sony-wh-1000xm5", word: "Silence", light: "#1fc58a", scale: 0.86 },
  { slug: "galaxy-s25-ultra", word: "Ultra", light: "#5aa2f0", scale: 0.92 },
  { slug: "dualsense", word: "Play on", light: "#9b8cf5", scale: 0.86 },
].map((s) => ({ ...s, product: pick(s.slug)[0] }));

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
      <div className="hero-stage" aria-hidden="true">
        {slides.map((s, i) => (
          <div key={s.slug} className="hero-slide" data-on={i === at || undefined} data-past={i < at || undefined}>
            <span className="hero-word" style={{ "--len": s.word.length } as React.CSSProperties}>{s.word}</span>
            <span className="hero-product" style={{ "--s": s.scale } as React.CSSProperties}><Photo product={s.product} sizes="(max-width: 700px) 90vw, 760px" priority={i === 0} alt="" /></span>
          </div>
        ))}
      </div>
      <div className="wrap hero-foot">
        <h1>Phones, gadgets and electronics, delivered across Nigeria</h1>
        <div className="hero-buy">
          <p><Link href={`/product/${now.slug}`}>{now.product.brand} {now.product.name}</Link><b>{naira(now.product.price)}</b></p>
          <div className="actions">
            <AddButton product={now.product} className="btn btn-gold">Add to cart</AddButton>
            <Link href={`/product/${now.slug}`} className="btn btn-line">View details</Link>
          </div>
        </div>
        <div className="hero-picks">
          {slides.map((s, i) => (
            <button key={s.slug} aria-label={`Show ${s.product.name}`} aria-pressed={i === at} onClick={() => { setAt(i); setPlaying(false); }}>
              <Photo product={s.product} sizes="64px" alt="" />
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
