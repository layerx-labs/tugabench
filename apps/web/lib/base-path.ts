/**
 * Path prefix the site is served under (layerx.xyz/tugabench). `next/link` adds it on its own;
 * plain `<a>` tags to internal pages must use `withBase`. Empty string serves at the root.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/tugabench").replace(/\/$/, "");

export const withBase = (path: string) => (path === "/" ? BASE_PATH || "/" : `${BASE_PATH}${path}`);
