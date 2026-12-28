"use client";
import { useMemo, useSyncExternalStore } from "react";
import { useShop } from "./shop";

export type Line = { slug: string; color: string; option?: string; qty: number };

const KEY = "sirjay-cart";
const EMPTY: Line[] = [];
const listeners = new Set<() => void>();
let cache: Line[] | null = null;

export const lineId = (l: Omit<Line, "qty">) => [l.slug, l.color, l.option ?? ""].join("|");

function read(): Line[] {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(saved) ? saved.filter((l) => l && typeof l.slug === "string" && l.qty > 0) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Line[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The cart, without anything the shop no longer sells and never more than is in stock. */
export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const { sells, getProduct } = useShop();
  return useMemo(() => lines.filter(sells).map((l) => {
    const stock = getProduct(l.slug)!.stock;
    return stock && l.qty > stock ? { ...l, qty: stock } : l;
  }), [lines, sells, getProduct]);
}

/** False on the server and during hydration, so pages don't flash an empty cart. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const MAX_QTY = 10;

/** Fired when something is added, so the cart drawer can open. */
export const ADDED = "sirjay:added";

/** Adds one line or several at once, such as a whole room. */
export function addToCart(...added: Line[]) {
  let lines = read();
  for (const line of added) {
    const id = lineId(line);
    const found = lines.some((l) => lineId(l) === id);
    lines = found ? lines.map((l) => (lineId(l) === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l)) : [...lines, line];
  }
  write(lines);
  window.dispatchEvent(new CustomEvent(ADDED, { detail: added.map(lineId) }));
}

export function setQty(id: string, qty: number) {
  write(qty < 1 ? read().filter((l) => lineId(l) !== id) : read().map((l) => (lineId(l) === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
}

/** Undoes a removal, in the same place in the list. Skips anything that has been added again since. */
export function putBack(lines: Line[], at: number) {
  const now = read();
  write(now.toSpliced(at, 0, ...lines.filter((l) => !now.some((n) => lineId(n) === lineId(l)))));
}

/** The state chosen in the cart, so checkout doesn't ask again. Kept until the tab closes. */
export const deliveryState = {
  get: () => { try { return sessionStorage.getItem("sirjay-state") ?? ""; } catch { return ""; } },
  set: (state: string) => { try { sessionStorage.setItem("sirjay-state", state); } catch {} },
};

type Order = { lines: Line[]; state: string; method: string; number?: number };

/** What was just ordered, for the thank-you page. No name, phone or address, and it goes when the tab closes. */
export const lastOrder = {
  get: (): Order | null => {
    try {
      const o = JSON.parse(sessionStorage.getItem("sirjay-order") ?? "null");
      return o?.lines?.length ? o : null;
    } catch { return null; }
  },
  set: (order: Order) => { try { sessionStorage.setItem("sirjay-order", JSON.stringify(order)); } catch {} },
};

export const clearCart = () => write([]);
