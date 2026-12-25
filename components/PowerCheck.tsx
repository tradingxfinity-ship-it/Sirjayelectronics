"use client";
import Link from "next/link";
import { useState } from "react";
import { getProduct } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { AddButton } from "./AddButton";
import { Photo } from "./Photo";

const station = getProduct("power-station-1500")!;
const CAPACITY_WH = 1534;
const EFFICIENCY = 0.85; // typical loss when turning battery power into AC
const loads = [
  { id: "wifi", name: "Wi-Fi router", watts: 10 },
  { id: "bulbs", name: "4 LED bulbs", watts: 36 },
  { id: "fan", name: "Standing fan", watts: 55 },
  { id: "tv", name: "43-inch TV", watts: 80 },
  { id: "laptop", name: "Laptop", watts: 60 },
  { id: "fridge", name: "Small fridge", watts: 100 },
];

export function PowerCheck() {
  const [light, setLight] = useState(true);
  const [on, setOn] = useState(["wifi", "bulbs", "fan"]);
  const watts = loads.filter((l) => on.includes(l.id)).reduce((n, l) => n + l.watts, 0);
  const hours = watts ? Math.floor((CAPACITY_WH * EFFICIENCY) / watts) : 0;
  return (
    <section className="power" data-dark={!light || undefined}>
      <div className="wrap power-grid">
        <div className="power-copy">
          <h2>{light ? "What happens when the light goes?" : "You carry on."}</h2>
          <button role="switch" aria-checked={light} aria-label="Mains power" className="mains" onClick={() => setLight(!light)}>
            <span className="mains-knob" /><span>{light ? "Take the light" : "Bring it back"}</span>
          </button>
          <fieldset>
            <legend>What do you need to keep running?</legend>
            <div className="loads">
              {loads.map((l) => (
                <label key={l.id}>
                  <input type="checkbox" checked={on.includes(l.id)} onChange={() => setOn(on.includes(l.id) ? on.filter((x) => x !== l.id) : [...on, l.id])} />
                  <span>{l.name}<small>{l.watts}W</small></span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="power-stage">
          <p className="power-hours" aria-live="polite">{watts ? <><b>{hours}</b> hours</> : "Pick something to power"}</p>
          <span className="power-photo"><Photo product={station} sizes="(max-width: 900px) 90vw, 620px" /></span>
          <div className="power-buy">
            <p><Link href={`/product/${station.slug}`}>{station.brand} {station.name}</Link><b>{naira(station.price)}</b></p>
            <AddButton product={station} className="btn btn-gold">Add to cart</AddButton>
          </div>
          <p className="power-note">Estimate from its 1,534Wh battery. Real use varies with each appliance.</p>
        </div>
      </div>
    </section>
  );
}
