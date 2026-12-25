"use client";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { budgets, type Query } from "@/lib/filter";

export function Filters({ query, brands }: { query: Query; brands: string[] }) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const set = (key: keyof Query, value: string) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, [key]: value })) if (v) next.set(k, v);
    const qs = next.toString();
    start(() => router.replace(qs ? `${path}?${qs}` : path, { scroll: false }));
  };
  return (
    <div className="filters" aria-busy={pending}>
      <label>Brand
        <select value={query.brand ?? ""} onChange={(e) => set("brand", e.target.value)}>
          <option value="">All brands</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
      </label>
      <label>Budget
        <select value={query.budget ?? ""} onChange={(e) => set("budget", e.target.value)}>
          <option value="">Any price</option>
          {budgets.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
        </select>
      </label>
      <label>Sort by
        <select value={query.sort ?? ""} onChange={(e) => set("sort", e.target.value)}>
          <option value="">Our order</option>
          <option value="low">Lowest price</option>
          <option value="high">Highest price</option>
        </select>
      </label>
    </div>
  );
}
