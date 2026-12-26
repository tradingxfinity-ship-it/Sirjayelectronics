import Link from "next/link";
import { getProduct } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { Photo } from "./Photo";

// Where each appliance sits in the room, in centimetres: left edge, height off the floor, width, height.
const room = [
  { slug: "fridge-side-by-side", at: [20, 0, 91, 179] },
  { slug: "split-ac", at: [140, 172, 100, 30] },
  { slug: "washing-machine-7kg", at: [160, 0, 60, 84] },
  { slug: "smart-tv-65", at: [262, 92, 145, 93] },
  { slug: "table-fan", at: [317, 0, 35, 47] },
  { slug: "fridge-freezer", at: [430, 0, 60, 166] },
  { slug: "microwave", at: [522, 95, 50, 27], shelf: true },
];

/** The appliances side by side in one room, drawn to scale. Swipes sideways on phones. */
export function Lineup() {
  return (
    <section className="lineup" aria-labelledby="lineup-title">
      <div className="wrap section-head">
        <div>
          <h2 id="lineup-title">Kit out the whole house</h2>
          <p>TVs, fridges, washing machines and ACs, shown roughly to scale.</p>
        </div>
        <Link href="/shop/electronics" className="btn btn-line">See all electronics</Link>
      </div>
      <div className="room-scroll" tabIndex={0} role="group" aria-label="Appliances">
        <ul className="room">
          {room.map(({ slug, at: [x, y, w, h], shelf }) => {
            const p = getProduct(slug)!;
            return (
              <li key={slug} data-shelf={shelf} data-wall={y > 0 || undefined} style={{ "--x": x, "--y": y, "--w": w, "--h": h } as React.CSSProperties}>
                <Link href={`/product/${slug}`}>
                  <span className="room-photo"><Photo product={p} cutout sizes={`${w * 3}px`} alt="" /></span>
                  <span className="room-tag">{p.name}<b>{naira(p.price)}</b></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
