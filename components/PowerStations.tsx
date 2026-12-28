"use client";
import Link from "next/link";
import { useState } from "react";
import { fill } from "@/lib/products";
import { useShop } from "@/lib/shop";
import { Shelf } from "./Shelf";

const first = ["bluetti-ac50b", "itel-power-tank", "ecoflow-delta-3-1500", "jackery-explorer-2000", "bluetti-ac200pl"];

/** Power stations. The whole section goes dark with the switch. */
export function PowerStations() {
  const stations = fill(useShop().products, first, 5, (p) => p.type === "power-stations").map((product) => ({ product }));
  const [light, setLight] = useState(true);
  if (!stations.length) return null;
  return (
    <section className="power" data-dark={!light || undefined}>
      <div className="wrap">
        <div className="section-head">
          <h2>{light ? "What happens when the light goes?" : "You carry on."}</h2>
          <button role="switch" aria-checked={light} aria-label="Mains power" className="mains" onClick={() => setLight(!light)}>
            <span>{light ? "Take the light" : "Bring it back"}</span><span className="mains-knob" />
          </button>
        </div>
        <Shelf showBrand items={stations} />
        <Link href="/shop?type=power-stations" className="btn">Shop all power stations</Link>
      </div>
    </section>
  );
}
