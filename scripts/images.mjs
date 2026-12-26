// Makes every web size of the photos in assets/: squares/ (ordinary product photos, cropped to a square),
// products/ (cut-outs for featured spots) and scenes/ (wide backgrounds). Run "npm run images" after adding or changing one.
import { mkdir, readdir, stat } from "node:fs/promises";
import sharp from "sharp";

const widths = [160, 320, 640, 1080, 1800, 2600];
const jobs = [];
for (const dir of ["squares", "products", "scenes"]) {
  await mkdir(`public/${dir}`, { recursive: true });
  for (const file of await readdir(`assets/${dir}`)) {
    if (!file.endsWith(".webp")) continue;
    const src = `assets/${dir}/${file}`;
    const changed = (await stat(src)).mtimeMs;
    for (const width of widths) {
      const out = `public/${dir}/${file.replace(".webp", `-${width}.webp`)}`;
      const done = await stat(out).catch(() => null);
      if (done && done.mtimeMs > changed) continue;
      jobs.push(() => sharp(src).resize({ width, height: dir === "squares" ? width : undefined, fit: "cover", withoutEnlargement: dir !== "squares" }).webp({ quality: width > 1000 ? 86 : 90, alphaQuality: 100 }).toFile(out));
    }
  }
}
const total = jobs.length;
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.pop()(); }));
console.log(`${total} images written`);
