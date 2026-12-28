"use client";
import Link from "next/link";
import { useState } from "react";
import { addToCart, useCart } from "@/lib/cart";
import { percentOff, soldOut, types, type Product } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { DeliveryCheck } from "./DeliveryCheck";
import { Photo } from "./Photo";
import { CartIcon } from "./TabBar";

export function ProductView({ product: p, extras }: { product: Product; extras: Product[] }) {
  const [color, setColor] = useState(p.colors[0]);
  const [option, setOption] = useState(p.options?.[0]);
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  const [zoom, setZoom] = useState(false);
  const price = p.price + (option?.add ?? 0);
  const add = () => addToCart({ slug: p.slug, color: color.name, option: option?.label, qty: 1 });

  // The zoomed photo follows the pointer.
  function look(e: React.PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <>
      <div className="product">
        <button className="product-stage" style={{ "--tint": p.tint } as React.CSSProperties} data-zoom={zoom || undefined}
          aria-label={zoom ? "Zoom out" : "Zoom in"} onClick={(e) => { if (e.detail) look(e as unknown as React.PointerEvent<HTMLElement>); setZoom(!zoom); }} onPointerMove={look} onPointerLeave={() => setZoom(false)}>
          {p.colors.map((c, i) => (
            <span key={c.name} className="product-photo" data-on={c === color || undefined}>
              <Photo product={p} color={c.name} sizes="(max-width: 960px) 100vw, 1300px" priority={i === 0} alt={c === color ? `${p.brand} ${p.name} in ${c.name}` : ""} />
            </span>
          ))}
          <span className="zoom-hint" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx={9} cy={9} r={5.5} /><path d="M13.2 13.2 17 17M9 6.8v4.4M6.8 9h4.4" /></svg></span>
        </button>
        <div className="product-info">
          <p className="product-brand">{p.brand}</p>
          <h1>{p.name}</h1>
          {p.condition && <p>Condition: {p.condition}</p>}
          {p.summary && <p className="lede">{p.summary}</p>}
          <p className="product-price" aria-live="polite">
            {naira(price)}
            {p.was && <><s><span className="sr">was </span>{naira(p.was + (option?.add ?? 0))}</s><span className="off">{percentOff(p)}% off</span></>}
          </p>
          {p.colors.length > 1 && (
            <fieldset>
              <legend>Colour: <b>{color.name}</b></legend>
              <div className="swatches">
                {p.colors.map((c) => (
                  <label key={c.name} title={c.name}>
                    <input type="radio" name="color" checked={c === color} onChange={() => setColor(c)} aria-label={c.name} />
                    <span style={{ background: c.hex }} />
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {p.options && (
            <fieldset>
              <legend>{p.optionName ?? types.find((t) => t.slug === p.type)?.option ?? "Version"}</legend>
              <div className="choices">
                {p.options.map((o) => (
                  <label key={o.label}>
                    <input type="radio" name="option" checked={o === option} onChange={() => setOption(o)} />
                    <span>{o.label}<small>{o.add ? `+${naira(o.add)}` : "Included"}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!!p.stock && p.stock <= 3 && <p className="stock-left">Only {p.stock} left</p>}
          <button className="btn btn-gold btn-wide btn-big" onClick={add} disabled={soldOut(p)}>{soldOut(p) ? "Sold out" : "Add to cart"}</button>
          <DeliveryCheck />
        </div>
      </div>

      {p.facts.length > 0 && <dl className="facts">{p.facts.map(([big, small]) => <div key={small}><dt>{small}</dt><dd>{big}</dd></div>)}</dl>}

      <div className="details">
        {p.specs.length > 0 && <section>
          <h2>Specifications</h2>
          <dl className="specs">{p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>}
        <section>
          <h2>{p.category === "electronics" ? "More for the house" : "Goes well with it"}</h2>
          <ul className="extras">
            {extras.map((e) => (
              <li key={e.slug}>
                <span className="thumb" style={{ background: e.tint }}><Photo product={e} sizes="88px" alt="" /></span>
                <p><Link href={`/product/${e.slug}`}>{e.brand} {e.name}</Link>{naira(e.price)}</p>
                <AddButton product={e} className="btn">Add</AddButton>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="buy-bar">
        <Link href="/cart" className="bar-cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}><CartIcon />{count > 0 && <span className="count">{count}</span>}</Link>
        <p><b>{naira(price)}</b><small>{[color.name, option?.label].filter(Boolean).join(", ")}</small></p>
        <button className="btn btn-gold" onClick={add} disabled={soldOut(p)}>{soldOut(p) ? "Sold out" : "Add to cart"}</button>
      </div>
    </>
  );
}
