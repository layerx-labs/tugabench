import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@tugabench/core"],
  // Two root layouts (PT in app/(pt), EN in app/en), so the 404 is app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Results and datasets live outside the app; let file tracing see the monorepo root.
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
};

export default config;
