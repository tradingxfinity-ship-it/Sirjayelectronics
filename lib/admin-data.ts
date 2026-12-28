import "server-only";
import { toProduct, type StoredProduct } from "./catalogue";
import { db, dbOn } from "./db";
import { steps, type Order, type OrderLine, type Status } from "./order";
import type { Delivery } from "./products";
import { samples } from "./samples";
import { sampleDelivery } from "./store-config";

// What the dashboard shows. Pages call requireAdmin before any of these.
// With no database connected everything comes from the samples below, and nothing can be saved.

const LOW = 3;
export const ORDERS_PER_PAGE = 40;

const sampleProducts: StoredProduct[] = samples.map((p) => ({ ...p, hidden: false }));

/** Made-up orders, dated back from now so the dashboard always looks like a normal day. */
function sampleOrders(): Order[] {
  const make = (id: number, minutesAgo: number, status: Status, paid: boolean, name: string, city: string, state: string, method: string, items: [slug: string, qty: number][]): Order => {
    const lines: OrderLine[] = items.map(([slug, qty]) => {
      const p = samples.find((p) => p.slug === slug)!;
      return { slug, name: `${p.brand} ${p.name}`, color: p.colors[0].name, option: p.options?.[0].label, qty, price: p.price, image: p.colors[0].image };
    });
    const at = new Date(Date.now() - minutesAgo * 60_000);
    const goods = lines.reduce((n, l) => n + l.price * l.qty, 0), fee = sampleDelivery.find((d) => d.state === state)!.fee;
    return { id, created_at: at, status, paid_at: paid ? at : null, name, phone: "0800 000 0000", email: "sample@example.com", state, city, address: "12 Sample Street", landmark: "the central market", method, lines, goods, delivery_fee: fee, total: goods + fee };
  };
  return [
    make(10009, 6, "new", false, "Sample Customer 9", "Ikeja", "Lagos", "Bank transfer", [["oraimo-boompop-pro", 1], ["usb-c-cable", 2]]),
    make(10008, 14, "new", true, "Sample Customer 8", "Wuse", "FCT Abuja", "Card", [["iphone-16", 1]]),
    make(10007, 25, "new", true, "Sample Customer 7", "Port Harcourt", "Rivers", "Card", [["fridge-double-door", 1], ["split-ac", 1], ["table-fan", 2]]),
    make(10006, 1500, "packed", true, "Sample Customer 6", "Ibadan", "Oyo", "USSD", [["smart-tv-43", 1]]),
    make(10005, 1700, "packed", true, "Sample Customer 5", "Lekki", "Lagos", "Card", [["itel-power-tank", 1]]),
    make(10004, 3100, "sent", true, "Sample Customer 4", "Kano", "Kano", "Bank transfer", [["infinix-note-40-pro", 2]]),
    make(10003, 7400, "delivered", true, "Sample Customer 3", "Enugu", "Enugu", "Card", [["washing-machine-7kg", 1]]),
    make(10002, 9000, "cancelled", false, "Sample Customer 2", "Jos", "Plateau", "Bank transfer", [["dualsense", 1]]),
    make(10001, 11800, "delivered", true, "Sample Customer 1", "Benin City", "Edo", "Card", [["microwave", 1], ["power-bank-10000", 1]]),
  ];
}

export async function newOrderCount(): Promise<number> {
  if (!dbOn) return sampleOrders().filter((o) => o.status === "new").length;
  return (await db()`select count(*)::int as n from orders where status = 'new'`)[0].n;
}

export async function homeNumbers() {
  if (!dbOn) {
    const all = sampleOrders();
    const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
    const today = all.filter((o) => day(o.created_at) === day(new Date()));
    const sum = (list: Order[]) => list.reduce((n, o) => n + o.total, 0);
    const count = (s: Status) => all.filter((o) => o.status === s).length;
    return {
      fresh: all.filter((o) => o.status === "new").reverse(), low: sampleProducts.filter((p) => p.stock !== undefined && p.stock <= LOW).sort((a, b) => a.stock! - b.stock!),
      day: { orders: today.length, ordered: sum(today), paid: sum(today.filter((o) => o.paid_at)) }, waiting: { fresh: count("new"), packed: count("packed"), sent: count("sent") },
    };
  }
  const sql = db();
  const today = sql`date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'`;
  const [fresh, [day], low, [waiting]] = await Promise.all([
    sql<Order[]>`select * from orders where status = 'new' order by created_at limit 6`,
    sql<{ orders: number; ordered: number; paid: number }[]>`select count(*) filter (where created_at >= ${today} and status <> 'cancelled')::int as orders, coalesce(sum(total) filter (where created_at >= ${today} and status <> 'cancelled'), 0)::float8 as ordered, coalesce(sum(total) filter (where paid_at >= ${today} and status <> 'cancelled'), 0)::float8 as paid from orders`,
    sql`select * from products where stock <= ${LOW} and not hidden order by stock, name limit 8`,
    sql<{ fresh: number; packed: number; sent: number }[]>`select count(*) filter (where status = 'new')::int as fresh, count(*) filter (where status = 'packed')::int as packed, count(*) filter (where status = 'sent')::int as sent from orders`,
  ]);
  return { fresh: [...fresh], day, low: low.map(toProduct), waiting };
}

/** One page of orders, plus one extra to show that there are more. */
export async function findOrders(show: string, q: string, page: number): Promise<{ orders: Order[]; count: (status: string) => number }> {
  const number = q.replace(/^sj-?/i, "");
  // People type 0803 as well as +234 803, so phones are compared by their last digits.
  const phone = q.replace(/\D/g, "").replace(/^(234|0)/, "");
  if (!dbOn) {
    const all = sampleOrders(), has = (s: string) => s.toLowerCase().includes(q.toLowerCase());
    const orders = all.filter((o) => (show === "all" || o.status === show) && (!q || has(o.name) || has(o.city) || has(o.email) || String(o.id) === number || (phone.length > 2 && o.phone.replace(/\D/g, "").includes(phone))));
    return { orders: page > 1 ? [] : show === "new" ? orders.reverse() : orders, count: (s) => all.filter((o) => o.status === s).length };
  }
  const sql = db();
  const like = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const where = sql`where true ${show === "all" ? sql`` : sql`and status = ${show}`} ${q ? sql`and (name ilike ${like} or city ilike ${like} or email ilike ${like} or id::text = ${number} ${phone.length > 2 ? sql`or regexp_replace(phone, '\\D', '', 'g') like ${`%${phone}%`}` : sql``})` : sql``}`;
  const [orders, counts] = await Promise.all([
    // The oldest new order comes first, because it has waited longest.
    sql<Order[]>`select * from orders ${where} order by created_at ${show === "new" ? sql`asc` : sql`desc`} limit ${ORDERS_PER_PAGE + 1} offset ${(page - 1) * ORDERS_PER_PAGE}`,
    sql`select status, count(*)::int as n from orders where status in ${sql([...steps])} group by status`,
  ]);
  return { orders: [...orders], count: (s) => counts.find((c) => c.status === s)?.n ?? 0 };
}

export async function getOrder(id: number): Promise<Order | undefined> {
  if (!dbOn) return sampleOrders().find((o) => o.id === id);
  return (await db()<Order[]>`select * from orders where id = ${id}`)[0];
}

export async function allProducts(byCategory?: boolean): Promise<StoredProduct[]> {
  if (!dbOn) return byCategory ? [...sampleProducts].sort((a, b) => a.category.localeCompare(b.category) || a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name)) : sampleProducts;
  const sql = db();
  return (await sql`select * from products order by ${byCategory ? sql`category, brand, name` : sql`place, created_at desc`}`).map(toProduct);
}

export const oneProduct = async (slug: string): Promise<StoredProduct | undefined> => (dbOn ? (await db()`select * from products where slug = ${slug}`).map(toProduct)[0] : sampleProducts.find((p) => p.slug === slug));

export const allBrands = async (): Promise<string[]> => (dbOn ? (await db()`select distinct brand from products where brand <> '' order by brand`).map((b) => b.brand) : [...new Set(samples.map((p) => p.brand))].sort());

export const deliveryFees = async (): Promise<Delivery[]> => (dbOn ? [...(await db()<Delivery[]>`select state, fee, days from delivery order by state`)] : sampleDelivery);
