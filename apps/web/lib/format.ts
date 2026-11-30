import type { Locale } from "./i18n";

/** Fixed-point number with the locale's decimal separator (PT uses a decimal comma). */
function fixed(x: number, digits: number, locale: Locale): string {
  const s = x.toFixed(digits);
  return locale === "pt" ? s.replace(".", ",") : s;
}

/**
 * Locale-aware number formatters. PT-PT uses a decimal comma and puts the currency after the
 * amount ("0,95 US$", which is how CLDR formats USD for pt-PT); EN keeps "$0.95".
 */
export function fmt(locale: Locale) {
  const num = (x: number, digits = 1) => fixed(x, digits, locale);
  const money = (amount: string) => (locale === "pt" ? `${amount} US$` : `$${amount}`);
  return {
    num,
    /** Scores are 0..1 in results files; the site shows them as percentages. */
    pct(x: number | null | undefined, digits = 1): string {
      if (x === null || x === undefined || Number.isNaN(x)) return "–";
      return num(x * 100, digits);
    },
    /** Half-width of a CI in percentage points, e.g. "±3.2" (EN) or "±3,2" (PT). */
    ciHalf(low: number, high: number, digits = 1): string {
      return `±${num(((high - low) / 2) * 100, digits)}`;
    },
    usd(x: number | null | undefined): string {
      if (x === null || x === undefined) return "–";
      if (x === 0) return money("0");
      if (x < 0.01) return money(num(x, 4));
      if (x < 1) return money(num(x, 3));
      return money(num(x, 2));
    },
    seconds(ms: number | null | undefined): string {
      if (ms === null || ms === undefined) return "–";
      return ms < 1000 ? `${Math.round(ms)} ms` : `${num(ms / 1000, 1)} s`;
    },
    /** Any number as written, with the locale decimal separator (e.g. a temperature of 0.7). */
    plain(x: number): string {
      const s = String(x);
      return locale === "pt" ? s.replace(".", ",") : s;
    },
    /** Integer with the locale's digit grouping. */
    int(x: number): string {
      return x.toLocaleString(locale === "pt" ? "pt-PT" : "en");
    },
  };
}

export type Formatter = ReturnType<typeof fmt>;

export function isoDate(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

/** Dotted versions compared numerically ("0.10.0" > "0.9.1"); non-numeric parts as text. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(/[.-]/);
  const pb = b.split(/[.-]/);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? "0";
    const y = pb[i] ?? "0";
    const nx = Number(x);
    const ny = Number(y);
    const d = Number.isNaN(nx) || Number.isNaN(ny) ? x.localeCompare(y) : nx - ny;
    if (d !== 0) return d;
  }
  return 0;
}

/** URL-safe slug for a model id like "openai/gpt-5.1" → "openai-gpt-5-1". */
export function modelSlug(id: string): string {
  return id
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Categorical slots are CSS variables; light and dark values live in globals.css. */
export const SERIES_SLOTS = 8;
export function seriesColor(slot: number): string {
  return `var(--series-${((slot - 1) % SERIES_SLOTS) + 1})`;
}
