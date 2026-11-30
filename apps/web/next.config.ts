import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@tugabench/core"],
  // Results and datasets live outside the app; let file tracing see the monorepo root.
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
};

export default config;
