import Image from "next/image";
import Link from "next/link";
import { KeepFresh } from "@/components/admin/bits";
import { OrderRow } from "@/components/admin/OrderRow";
import { requireAdmin } from "@/lib/admin";
import { toProduct } from "@/lib/catalogue";
import { db } from "@/lib/db";
import type { Order } from "@/lib/order";
import { naira } from "@/lib/store-config";

export default async function AdminHome() {
  await requireAdmin();
  const sql = db();
  const today = sql`date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'`;
  const [fresh, [day], low, [waiting]] = await Promise.all([
    sql<Order[]>`select * from orders where status = 'new' order by created_at limit 6`,
    sql`select count(*) filter (where created_at >= ${today} and status <> 'cancelled')::int as orders, coalesce(sum(total) filter (where created_at >= ${today} and status <> 'cancelled'), 0)::float8 as ordered, coalesce(sum(total) filter (where paid_at >= ${today} and status <> 'cancelled'), 0)::float8 as paid from orders`,
    sql`select * from products where stock <= 3 and not hidden order by stock, name limit 8`,
    sql`select count(*) filter (where status = 'new')::int as fresh, count(*) filter (where status = 'packed')::int as packed, count(*) filter (where status = 'sent')::int as sent from orders`,
  ]);
  return (
    <>
      <KeepFresh />
      <section className="today">
        <h1>{waiting.fresh ? `${waiting.fresh} new ${waiting.fresh === 1 ? "order" : "orders"} to pack` : "No orders waiting"}</h1>
        <dl>
          <div><dt>Ordered today</dt><dd>{naira(day.ordered)}<small>{day.orders} {day.orders === 1 ? "order" : "orders"}</small></dd></div>
          <div><dt>Paid today</dt><dd>{naira(day.paid)}</dd></div>
        </dl>
        <Link href="/admin/products/new" className="btn btn-gold">Add a product</Link>
      </section>
      <div className="home-cols">
        <section>
          <div className="part-head"><h2>To pack</h2><Link href="/admin/orders">All orders</Link></div>
          {fresh.length ? <ul className="panel">{fresh.map((o) => <OrderRow key={o.id} order={o} />)}</ul> : <p className="panel pad quiet">New orders show up here by themselves.</p>}
          {(waiting.packed > 0 || waiting.sent > 0) && (
            <p className="on-way">
              {waiting.packed > 0 && <Link href="/admin/orders?show=packed">{waiting.packed} packed, waiting to go</Link>}
              {waiting.sent > 0 && <Link href="/admin/orders?show=sent">{waiting.sent} on the way</Link>}
            </p>
          )}
        </section>
        <section>
          <div className="part-head"><h2>Running low</h2><Link href="/admin/prices?low=1">Update stock</Link></div>
          {low.length ? (
            <ul className="panel">
              {low.map(toProduct).map((p) => (
                <li key={p.slug}><Link href={`/admin/products/${p.slug}`} className="row">
                  <span className="thumb"><Image src={p.colors[0].image} alt="" fill sizes="64px" className="photo" /></span>
                  <span className="row-what"><b>{p.name}</b><small>{p.brand}</small></span>
                  <span className="row-end"><i data-low={p.stock}>{p.stock ? `${p.stock} left` : "Sold out"}</i></span>
                </Link></li>
              ))}
            </ul>
          ) : <p className="panel pad quiet">Everything has more than 3 left.</p>}
        </section>
      </div>
    </>
  );
}
