import Image from "next/image";
import Link from "next/link";
import type { Order } from "@/lib/order";
import { naira } from "@/lib/store-config";

export const statusName = { new: "New", packed: "Packed", sent: "Sent", delivered: "Delivered", cancelled: "Cancelled" };

/** "9:40 am" for today, "Yesterday", or a date, in Nigerian time. */
export function when(d: Date, full?: boolean) {
  const zone = { timeZone: "Africa/Lagos" } as const;
  const day = (x: Date) => x.toLocaleDateString("en-CA", zone);
  const time = d.toLocaleTimeString("en-NG", { ...zone, hour: "numeric", minute: "2-digit", hour12: true });
  if (day(d) === day(new Date())) return full ? `Today, ${time}` : time;
  if (day(d) === day(new Date(Date.now() - 86400_000))) return full ? `Yesterday, ${time}` : "Yesterday";
  const date = d.toLocaleDateString("en-GB", { ...zone, day: "numeric", month: "short", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  return full ? `${date}, ${time}` : date;
}

export function OrderRow({ order: o, showStatus }: { order: Order; showStatus?: boolean }) {
  const count = o.lines.reduce((n, l) => n + l.qty, 0);
  return (
    <li>
      <Link href={`/admin/orders/${o.id}`} className="row order-row">
        <span className="thumb"><Image src={o.lines[0].image} alt="" fill sizes="64px" className="photo" />{count > 1 && <b>+{count - 1}</b>}</span>
        <span className="row-what"><b>{o.name}</b><small>{o.lines[0].name}{count > 1 && ` and ${count - 1} more`}</small><small>{o.city}, {o.state}</small></span>
        <span className="row-end"><b>{naira(o.total)}</b><small>{when(o.created_at)}</small><span className="tags">{showStatus && <i data-status={o.status}>{statusName[o.status]}</i>}{o.status !== "cancelled" && <i data-paid={!!o.paid_at}>{o.paid_at ? "Paid" : "Not paid"}</i>}</span></span>
      </Link>
    </li>
  );
}
