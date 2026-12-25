// Photos are already resized by scripts/images.mjs, so just point at the right file.
export default function loader({ src, width }: { src: string; width: number }) {
  return src.replace(/\.webp$/, `-${width}.webp`);
}
