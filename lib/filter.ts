import { categories, types, type Product } from "./products";

export type Query = { q: string; types: string[]; brands: string[]; budget: string; sale: boolean; sort: string };

export const budgets = [
  { value: "under-100k", label: "Under ₦100,000", min: 0, max: 99999 },
  { value: "100k-300k", label: "₦100,000 to ₦300,000", min: 100000, max: 300000 },
  { value: "300k-700k", label: "₦300,000 to ₦700,000", min: 300000, max: 700000 },
  { value: "over-700k", label: "Over ₦700,000", min: 700001, max: Infinity },
];

const typeOf = new Map(types.flatMap((t) => t.items.map((slug) => [slug, t] as const)));

/** The address holds the filters, so a filtered page can be shared and Back works. */
export const readQuery = (p: URLSearchParams): Query => ({
  q: p.get("q")?.trim() ?? "", types: p.getAll("type"), brands: p.getAll("brand"),
  budget: p.get("budget") ?? "", sale: p.has("sale"), sort: p.get("sort") ?? "",
});

export function writeQuery({ q, types, brands, budget, sale, sort }: Query) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  types.forEach((t) => p.append("type", t));
  brands.forEach((b) => p.append("brand", b));
  if (budget) p.set("budget", budget);
  if (sale) p.set("sale", "1");
  if (sort) p.set("sort", sort);
  return p.toString();
}

/** One of each type, then the next of each, so the first screen shows the whole range. */
export function mixed(list: Product[]) {
  const seen: Record<string, number> = {};
  const turn = new Map(list.map((p) => { const t = typeOf.get(p.slug)?.slug ?? ""; return [p, (seen[t] = (seen[t] ?? 0) + 1)] as const; }));
  return [...list].sort((a, b) => turn.get(a)! - turn.get(b)!);
}

export function filterProducts(list: Product[], { q, types: kinds, brands, budget, sale, sort }: Query) {
  const words = q.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean);
  const range = budgets.find((b) => b.value === budget);
  // Short words must match whole, so "ac" finds ACs and not accessories.
  const hit = (text: string, w: string) => (w.length < 3 ? text === w : text.startsWith(w));
  const match = (parts: (string | undefined)[]) => {
    const text = parts.join(" ").toLowerCase().split(/[^a-z0-9.]+/);
    return words.every((w) => text.some((t) => hit(t, w) || (w.endsWith("s") && hit(t, w.slice(0, -1)))));
  };
  const about = (p: Product) => [p.name, p.brand, p.category, categories.find((c) => c.slug === p.category)?.name, typeOf.get(p.slug)?.name, p.keywords];
  // Searching "fridge" should find fridges, not everything whose description mentions one.
  let found = words.length ? list.filter((p) => match(about(p))) : list;
  if (!found.length) found = list.filter((p) => match([...about(p), p.summary]));
  const out = found.filter((p) =>
    (!kinds.length || kinds.includes(typeOf.get(p.slug)?.slug ?? "")) &&
    (!brands.length || brands.includes(p.brand)) &&
    (!range || (p.price >= range.min && p.price <= range.max)) &&
    (!sale || !!p.was));
  if (sort === "low") out.sort((a, b) => a.price - b.price);
  if (sort === "high") out.sort((a, b) => b.price - a.price);
  return out;
}
