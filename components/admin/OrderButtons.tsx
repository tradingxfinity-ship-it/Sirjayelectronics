"use client";
import { useState, useTransition } from "react";
import { setPaid, setStatus, type Result } from "@/app/admin/actions";
import { steps, type Status } from "@/lib/order";
import { Confirm } from "./bits";

const next: Partial<Record<Status, string>> = { new: "Mark as packed", packed: "Mark as sent", sent: "Mark as delivered" };
const back: Partial<Record<Status, string>> = { packed: "Move back to new", sent: "Move back to packed", delivered: "Move back to sent" };

export function OrderButtons({ id, status, paid }: { id: number; status: Status; paid: boolean }) {
  const [busy, start] = useTransition();
  const [failed, setFailed] = useState("");
  const run = (job: () => Promise<Result>) => start(async () => { setFailed(""); setFailed((await job().catch(() => ({ error: "That didn’t save. Check your internet and try again." }))).error ?? ""); });
  const at = steps.indexOf(status as (typeof steps)[number]);
  if (status === "cancelled") return <p className="note">This order was cancelled and its items went back into stock.</p>;
  return (
    <div className="order-buttons">
      {next[status] && <button className="btn btn-gold btn-big" disabled={busy} onClick={() => run(() => setStatus(id, steps[at + 1]))}>{next[status]}</button>}
      <button className="btn btn-ghost btn-big" disabled={busy} onClick={() => run(() => setPaid(id, !paid))}>{paid ? "Mark as not paid" : "Mark as paid"}</button>
      {failed && <p className="note note-bad" role="alert">{failed}</p>}
      <div className="order-less">
        {back[status] && <button className="plain" disabled={busy} onClick={() => run(() => setStatus(id, steps[at - 1]))}>{back[status]}</button>}
        {status !== "delivered" && <Confirm label="Cancel order" className="plain plain-red" title="Cancel this order?" text={`Its items go back into stock. You can’t bring the order back afterwards.${paid ? " It’s marked as paid, so remember to refund the customer." : ""}`} yes="Cancel order" onYes={() => run(() => setStatus(id, "cancelled"))} />}
      </div>
    </div>
  );
}
