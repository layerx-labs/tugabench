import type { NextConfig } from "next";
import { BASE_PATH } from "./lib/base-path";

const config: NextConfig = {
  // Served at layerx.xyz/tugabench: the LayerX site proxies that prefix here (as it does for
  // /ardaven and /ai-gateway), so every route and asset carries it.
  basePath: BASE_PATH,
  output: "export",
  // No trailing slashes: the LayerX site redirects /tugabench/x/ to /tugabench/x before proxying.
  images: { unoptimized: true },
  transpilePackages: ["@tugabench/core"],
  // Two root layouts (PT in app/(pt), EN in app/en), so the 404 is app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Results and datasets live outside the app; let file tracing see the monorepo root.
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
};

export default config;
