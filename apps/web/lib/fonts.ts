import localFont from "next/font/local";

/**
 * Inter, self-hosted through next/font as on the LayerX landing page: the same latin + latin-ext
 * variable subset (full 100–900 wght axis, cv05 and tnum kept), preloaded and served from the
 * immutable /_next/static path. The file and its OFL licence live in fonts/Inter.
 */
export const inter = localFont({
  src: "../fonts/Inter/Inter-Variable-subset.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["Verdana", "-apple-system", "system-ui", "Arial", "Helvetica", "sans-serif"],
});
