import Link from "next/link";
import { categories, getProduct, type Category } from "@/lib/products";
import { Photo } from "./Photo";

const starts: Record<Category, { face: string; tint: string }> = {
  phones: { face: "galaxy-s25-ultra", tint: "#cfe9dc" },
  accessories: { face: "power-bank-10000", tint: "#dcd8f0" },
  gadgets: { face: "dualsense", tint: "#f1e2bd" },
  electronics: { face: "firman-generator", tint: "#cfe0f3" },
};

/** Four picture tiles into the shop, for pages that would otherwise be a dead end. */
export function Starts({ title }: { title: string }) {
  return (
    <section className="wrap section">
      <h2>{title}</h2>
      <ul className="starts">
        {categories.map((c) => (
          <li key={c.slug} style={{ background: starts[c.slug].tint }}>
            <Link href={`/shop/${c.slug}`}>{c.name}</Link>
            <span><Photo product={getProduct(starts[c.slug].face)!} cutout sizes="(max-width: 640px) 45vw, 260px" alt="" /></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
