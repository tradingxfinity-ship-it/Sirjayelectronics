import type { NextConfig } from "next";

const config: NextConfig = {
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", imageSizes: [160, 320], deviceSizes: [640, 1080, 1800, 2600] },
};
export default config;
