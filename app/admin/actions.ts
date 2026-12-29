"use server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { endSession, requireAdmin, startSession } from "@/lib/admin";
import { CATALOGUE } from "@/lib/catalogue";
import { db, dbOn } from "@/lib/db";
import { steps, type OrderLine, type Status } from "@/lib/order";
import { hashPassword, MIN_PASSWORD, passwordMatches } from "@/lib/password";
import { clearUnusedPhotos, isOurPhoto, savePhoto } from "@/lib/photos";
import { types } from "@/lib/products";
import { visitor } from "@/lib/visitor";

export type Result = { error?: string; ok?: string };
/** Sent back while only the samples are showing. */
const sampleOnly: { error: string } = { error: "Saving isn’t switched on yet, so nothing was changed." };
const MOST = 1_000_000_000;
const text = (v: unknown, max = 200) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
/** A whole number of zero or more, or undefined for anything else. */
const whole = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MOST ? v : undefined);

// A real scrypt result for no one, so a wrong email takes as long to refuse as a wrong password.
const nobody = hashPassword("nobody has this password");

export async function login(_: Result, form: FormData): Promise<Result> {
  if (!dbOn) return { error: "The dashboard isn’t connected to a database yet." };
  const sql = db(), from = await visitor();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where from_ip = ${from} and at > now() - interval '15 minutes'`;
  if (n >= 10) return { error: "Too many tries. Wait 15 minutes, then try again." };
  const [admin] = await sql`select id, password from admins where email = ${text(form.get("email")).toLowerCase()}`;
  const right = await passwordMatches(String(form.get("password") ?? "").slice(0, 200), admin?.password ?? (await nobody));
  if (!admin || !right) {
    await sql`insert into login_failures (from_ip) values (${from})`;
    return { error: "That email and password don’t match. Check them and try again." };
  }
  await sql`delete from login_failures where from_ip = ${from} or at < now() - interval '1 day'`;
  await startSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await requireAdmin();
  if (dbOn) await endSession();
  redirect("/admin/login");
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const { id } = await requireAdmin();
  if (!dbOn) return sampleOnly;
  const sql = db();
  const next = String(form.get("next") ?? "");
  if (next.length < MIN_PASSWORD || next.length > 200) return { error: `Use at least ${MIN_PASSWORD} characters for the new password.` };
  const [admin] = await sql`select password from admins where id = ${id}`;
  if (!(await passwordMatches(String(form.get("now") ?? "").slice(0, 200), admin.password))) return { error: "The current password isn’t right." };
  await sql`update admins set password = ${await hashPassword(next)} where id = ${id}`;
  await sql`delete from admin_sessions where admin_id = ${id}`;
  await startSession(id);
  return { ok: "Password changed. Any other phone or computer has been logged out." };
}

export async function uploadPhoto(form: FormData): Promise<{ src: string } | { error: string }> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  const file = form.get("photo");
  if (!(file instanceof Blob) || !file.size) return { error: "Choose a photo first." };
  try {
    const src = await savePhoto(file);
    await db()`insert into photos (src) values (${src})`;
    return { src };
  } catch (e) {
    console.error("Photo not saved", e);
    return { error: "That photo couldn’t be saved. Try again, or try another photo." };
  }
}

export type Draft = {
  name: string; brand: string; type: string; price?: number; was?: number; stock?: number; condition: string; summary: string; keywords: string; hidden: boolean;
  colors: { name: string; hex: string; image: string; cutout?: string }[]; optionName: string; options: { label: string; add?: number }[]; facts: [string, string][]; specs: [string, string][];
};
const tints = ["#cfe9dc", "#f1e2bd", "#cfe0f3", "#f3d6cd", "#dfe3e0", "#dcd8f0"];

/** Adds a product when `slug` is null, otherwise changes that one. */
export async function saveProduct(slug: string | null, d: Draft): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  const sql = db();
  const type = types.find((t) => t.slug === d.type);
  const price = whole(d.price), was = d.was === undefined ? undefined : whole(d.was), name = text(d.name, 90), brand = text(d.brand, 40);
  if (!Array.isArray(d.colors) || !d.colors.length || d.colors.length > 12) return { error: "Add at least one photo." };
  if (!name) return { error: "Enter the product’s name." };
  if (!type) return { error: "Choose what kind of product it is." };
  if (!price) return { error: "Enter the price." };
  if (was !== undefined && was <= price) return { error: "The old price must be higher than the price now. Leave it empty if there’s no price drop." };
  const colors = d.colors.map((c) => ({ name: text(c.name, 40) || "As shown", hex: /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#d5dbd8", image: c.image, ...(isOurPhoto(c.cutout) ? { cutout: c.cutout } : {}) }));
  if (!colors.every((c) => isOurPhoto(c.image))) return { error: "One of the photos didn’t upload. Remove it and add it again." };
  if (new Set(colors.map((c) => c.name.toLowerCase())).size < colors.length) return { error: "Give each colour its own name, so shoppers can tell them apart." };
  const options = (d.options ?? []).slice(0, 12).map((o) => ({ label: text(o.label, 40), add: whole(o.add) ?? 0 })).filter((o) => o.label);
  if (new Set(options.map((o) => o.label.toLowerCase())).size < options.length) return { error: "Two of the versions have the same name." };
  const pairs = (list: [string, string][], max: number) => (list ?? []).map(([a, b]) => [text(a, 60), text(b, 160)]).filter(([a, b]) => a && b).slice(0, max);
  const row = {
    name, brand, type: type.slug, category: type.category, price, was: was ?? null, stock: whole(d.stock) ?? null, condition: text(d.condition, 30) || null, summary: text(d.summary, 400), keywords: text(d.keywords) || null, hidden: !!d.hidden,
    colors: sql.json(colors), options: options.length ? sql.json(options) : null, option_name: options.length ? text(d.optionName, 30) || null : null, facts: sql.json(pairs(d.facts, 3)), specs: sql.json(pairs(d.specs, 30)),
  };
  if (slug) {
    const done = await sql`update products set ${sql(row)}, updated_at = now() where slug = ${slug}`;
    if (!done.count) return { error: "This product was deleted, so it can’t be changed." };
  } else {
    const stem = `${brand} ${name}`.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "product";
    for (let n = 1; ; n++) {
      // New products go first in the shop.
      const made = await sql`insert into products ${sql({ ...row, slug: n > 1 ? `${stem}-${n}` : stem, tint: tints[Math.floor(Math.random() * tints.length)], place: -1 })} on conflict (slug) do nothing`;
      if (made.count) break;
      if (n > 50) return { error: "Too many products share that name. Change it a little." };
    }
  }
  updateTag(CATALOGUE);
  after(clearUnusedPhotos);
  redirect(`/admin/products?saved=${slug ? "changed" : "added"}`);
}

export async function deleteProduct(slug: string): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  await db()`delete from products where slug = ${String(slug)}`;
  updateTag(CATALOGUE);
  after(clearUnusedPhotos);
  redirect("/admin/products?saved=deleted");
}

/** Saves several prices and stock counts from the quick list. A null stock means nobody is counting. */
export async function savePrices(changes: { slug: string; price?: number; stock?: number | null }[]): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  const list = Array.isArray(changes) ? changes.slice(0, 1000) : [];
  if (list.some((c) => ("price" in c && !whole(c.price)) || (c.stock != null && whole(c.stock) === undefined))) return { error: "One of the prices is empty. Every product needs a price." };
  await db().begin(async (tx) => {
    for (const c of list) {
      // An old price that is no longer higher would show a price drop that isn't one.
      if (c.price) await tx`update products set price = ${c.price}, was = case when was > ${c.price} then was end, updated_at = now() where slug = ${c.slug}`;
      if (c.stock !== undefined) await tx`update products set stock = ${c.stock}, updated_at = now() where slug = ${c.slug}`;
    }
  });
  updateTag(CATALOGUE);
  return { ok: `${list.length} ${list.length === 1 ? "product" : "products"} saved. The shop shows it now.` };
}

export async function saveDelivery(states: string[], fee: number | undefined, days: string): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  const amount = whole(fee), time = text(days, 60);
  if (amount === undefined || !time) return { error: "Enter a fee and how long delivery takes." };
  if (!Array.isArray(states) || !states.length) return { error: "Choose at least one state." };
  await db()`update delivery set fee = ${amount}, days = ${time} where state in ${db()(states.map(String))}`;
  updateTag(CATALOGUE);
  return { ok: states.length === 1 ? `${states[0]} saved` : `${states.length} states saved` };
}

export async function setPaid(id: number, paid: boolean): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  await db()`update orders set paid_at = ${paid ? new Date() : null} where id = ${Number(id)}`;
  refresh();
  return {};
}

export async function setStatus(id: number, status: Status): Promise<Result> {
  await requireAdmin();
  if (!dbOn) return sampleOnly;
  if (status !== "cancelled" && !steps.includes(status)) return {};
  await db().begin(async (tx) => {
    const [order] = await tx`select status, lines from orders where id = ${Number(id)} for update`;
    // A cancelled order stays cancelled, because its stock has already gone back.
    if (!order || order.status === "cancelled") return;
    await tx`update orders set status = ${status} where id = ${Number(id)}`;
    if (status === "cancelled") for (const l of order.lines as OrderLine[]) await tx`update products set stock = stock + ${l.qty} where slug = ${l.slug}`;
  });
  updateTag(CATALOGUE);
  return {};
}
