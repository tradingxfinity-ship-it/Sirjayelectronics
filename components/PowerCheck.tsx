"use client";
import { useState } from "react";
import { getProduct } from "@/lib/products";
import { Shelf } from "./Shelf";

const stations = [
  { slug: "bluetti-ac50p", wh: 504 },
  { slug: "itel-power-tank", wh: 1000 },
  { slug: "power-station-1500", wh: 1534 },
  { slug: "bluetti-ac200pl", wh: 2304 },
].map((s) => ({ ...s, product: getProduct(s.slug)! }));
const EFFICIENCY = 0.85; // typical loss when turning battery power into AC
// All of these together stay under the smallest station's 500W limit.
const loads = [
  { id: "wifi", name: "Wi-Fi router", watts: 10 },
  { id: "bulbs", name: "4 LED bulbs", watts: 36 },
  { id: "fan", name: "Standing fan", watts: 55 },
  { id: "tv", name: "43-inch TV", watts: 80 },
  { id: "laptop", name: "Laptop", watts: 60 },
  { id: "fridge", name: "Small fridge", watts: 100 },
];

/** Compares how long each power station lasts. The whole section goes dark with the switch. */
export function PowerCheck() {
  const [light, setLight] = useState(true);
  const [on, setOn] = useState(["wifi", "bulbs", "fan"]);
  const watts = loads.filter((l) => on.includes(l.id)).reduce((n, l) => n + l.watts, 0);
  const hours = (wh: number) => Math.floor((wh * EFFICIENCY) / watts);
  return (
    <section className="power" data-dark={!light || undefined}>
      <div className="wrap">
        <div className="section-head">
          <h2>{light ? "What happens when the light goes?" : "You carry on."}</h2>
          <button role="switch" aria-checked={light} aria-label="Mains power" className="mains" onClick={() => setLight(!light)}>
            <span>{light ? "Take the light" : "Bring it back"}</span><span className="mains-knob" />
          </button>
        </div>
        <fieldset>
          <legend>Pick what you need to keep running, and see how long each one lasts.</legend>
          <div className="loads">
            {loads.map((l) => (
              <label key={l.id}>
                <input type="checkbox" checked={on.includes(l.id)} onChange={() => setOn(on.includes(l.id) ? on.filter((x) => x !== l.id) : [...on, l.id])} />
                <span>{l.name}<small>{l.watts}W</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <Shelf showBrand items={stations.map(({ product, wh }) => ({ product, note: <small className="hours">{watts ? <><b>{hours(wh)}</b>{hours(wh) === 1 ? "hour" : "hours"}</> : <><b>0</b>Nothing picked</>}</small> }))} />
        <p className="power-note">Estimates from each battery’s size. Real use varies. Bluetti photos adapted from <a href="https://commons.wikimedia.org/wiki/File:BLUETTI_2026-08-12.jpg">P1898</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      </div>
    </section>
  );
}
