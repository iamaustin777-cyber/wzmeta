import type { NextConfig } from "next";

// Empty on Vercel / custom domain; "/wzmeta" when served from a GitHub Pages project site.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
