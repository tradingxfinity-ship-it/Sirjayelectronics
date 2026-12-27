"use client";
import Link from "next/link";
import { useState } from "react";
import { pick } from "@/lib/products";
import { Shelf } from "./Shelf";

const stations = pick("bluetti-ac50b", "itel-power-tank", "ecoflow-delta-3-1500", "jackery-explorer-2000", "bluetti-ac200pl").map((product) => ({ product }));

/** Power stations. The whole section goes dark with the switch. */
export function PowerStations() {
  const [light, setLight] = useState(true);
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
