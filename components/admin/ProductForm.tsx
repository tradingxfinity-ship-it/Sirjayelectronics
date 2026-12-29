"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { deleteProduct, saveProduct, uploadPhoto, type Draft } from "@/app/admin/actions";
import type { StoredProduct } from "@/lib/catalogue";
import { categories, types } from "@/lib/products";
import { Confirm, NumberBox } from "./bits";
import { anyKind, examples } from "./examples";

type Fit = "fill" | "whole";
type Shot = { key: number; name: string; hex: string; image?: string; cutout?: string; file?: File; fit: Fit; busy?: boolean; error?: string };
let keys = 0;

/** Makes a square JPEG small enough to send on a slow connection. `whole` keeps the full photo on white. */
async function square(file: File, fit: Fit) {
  const url = URL.createObjectURL(file);
  try {
    const img = document.createElement("img");
    img.src = url;
    await img.decode();
    const { naturalWidth: w, naturalHeight: h } = img;
    const canvas = document.createElement("canvas");
    // 1080 is the largest size the shop shows, so the smaller try still looks sharp.
    for (const most of [1400, 1080, 800]) {
      const size = Math.min(most, Math.max(600, fit === "fill" ? Math.min(w, h) : Math.max(w, h)));
      const scale = fit === "fill" ? size / Math.min(w, h) : size / Math.max(w, h);
      canvas.width = canvas.height = size;
      const pen = canvas.getContext("2d")!;
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, size, size);
      pen.imageSmoothingQuality = "high";
      pen.drawImage(img, (size - w * scale) / 2, (size - h * scale) / 2, w * scale, h * scale);
      for (const quality of [0.9, 0.8, 0.65, 0.5]) {
        const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
        if (blob && blob.size < 900_000) return blob;
      }
    }
    throw new Error("too big");
  } finally {
    URL.revokeObjectURL(url);
  }
}
/** Long or wide photos start with everything showing, so nothing important is cut off. */
async function bestFit(file: File): Promise<Fit> {
  const b = await createImageBitmap(file).catch(() => null);
  if (!b) return "whole";
  const ratio = b.width / b.height;
  b.close();
  return ratio > 0.8 && ratio < 1.25 ? "fill" : "whole";
}

export function ProductForm({ product: p, brands }: { product?: StoredProduct; brands: string[] }) {
  const [shots, setShots] = useState<Shot[]>(() => p?.colors.map((c) => ({ ...c, key: keys++, fit: "fill" as Fit })) ?? []);
  const [d, setD] = useState({
    name: p?.name ?? "", brand: p?.brand ?? "", type: p?.type ?? "", price: p?.price, was: p?.was, stock: p?.stock, condition: p?.condition ?? "", summary: p?.summary ?? "", keywords: p?.keywords ?? "",
    hidden: p?.hidden ?? false, optionName: p?.optionName ?? "", options: (p?.options ?? []) as { label: string; add?: number }[], facts: [0, 1, 2].map((i) => p?.facts[i] ?? ["", ""]) as [string, string][], specs: p?.specs ?? [],
  });
  const [error, setError] = useState("");
  const [saving, save] = useTransition();
  const picker = useRef<HTMLInputElement>(null);
  const put = (change: Partial<typeof d>) => { setD((now) => ({ ...now, ...change })); setError(""); };
  const patch = (key: number, change: Partial<Shot>) => setShots((all) => all.map((s) => (s.key === key ? { ...s, ...change } : s)));

  // Every hint and example below follows the kind of product.
  const kind = types.find((t) => t.slug === d.type);
  const eg = examples[d.type] ?? anyKind;
  function choose(type: string) {
    // Offers that kind's usual specifications, and keeps any that have been filled in.
    const filled = d.specs.filter(([, detail]) => detail.trim());
    const usual = (examples[type]?.specs ?? []).filter(([what]) => !filled.some((f) => f[0] === what)).map(([what]) => [what, ""] as [string, string]);
    put({ type, specs: [...filled, ...usual] });
  }

  async function send(key: number, file: File, fit: Fit) {
    patch(key, { busy: true, fit, error: undefined });
    try {
      const form = new FormData();
      form.set("photo", await square(file, fit), "photo.jpg");
      const done = await uploadPhoto(form);
      patch(key, "src" in done ? { image: done.src, busy: false } : { error: done.error, busy: false });
    } catch {
      patch(key, { error: "That photo couldn’t be added. Check your internet, or try another photo.", busy: false });
    }
  }
  async function add(files: FileList | null) {
    setError("");
    const added = [...(files ?? [])].slice(0, 12 - shots.length).map((file) => ({ key: keys++, name: "", hex: "#d5dbd8", file, fit: "fill" as Fit, busy: true }));
    setShots((all) => [...all, ...added]);
    for (const s of added) await send(s.key, s.file, await bestFit(s.file));
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (shots.some((s) => s.busy)) return setError("Wait for the photos to finish uploading.");
    const draft: Draft = { ...d, colors: shots.filter((s) => s.image).map(({ name, hex, image, cutout }) => ({ name, hex, image: image!, cutout })) };
    save(async () => {
      try {
        const result = await saveProduct(p?.slug ?? null, draft);
        if (result?.error) setError(result.error);
      } catch (e) {
        // Next.js moves to the products page by throwing, so let that through.
        if (String((e as { digest?: string })?.digest).startsWith("NEXT_REDIRECT")) throw e;
        setError("That didn’t save. Check your internet and try again.");
      }
    });
  }
  const swap = <T,>(list: T[], i: number, value: T) => list.map((x, n) => (n === i ? value : x));

  return (
    <form onSubmit={submit} className="product-form">
      <Link href="/admin/products" className="back">Products</Link>
      <header className="admin-head"><h1>{p ? p.name : "Add a product"}</h1>{p && !p.hidden && <Link href={`/product/${p.slug}`} target="_blank" className="btn btn-ghost">See it in the shop</Link>}</header>

      <section className="panel pad">
        <h2>Photos</h2>
        <p className="hint">Any ordinary photo works. Add one for each colour you sell. The first one shows in the shop.</p>
        <ul className="shots">
          {shots.map((s, i) => (
            <li key={s.key}>
              <span className="shot" data-busy={s.busy || undefined}>{s.image && <Image src={s.image} alt={s.name || "Product photo"} fill sizes="220px" className="photo" />}{s.busy && <span role="status">Uploading</span>}{i === 0 && !s.busy && <b>Main photo</b>}</span>
              {s.error && <span className="error">{s.error}</span>}
              {s.file && !s.busy && (
                <span className="fit" role="group" aria-label="How the photo fits">
                  <button type="button" aria-pressed={s.fit === "whole"} onClick={() => send(s.key, s.file!, "whole")}>Whole photo</button>
                  <button type="button" aria-pressed={s.fit === "fill"} onClick={() => send(s.key, s.file!, "fill")}>Fill square</button>
                </span>
              )}
              <span className="shot-name"><input type="color" value={s.hex} onChange={(e) => patch(s.key, { hex: e.target.value })} aria-label="Colour button" /><input value={s.name} onChange={(e) => patch(s.key, { name: e.target.value })} placeholder="Colour name" aria-label="Colour name" maxLength={40} /></span>
              <span className="shot-tools">
                {i > 0 && <button type="button" className="plain" onClick={() => setShots((all) => [s, ...all.filter((x) => x !== s)])}>Make main</button>}
                <button type="button" className="plain plain-red" onClick={() => setShots((all) => all.filter((x) => x.key !== s.key))}>Remove</button>
              </span>
            </li>
          ))}
          {shots.length < 12 && <li><button type="button" className="shot shot-add" onClick={() => picker.current?.click()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z" /></svg>{shots.length ? "Add another" : "Add a photo"}</button></li>}
        </ul>
        <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </section>

      <section className="panel pad fields">
        <h2>The basics</h2>
        <label className="field">Kind of product
          <select value={d.type} onChange={(e) => choose(e.target.value)}><option value="">Choose one</option>{categories.map((c) => <optgroup key={c.slug} label={c.name}>{types.filter((t) => t.category === c.slug).map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</optgroup>)}</select>
        </label>
        <div className="two">
          <label className="field">Name<input value={d.name} onChange={(e) => put({ name: e.target.value })} placeholder={eg.name} maxLength={90} /></label>
          <label className="field">Brand<input value={d.brand} onChange={(e) => put({ brand: e.target.value })} placeholder={eg.brand} list="brands" maxLength={40} /><datalist id="brands">{brands.map((b) => <option key={b}>{b}</option>)}</datalist></label>
        </div>
        <div className="two">
          <label className="field">Price<NumberBox money value={d.price} onChange={(price) => put({ price })} /></label>
          <label className="field">Old price (optional)<NumberBox money value={d.was} onChange={(was) => put({ was })} /><small>Fill this in to show a price drop</small></label>
        </div>
        <div className="two">
          <label className="field">How many you have<NumberBox value={d.stock} onChange={(stock) => put({ stock })} /><small>Leave empty if you don’t count this one</small></label>
          <label className="field">Condition<select value={d.condition} onChange={(e) => put({ condition: e.target.value })}><option value="">Don’t show</option>{[...new Set(["New", "UK used", "Nigerian used", "Refurbished", ...(d.condition ? [d.condition] : [])])].map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <label className="field">Short description<textarea rows={3} value={d.summary} onChange={(e) => put({ summary: e.target.value })} maxLength={400} placeholder={eg.summary} /></label>
      </section>

      <details className="panel pad" open={d.options.length > 0}>
        <summary>Different versions<small>Only if you sell it in more than one, such as {eg.versions[0]} and {eg.versions[1]}</small></summary>
        <div className="fields">
          <label className="field">What’s different about them?<input value={d.optionName} onChange={(e) => put({ optionName: e.target.value })} placeholder={kind?.option ?? "Size"} maxLength={30} /></label>
          {d.options.map((o, i) => (
            <div className="pair" key={i}>
              <label className="field">Version<input value={o.label} onChange={(e) => put({ options: swap(d.options, i, { ...o, label: e.target.value }) })} placeholder={eg.versions[i ? 1 : 0]} maxLength={40} /></label>
              <label className="field">Adds to the price<NumberBox money value={o.add} onChange={(add) => put({ options: swap(d.options, i, { ...o, add }) })} placeholder="0" /></label>
              <button type="button" className="plain plain-red" onClick={() => put({ options: d.options.filter((_, n) => n !== i) })} aria-label={`Remove ${o.label || "version"}`}>Remove</button>
            </div>
          ))}
          {d.options.length < 12 && <button type="button" className="btn btn-ghost" onClick={() => put({ options: [...d.options, { label: "" }] })}>Add a version</button>}
        </div>
      </details>

      <details className="panel pad">
        <summary>Extra details<small>Highlights, specifications and search words</small></summary>
        <div className="fields">
          <h3>Three highlights</h3>
          {d.facts.map((f, i) => (
            <div className="pair" key={i}>
              <label className="field">Big text<input value={f[0]} onChange={(e) => put({ facts: swap(d.facts, i, [e.target.value, f[1]]) })} placeholder={eg.facts[i][0]} maxLength={60} /></label>
              <label className="field">Small text<input value={f[1]} onChange={(e) => put({ facts: swap(d.facts, i, [f[0], e.target.value]) })} placeholder={eg.facts[i][1]} maxLength={60} /></label>
            </div>
          ))}
          <h3>Specifications</h3>
          <p className="hint">Fill in the ones you know. Any left empty won’t show in the shop.</p>
          {d.specs.map((s, i) => (
            <div className="pair" key={i}>
              <label className="field">What<input value={s[0]} onChange={(e) => put({ specs: swap(d.specs, i, [e.target.value, s[1]]) })} placeholder={eg.specs[i]?.[0] ?? "Warranty"} maxLength={60} /></label>
              <label className="field">Detail<input value={s[1]} onChange={(e) => put({ specs: swap(d.specs, i, [s[0], e.target.value]) })} placeholder={eg.specs.find(([what]) => what === s[0])?.[1] ?? "1 year"} maxLength={160} /></label>
              <button type="button" className="plain plain-red" onClick={() => put({ specs: d.specs.filter((_, n) => n !== i) })} aria-label={`Remove ${s[0] || "specification"}`}>Remove</button>
            </div>
          ))}
          {d.specs.length < 30 && <button type="button" className="btn btn-ghost" onClick={() => put({ specs: [...d.specs, ["", ""]] })}>Add a specification</button>}
          <label className="field">Other words people search for<input value={d.keywords} onChange={(e) => put({ keywords: e.target.value })} placeholder={eg.words} maxLength={200} /></label>
        </div>
      </details>

      <label className="panel pad switch"><span><b>Hide from the shop</b><small>Keeps the product here, but shoppers can’t see it</small></span><input type="checkbox" role="switch" checked={d.hidden} onChange={(e) => put({ hidden: e.target.checked })} /></label>
      {p && <div className="delete-row"><Confirm label="Delete this product" title={`Delete ${p.name}?`} text="It goes for good, along with its photos and details. If you may sell it again, hide it instead." yes="Delete it" onYes={() => save(async () => { const r = await deleteProduct(p.slug); if (r?.error) setError(r.error); })} /></div>}

      <div className="save-bar">
        {error && <p className="note note-bad" role="alert">{error}</p>}
        <button className="btn btn-gold btn-big" disabled={saving}>{saving ? "Saving" : p ? "Save changes" : d.hidden ? "Save it hidden" : "Add to the shop"}</button>
      </div>
    </form>
  );
}
