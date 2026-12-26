import { categories, type Product } from "./products";

export type Query = { q?: string; brand?: string; budget?: string; sort?: string };

export const budgets = [
  { value: "under-100k", label: "Under ₦100k", min: 0, max: 99999 },
  { value: "100k-300k", label: "₦100k to ₦300k", min: 100000, max: 300000 },
  { value: "300k-700k", label: "₦300k to ₦700k", min: 300000, max: 700000 },
  { value: "over-700k", label: "Over ₦700k", min: 700001, max: Infinity },
];

export function filterProducts(list: Product[], { q, brand, budget, sort }: Query) {
  const words = (q ?? "").toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean);
  const range = budgets.find((b) => b.value === budget);
  const out = list.filter((p) => {
    const text = [p.name, p.brand, p.category, categories.find((c) => c.slug === p.category)?.name, p.summary, p.keywords].join(" ").toLowerCase().split(/[^a-z0-9.]+/);
    return (
      words.every((w) => text.some((t) => (w.length < 3 ? t === w : t.startsWith(w) || (w.endsWith("s") && t.startsWith(w.slice(0, -1)))))) &&
      (!brand || p.brand === brand) &&
      (!range || (p.price >= range.min && p.price <= range.max))
    );
  });
  // Searching "tv" should show TVs before things that only mention one.
  const named = (p: Product) => words.some((w) => `${p.name} ${p.keywords ?? ""} ${p.category}`.toLowerCase().includes(w));
  if (words.length) out.sort((a, b) => Number(named(b)) - Number(named(a)));
  if (sort === "low") out.sort((a, b) => a.price - b.price);
  if (sort === "high") out.sort((a, b) => b.price - a.price);
  return out;
}
