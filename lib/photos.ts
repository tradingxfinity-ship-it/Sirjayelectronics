import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { db } from "./db";

const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_SECRET_KEY;
const folder = base && `${base}/storage/v1/object/public/products/`;

/** Only photos that came with the site or were uploaded through the dashboard. */
export const isOurPhoto = (src: unknown): src is string => typeof src === "string" && !src.includes("..") && /^[\w./:-]+\.webp$/.test(src)
  && ["/squares/", "/products/", "/uploads/", ...(folder ? [folder] : [])].some((start) => src.startsWith(start));

const widths = [160, 320, 640, 1080];
/** The most each size may weigh, in bytes. All four together come to about 300 KB at the very most. */
const most: Record<number, number> = { 160: 12_000, 320: 35_000, 640: 85_000, 1080: 170_000 };

/** Makes one size, lowering the quality a little at a time only when a very detailed photo comes out too heavy. */
async function shrink(input: Buffer, width: number) {
  const photo = sharp(input, { limitInputPixels: 40_000_000 }).rotate();
  const { width: w = width, height: h = width } = await photo.metadata();
  const side = Math.min(width, w, h); // stretching a small photo only makes it heavier
  let body: Buffer = Buffer.alloc(0);
  for (const quality of [86, 78, 70, 60, 48, 35]) {
    body = await photo.clone().resize(side, side, { fit: "cover" }).flatten({ background: "#fff" }).webp({ quality }).toBuffer();
    if (body.length <= most[width]) break;
  }
  return body;
}

/** Saves a square photo in every size the shop uses and returns its address. The original is never kept. */
export async function savePhoto(file: Blob) {
  const input = Buffer.from(await file.arrayBuffer());
  const name = `${randomBytes(9).toString("hex")}-up`;
  const sizes = await Promise.all(widths.map(async (w) => [w, await shrink(input, w)] as const));
  if (folder && key) {
    const sent = await Promise.all(sizes.map(async ([w, body]) => {
      const res = await fetch(`${base}/storage/v1/object/products/${name}-${w}.webp`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "image/webp", "Cache-Control": "max-age=31536000" }, body: new Uint8Array(body) }).catch((e) => new Response(String(e), { status: 503 }));
      return res.ok ? "" : `Photo storage said ${res.status}: ${await res.text()}`;
    }));
    const wrong = sent.find(Boolean);
    if (wrong) {
      await removePhotos([`${folder}${name}.webp`]).catch(() => {}); // don't leave half a photo behind
      throw new Error(wrong);
    }
    return `${folder}${name}.webp`;
  }
  // On this computer, without Supabase, photos go in public/uploads.
  if (process.env.NODE_ENV === "production") throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set");
  await mkdir("public/uploads", { recursive: true });
  await Promise.all(sizes.map(([w, body]) => writeFile(`public/uploads/${name}-${w}.webp`, body)));
  return `/uploads/${name}.webp`;
}

/** Deletes every size of these uploaded photos. Photos that came with the site are never touched. */
async function removePhotos(list: string[]) {
  const files = (start: string) => list.filter((src) => src.startsWith(start)).map((src) => src.slice(start.length))
    .filter((n) => /^[0-9a-f]{18}-up\.webp$/.test(n)).flatMap((n) => widths.map((w) => n.replace(".webp", `-${w}.webp`)));
  const stored = folder ? files(folder) : [];
  if (stored.length && key) {
    const res = await fetch(`${base}/storage/v1/object/products`, { method: "DELETE", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: stored }) });
    if (!res.ok) throw new Error(`Photo storage said ${res.status}: ${await res.text()}`);
  }
  if (process.env.NODE_ENV !== "production") await Promise.all(files("/uploads/").map((f) => rm(`public/uploads/${f}`, { force: true })));
}

/**
 * Clears out uploaded photos that no product and no order uses: ones that were replaced, deleted, or never saved.
 * A photo is left alone for its first day, because someone may still be filling in the product it belongs to.
 */
export async function clearUnusedPhotos() {
  try {
    const sql = db();
    const unused = await sql<{ src: string }[]>`
      select src from photos f where created_at < now() - interval '1 day'
      and not exists (select 1 from products p where position(f.src in p.colors::text) > 0)
      and not exists (select 1 from orders o where position(f.src in o.lines::text) > 0)
      order by created_at limit 200`;
    // Only photos in the storage this site is connected to now can be deleted from it.
    const list = unused.map((r) => r.src).filter((src) => (folder && key && src.startsWith(folder)) || (process.env.NODE_ENV !== "production" && src.startsWith("/uploads/")));
    if (!list.length) return;
    await removePhotos(list);
    await sql`delete from photos where src in ${sql(list)}`;
  } catch (e) {
    console.error("Unused photos not cleared", e); // it tries again after the next save
  }
}
