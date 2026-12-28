// Photos are already resized, by scripts/images.mjs or when they are uploaded, so just point at the right file.
// Uploaded photos (their names end in "-up") stop at 1080 pixels.
export default function loader({ src, width }: { src: string; width: number }) {
  if (src.endsWith("-up.webp")) width = Math.min(width, 1080);
  return src.replace(/\.webp$/, `-${width}.webp`);
}
