"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addToCart } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

const phone = getProduct("iphone-16-pro-max")!;

/** Pinned section: scrolling moves from the whole phone, to its cameras, to the colours. */
export function Spotlight() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [color, setColor] = useState(phone.colors[0].name);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const r = root.current!.getBoundingClientRect();
      const p = -r.top / (r.height - innerHeight);
      setStep(p < 0.3 ? 0 : p < 0.68 ? 1 : 2);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);

  return (
    <section className="spot" ref={root} data-step={step} aria-label={phone.name}>
      <div className="spot-pin">
        <div className="wrap spot-grid">
          <div className="spot-copy">
            <div data-on={step === 0 || undefined}>
              <h2>Titanium, all the way round</h2>
              <p>A 6.9-inch screen in a frame that’s strong, but light in the hand.</p>
            </div>
            <div data-on={step === 1 || undefined}>
              <h2>Get closer without moving</h2>
              <p>Three cameras, up to 48 megapixels, with a 5x zoom that reaches the stage from the back row.</p>
            </div>
            <div data-on={step === 2 || undefined} inert={step !== 2}>
              <h2>Pick your titanium</h2>
              <div className="spot-colors">
                {phone.colors.map((c) => (
                  <button key={c.name} aria-pressed={c.name === color} onClick={() => setColor(c.name)}><i style={{ background: c.hex }} />{c.name}</button>
                ))}
              </div>
              <p className="spot-price">From {naira(phone.price)}</p>
              <div className="actions">
                <button className="btn btn-gold" onClick={() => addToCart({ slug: phone.slug, color, option: phone.options![0].label, qty: 1 })}>Add to cart</button>
                <Link href={`/product/${phone.slug}`} className="btn btn-line">View details</Link>
              </div>
            </div>
          </div>
          <div className="spot-stage">
            {phone.colors.map((c) => (
              <span key={c.name} className="spot-phone" data-on={c.name === color || undefined}>
                <Photo product={phone} color={c.name} sizes="(max-width: 900px) 100vw, 1400px" alt={c.name === color ? `${phone.name} in ${c.name}` : ""} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
