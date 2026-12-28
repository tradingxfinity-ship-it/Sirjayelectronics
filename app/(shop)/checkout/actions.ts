"use server";
import { updateTag } from "next/cache";
import type { Line } from "@/lib/cart";
import { CATALOGUE, toProduct } from "@/lib/catalogue";
import { db, dbOn } from "@/lib/db";
import { checks, type OrderLine } from "@/lib/order";
import { naira } from "@/lib/store-config";
import { visitor } from "@/lib/visitor";

type Request = { name: string; phone: string; email: string; state: string; city: string; address: string; landmark: string; method: string; lines: Line[]; total: number };
const methods = ["Card", "Bank transfer", "USSD", "Pay on delivery"];
class Refused extends Error {}

/** Saves an order. Prices, stock and delivery come from the database, never from the browser. */
export async function placeOrder(r: Request): Promise<{ number?: number } | { error: string }> {
  if (!dbOn) return {};
  const text = (v: unknown) => String(v ?? "").trim().slice(0, 300);
  const who = { name: text(r?.name), phone: text(r?.phone), email: text(r?.email), state: text(r?.state), city: text(r?.city), address: text(r?.address) };
  for (const [field, value] of Object.entries(who)) {
    const wrong = checks[field](value);
    if (wrong) return { error: wrong };
  }
  const wanted = Array.isArray(r.lines) ? r.lines : [];
  if (!wanted.length || wanted.length > 60 || !methods.includes(r.method) || !wanted.every((l) => l && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 10)) return { error: "Something in your cart isn’t right. Go back to the cart and check it." };

  const from = await visitor();
  const sql = db();
  try {
    const number = await sql.begin(async (tx) => {
      const [{ n }] = await tx`select count(*)::int as n from orders where from_ip = ${from} and created_at > now() - interval '1 hour'`;
      if (n >= 10) throw new Refused("That’s a lot of orders in one hour. Please try again later.");
      const slugs = [...new Set(wanted.map((l) => String(l.slug)))].sort();
      // Locked in a fixed order, so two people buying the last one can't both get it.
      const found = (await tx`select * from products where slug in ${tx(slugs)} and not hidden order by slug for update`).map(toProduct);
      const lines: OrderLine[] = wanted.map((l) => {
        const p = found.find((p) => p.slug === l.slug);
        const color = p?.colors.find((c) => c.name === l.color);
        const option = p?.options?.find((o) => o.label === l.option);
        if (!p || !color || (p.options ? !option : l.option)) throw new Refused("Something in your cart is no longer sold. Refresh the page to see what’s left.");
        return { slug: p.slug, name: `${p.brand} ${p.name}`.trim(), color: color.name, option: option?.label, qty: l.qty, price: p.price + (option?.add ?? 0), image: color.image };
      });
      for (const p of found) {
        const qty = lines.filter((l) => l.slug === p.slug).reduce((n, l) => n + l.qty, 0);
        if (p.stock === undefined) continue;
        if (p.stock < qty) throw new Refused(p.stock ? `We only have ${p.stock} of ${p.name} left. Go back to the cart to change it.` : `${p.name} has just sold out. Go back to the cart to remove it.`);
        await tx`update products set stock = stock - ${qty} where slug = ${p.slug}`;
      }
      const [delivery] = await tx`select fee from delivery where state = ${who.state}`;
      if (!delivery) throw new Refused("Choose your state");
      const goods = lines.reduce((n, l) => n + l.price * l.qty, 0);
      const total = goods + delivery.fee;
      if (total !== r.total) throw new Refused(`A price has changed and your total is now ${naira(total)}. Check it, then place the order again.`);
      const [order] = await tx`insert into orders ${tx({ ...who, landmark: text(r.landmark), method: r.method, lines: tx.json(lines as never), goods, delivery_fee: delivery.fee, total, from_ip: from })} returning id`;
      return order.id as number;
    });
    updateTag(CATALOGUE);
    return { number };
  } catch (e) {
    if (e instanceof Refused) {
      updateTag(CATALOGUE); // so the page shows the new price or stock
      return { error: e.message };
    }
    console.error("Order not saved", e);
    return { error: "We couldn’t save your order. Please try again in a minute." };
  }
}
