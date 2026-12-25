import { categories, type Product } from "./products";

export type Query = { q?: string; brand?: string; budget?: string; sort?: string };

export const budgets = [
  { value: "under-100k", label: "Under ₦100,000", min: 0, max: 99999 },
  { value: "100k-300k", label: "₦100,000 to ₦300,000", min: 100000, max: 300000 },
  { value: "300k-700k", label: "₦300,000 to ₦700,000", min: 300000, max: 700000 },
  { value: "over-700k", label: "Over ₦700,000", min: 700001, max: Infinity },
];

export function filterProducts(list: Product[], { q, brand, budget, sort }: Query) {
  const words = (q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const range = budgets.find((b) => b.value === budget);
  const out = list.filter((p) => {
    const text = [p.name, p.brand, p.category, categories.find((c) => c.slug === p.category)?.name, p.summary].join(" ").toLowerCase();
    return (
      words.every((w) => text.includes(w)) &&
      (!brand || p.brand === brand) &&
      (!range || (p.price >= range.min && p.price <= range.max))
    );
  });
  if (sort === "low") out.sort((a, b) => a.price - b.price);
  if (sort === "high") out.sort((a, b) => b.price - a.price);
  return out;
}
