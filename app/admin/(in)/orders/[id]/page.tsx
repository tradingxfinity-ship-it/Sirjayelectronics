import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderButtons } from "@/components/admin/OrderButtons";
import { statusName, when } from "@/components/admin/OrderRow";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { steps, type Order } from "@/lib/order";
import { naira } from "@/lib/store-config";

type Props = { params: Promise<{ id: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: `Order SJ-${(await params).id}` });

export default async function OrderPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const [o] = /^\d{1,9}$/.test(id) ? await db()<Order[]>`select * from orders where id = ${Number(id)}` : [];
  if (!o) notFound();
  const intl = "234" + o.phone.replace(/\D/g, "").replace(/^(234|0)/, "");
  const at = steps.indexOf(o.status as (typeof steps)[number]);
  return (
    <>
      <Link href="/admin/orders" className="back">Orders</Link>
      <header className="admin-head"><h1>Order SJ-{o.id}</h1><p>{when(o.created_at, true)}</p></header>
      <div className="order-cols">
        <div>
          <section className="panel pad">
            {at >= 0 && <ol className="track" aria-label={`Status: ${statusName[o.status]}`}>{steps.map((s, i) => <li key={s} data-done={i <= at || undefined} aria-current={i === at ? "step" : undefined}>{statusName[s]}</li>)}</ol>}
            <OrderButtons id={o.id} status={o.status} paid={!!o.paid_at} />
          </section>
          <section className="panel pad">
            <h2>{o.name}</h2>
            <p className="address">{o.address}<br />{o.city}, {o.state}{o.landmark && <><br />Near {o.landmark}</>}</p>
            <p className="reach"><a className="btn" href={`tel:+${intl}`}>Call {o.phone}</a><a className="btn btn-ghost" href={`https://wa.me/${intl}?text=${encodeURIComponent(`Hello ${o.name}, this is Sirjay Electronics about your order SJ-${o.id}.`)}`} target="_blank" rel="noreferrer">WhatsApp</a><a className="btn btn-ghost" href={`mailto:${o.email}`}>Email</a></p>
          </section>
        </div>
        <section className="panel pad">
          <h2>{o.lines.reduce((n, l) => n + l.qty, 0)} to pack</h2>
          <ul className="order-lines">
            {o.lines.map((l, i) => (
              <li key={i}><span className="thumb"><Image src={l.image} alt="" fill sizes="72px" className="photo" /></span>
                <span className="row-what"><b>{l.name}</b><small>{[l.color, l.option].filter(Boolean).join(", ")}</small>{l.qty > 1 && <strong>{l.qty} pieces</strong>}</span><span className="row-end"><b>{naira(l.price * l.qty)}</b></span></li>
            ))}
          </ul>
          <dl className="sums">
            <div><dt>Subtotal</dt><dd>{naira(o.goods)}</dd></div>
            <div><dt>Delivery</dt><dd>{naira(o.delivery_fee)}</dd></div>
            <div><dt>Total</dt><dd>{naira(o.total)}</dd></div>
            <div><dt>{o.method}</dt><dd><i data-paid={!!o.paid_at}>{o.paid_at ? `Paid ${when(o.paid_at, true)}` : "Not paid"}</i></dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
