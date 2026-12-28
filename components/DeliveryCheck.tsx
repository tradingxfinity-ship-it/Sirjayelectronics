"use client";
import { useState } from "react";
import { useShop } from "@/lib/shop";
import { naira } from "@/lib/store-config";

export function DeliveryCheck() {
  const { deliveryFor, states } = useShop();
  const [state, setState] = useState("Lagos");
  const d = deliveryFor(state);
  return (
    <div className="delivery-check">
      <label>
        Deliver to
        <select value={state} onChange={(e) => setState(e.target.value)}>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <p aria-live="polite">{d && <><strong>{naira(d.fee)}</strong> {d.days}</>}</p>
    </div>
  );
}
