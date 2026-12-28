"use client";
import { useState, useTransition } from "react";
import { saveDelivery, type Result } from "@/app/admin/actions";
import type { Delivery } from "@/lib/products";
import { naira } from "@/lib/store-config";
import { NumberBox } from "./bits";

export function DeliveryFees({ list }: { list: Delivery[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [fee, setFee] = useState<number>();
  const [days, setDays] = useState("");
  const [result, setResult] = useState<Result>({});
  const [saving, save] = useTransition();
  const toggle = (d: Delivery) => {
    setResult({});
    // The first state ticked fills in its own fee, ready to change.
    if (!picked.length) { setFee(d.fee); setDays(d.days); }
    setPicked((all) => (all.includes(d.state) ? all.filter((s) => s !== d.state) : [...all, d.state]));
  };
  // States that cost the same sit together, cheapest first.
  const groups = [...new Map(list.map((d) => [`${d.fee} ${d.days}`, d])).values()].sort((a, b) => a.fee - b.fee).map((g) => ({ ...g, states: list.filter((d) => d.fee === g.fee && d.days === g.days) }));
  return (
    <>
      {groups.map((g) => {
        const all = g.states.every((d) => picked.includes(d.state));
        return (
          <section key={`${g.fee} ${g.days}`} className="panel pad zone">
            <div className="part-head"><h2>{naira(g.fee)}<small>{g.days}</small></h2>{g.states.length > 1 && <button type="button" className="plain" onClick={() => { if (!picked.length) { setFee(g.fee); setDays(g.days); } setResult({}); setPicked((now) => (all ? now.filter((s) => !g.states.some((d) => d.state === s)) : [...new Set([...now, ...g.states.map((d) => d.state)])])); }}>{all ? "Untick all" : "Tick all"}</button>}</div>
            <ul>{g.states.map((d) => <li key={d.state}><label><input type="checkbox" checked={picked.includes(d.state)} onChange={() => toggle(d)} />{d.state}</label></li>)}</ul>
          </section>
        );
      })}
      {(picked.length > 0 || result.ok) && (
        <div className="save-bar save-fees">
          {result.error && <p className="note note-bad" role="alert">{result.error}</p>}
          {result.ok && <p className="note" role="status">{result.ok}</p>}
          {picked.length > 0 && <form onSubmit={(e) => { e.preventDefault(); save(async () => { const r = await saveDelivery(picked, fee, days).catch(() => ({ error: "That didn’t save. Check your internet and try again." })); setResult(r); if (!("error" in r)) setPicked([]); }); }}>
            <label className="field">Fee<NumberBox money value={fee} onChange={setFee} /></label>
            <label className="field">How long it takes<input value={days} onChange={(e) => setDays(e.target.value)} maxLength={60} /></label>
            <button className="btn btn-gold btn-big" disabled={saving}>{saving ? "Saving" : picked.length === 1 ? `Save ${picked[0]}` : `Save ${picked.length} states`}</button>
          </form>}
        </div>
      )}
    </>
  );
}
