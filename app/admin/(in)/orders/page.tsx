import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { KeepFresh } from "@/components/admin/bits";
import { OrderRow, statusName } from "@/components/admin/OrderRow";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { steps, type Order } from "@/lib/order";

export const metadata: Metadata = { title: "Orders" };
const PAGE = 40;

export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 80);
  const show = steps.find((s) => s === params.show) ?? (params.show === "all" || q ? "all" : "new");
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  const sql = db();
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const number = q.replace(/^sj-?/i, "");
  // People type 0803 as well as +234 803, so phones are compared by their last digits.
  const phone = q.replace(/\D/g, "").replace(/^(234|0)/, "");
  const where = sql`where true ${show === "all" ? sql`` : sql`and status = ${show}`} ${q ? sql`and (name ilike ${like} or city ilike ${like} or email ilike ${like} or id::text = ${number} ${phone.length > 3 ? sql`or regexp_replace(phone, '\\D', '', 'g') like ${`%${phone}%`}` : sql``})` : sql``}`;
  const [orders, counts] = await Promise.all([
    // The oldest new order comes first, because it has waited longest.
    sql<Order[]>`select * from orders ${where} order by created_at ${show === "new" ? sql`asc` : sql`desc`} limit ${PAGE + 1} offset ${(page - 1) * PAGE}`,
    sql`select status, count(*)::int as n from orders group by status`,
  ]);
  const n = (s: string) => counts.find((c) => c.status === s)?.n ?? 0;
  const link = (p: number) => `/admin/orders?${new URLSearchParams({ show, ...(q && { q }), page: String(p) })}`;
  return (
    <>
      <KeepFresh />
      <header className="admin-head">
        <h1>Orders</h1>
        <Form action="/admin/orders" className="find" role="search"><input type="search" name="q" defaultValue={q} key={q} placeholder="Name, phone or order no." aria-label="Search orders" /><button className="btn">Search</button></Form>
      </header>
      <nav className="tabs" aria-label="Show orders">
        {steps.map((s) => <Link key={s} href={`/admin/orders?show=${s}`} aria-current={show === s && !q ? "page" : undefined}>{statusName[s]}{s !== "delivered" && n(s) > 0 && <b>{n(s)}</b>}</Link>)}
        <Link href="/admin/orders?show=all" aria-current={show === "all" && !q ? "page" : undefined}>All</Link>
      </nav>
      {q && <p className="found">Results for “{q}”. <Link href="/admin/orders">Clear search</Link></p>}
      {orders.length ? <ul className="panel">{orders.slice(0, PAGE).map((o) => <OrderRow key={o.id} order={o} showStatus={show === "all"} />)}</ul>
        : <p className="panel pad quiet">{q ? "No order matches that. Try part of the name or phone number." : show === "new" ? "No new orders right now. They show up here by themselves." : "Nothing here yet."}</p>}
      {(page > 1 || orders.length > PAGE) && <p className="pages">{page > 1 && <Link className="btn btn-ghost" href={link(page - 1)}>Previous</Link>}{orders.length > PAGE && <Link className="btn btn-ghost" href={link(page + 1)}>More orders</Link>}</p>}
    </>
  );
}
