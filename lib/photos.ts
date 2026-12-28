import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_SECRET_KEY;
const folder = base && `${base}/storage/v1/object/public/products/`;

/** Only photos that came with the site or were uploaded through the dashboard. */
export const isOurPhoto = (src: unknown): src is string => typeof src === "string" && !src.includes("..") && /^[\w./:-]+\.webp$/.test(src)
  && ["/squares/", "/products/", "/uploads/", ...(folder ? [folder] : [])].some((start) => src.startsWith(start));

/** Saves a square photo in every size the shop uses and returns its address. */
export async function savePhoto(file: Blob) {
  const input = Buffer.from(await file.arrayBuffer());
  const name = `${randomBytes(9).toString("hex")}-up`;
  const sizes = await Promise.all([160, 320, 640, 1080].map(async (w) => [w, await sharp(input, { limitInputPixels: 40_000_000 }).rotate().resize(w, w, { fit: "cover" }).flatten({ background: "#fff" }).webp({ quality: w > 1000 ? 84 : 88 }).toBuffer()] as const));
  if (folder && key) {
    await Promise.all(sizes.map(async ([w, body]) => {
      const res = await fetch(`${base}/storage/v1/object/products/${name}-${w}.webp`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "image/webp", "Cache-Control": "max-age=31536000" }, body: new Uint8Array(body) });
      if (!res.ok) throw new Error(`Photo storage said ${res.status}: ${await res.text()}`);
    }));
    return `${folder}${name}.webp`;
  }
  // On this computer, without Supabase, photos go in public/uploads.
  if (process.env.NODE_ENV === "production") throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set");
  await mkdir("public/uploads", { recursive: true });
  await Promise.all(sizes.map(([w, body]) => writeFile(`public/uploads/${name}-${w}.webp`, body)));
  return `/uploads/${name}.webp`;
}
