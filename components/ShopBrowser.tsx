"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { budgets, filterProducts, readQuery, writeQuery, type Query } from "@/lib/filter";
import { types, type Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

/** A change worked out from the address at the time of the click, so quick clicks never undo each other. */
type Change = Partial<Query> | ((now: Query) => Partial<Query>);
const none: Query = { q: "", types: [], brands: [], budget: "", sale: false, sort: "" };
const toggle = (key: "types" | "brands", v: string): Change => (now) => ({ [key]: now[key].includes(v) ? now[key].filter((x) => x !== v) : [...now[key], v] });
const Cross = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>;
const FIRST_BRANDS = 7;

/** Filters read from and write to the address straight away, with no page load. */
function useQuery() {
  const query = readQuery(new URLSearchParams(useSearchParams()));
  const set = (change: Change) => {
    const now = readQuery(new URLSearchParams(location.search));
    const qs = writeQuery({ ...now, ...(typeof change === "function" ? change(now) : change) });
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  };
  return [query, set] as const;
}

/** Searches as someone types. Give it a category name when it only looks inside that category. */
export function ShopSearch({ within }: { within?: string }) {
  const label = within ? `Search ${within.toLowerCase()}` : "";
  const [{ q }, set] = useQuery();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Follow the address when something else changes it, but never while someone is typing.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = q;
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const search = (wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => input.current && set({ q: input.current.value.trim() }), wait);
  };
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); search(0); input.current?.blur(); }}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx={9} cy={9} r={5.5} /><path d="M13.2 13.2 L17 17" /></svg>
      <input ref={input} type="search" name="q" defaultValue={q} onChange={() => search(180)} placeholder={label || "What are you looking for?"} aria-label={label || "Search the shop"} autoComplete="off" enterKeyHint="search" />
    </form>
  );
}

function FilterFields({ list, query, set, name }: { list: Product[]; query: Query; set: (c: Change) => void; name: string }) {
  const [all, setAll] = useState(false);
  const count = (change: Partial<Query>) => filterProducts(list, { ...query, ...change }).length;
  const here = types.filter((t) => list.some((p) => p.type === t.slug));
  const brands = [...new Set(list.map((p) => p.brand))]
    .map((b) => ({ b, on: query.brands.includes(b), n: count({ brands: [b] }), total: list.filter((p) => p.brand === b).length }))
    .sort((x, y) => y.total - x.total || x.b.localeCompare(y.b));
  const box = (key: string, label: string, on: boolean, n: number, change: Change) => (
    <label key={key} data-none={(!n && !on) || undefined}>
      <input type="checkbox" checked={on} disabled={!n && !on} onChange={() => set(change)} /><span>{label}</span><small aria-hidden="true">{n}</small>
    </label>
  );
  return (
    <>
      {here.length > 1 && (
        <fieldset className="filter-group"><legend>Type</legend>
          {here.map((t) => box(t.slug, t.name, query.types.includes(t.slug), count({ types: [t.slug] }), toggle("types", t.slug)))}
        </fieldset>
      )}
      <fieldset className="filter-group"><legend>Price</legend>
        {[{ value: "", label: "Any price" }, ...budgets].map((b) => (
          <label key={b.value}><input type="radio" name={`${name}-price`} checked={query.budget === b.value} onChange={() => set({ budget: b.value })} /><span>{b.label}</span></label>
        ))}
      </fieldset>
      {list.some((p) => p.was) && (
        <fieldset className="filter-group"><legend>Offers</legend>{box("sale", "Price drops only", query.sale, count({ sale: true }), { sale: !query.sale })}</fieldset>
      )}
      {brands.length > 1 && (
        <fieldset className="filter-group"><legend>Brand</legend>
          {brands.filter((x, i) => all || i < FIRST_BRANDS || x.on).map((x) => box(x.b, x.b, x.on, x.n, toggle("brands", x.b)))}
          {!all && brands.length > FIRST_BRANDS && <button type="button" className="more-brands" onClick={() => setAll(true)}>Show all {brands.length} brands</button>}
        </fieldset>
      )}
    </>
  );
}

export function ShopResults({ list, within }: { list: Product[]; within?: string }) {
  const [query, write] = useQuery();
  const sheet = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const shown = filterProducts(list, query);
  const found = `${shown.length} ${shown.length === 1 ? "product" : "products"}`;
  const set = (change: Change) => {
    write(change);
    // A shorter list would otherwise leave the shopper looking at empty space.
    if (results.current && results.current.getBoundingClientRect().top < 0) results.current.scrollIntoView();
  };
  const clear = () => {
    set({ ...none, sort: query.sort });
    const box = document.querySelector<HTMLInputElement>(".banner-shop input");
    if (box) box.value = "";
  };
  const picked: [string, Change][] = [
    ...query.types.flatMap((s): [string, Change][] => { const t = types.find((t) => t.slug === s); return t ? [[t.name, toggle("types", s)]] : []; }),
    ...budgets.filter((b) => b.value === query.budget).map((b): [string, Change] => [b.label, { budget: "" }]),
    ...(query.sale ? [["Price drops only", { sale: false }] as [string, Change]] : []),
    ...query.brands.map((b): [string, Change] => [b, toggle("brands", b)]),
  ];
  const close = () => sheet.current?.close();
  return (
    <div className="wrap page shop">
      <aside className="shop-side" aria-label="Filters"><FilterFields list={list} query={query} set={set} name="side" /></aside>
      <div className="shop-results" ref={results}>
        <div className="shop-bar">
          <p className="result-count" role="status">{found}{query.q && ` for “${query.q}”`}</p>
          <button type="button" className="btn btn-ghost filter-open" onClick={() => sheet.current?.showModal()}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M6 10h8M8.5 14h3" /></svg>Filter{picked.length > 0 && ` (${picked.length})`}
          </button>
          <label><span>Sort by</span>
            <select value={query.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="">Featured first</option>
              <option value="low">Lowest price</option>
              <option value="high">Highest price</option>
            </select>
          </label>
        </div>
        {picked.length > 0 && (
          <ul className="picked" aria-label="Filters in use">
            {picked.map(([label, change]) => <li key={label}><button type="button" onClick={() => set(change)} aria-label={`Remove ${label}`}>{label}<Cross /></button></li>)}
            <li><button type="button" className="clear-all" onClick={clear}>Clear all</button></li>
          </ul>
        )}
        {shown.length ? (
          <ul className="grid">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</ul>
        ) : (
          <div className="empty">
            <h2>{within && query.q ? `No match in ${within.toLowerCase()}` : "Nothing matches that"}</h2>
            {within && query.q ? (
              <>
                <p>It may be in another part of the shop.</p>
                <div className="empty-actions">
                  <Link href={`/shop?q=${encodeURIComponent(query.q)}`} className="btn">Search the whole shop</Link>
                  <button type="button" className="btn btn-ghost" onClick={clear}>Show all {within.toLowerCase()}</button>
                </div>
              </>
            ) : (
              <>
                <p>Remove a filter, or search for a shorter word such as “charger”.</p>
                <button type="button" className="btn" onClick={clear}>Show everything</button>
              </>
            )}
          </div>
        )}
      </div>
      <dialog ref={sheet} className="filter-sheet" aria-labelledby="filter-title" onClick={(e) => e.target === sheet.current && close()}>
        <div>
          <div className="drawer-head"><h2 id="filter-title">Filter</h2><button type="button" onClick={close} className="icon-btn" aria-label="Close filters"><Cross /></button></div>
          <div className="filter-body"><FilterFields list={list} query={query} set={set} name="sheet" /></div>
          <div className="filter-foot">
            {picked.length > 0 && <button type="button" className="clear-all" onClick={clear}>Clear all</button>}
            <button type="button" className="btn" onClick={close}>Show {found}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
