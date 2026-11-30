/** Scores are 0..1 in results files; the site shows them as percentages. */
export function pct(x: number | null | undefined, digits = 1): string {
  if (x === null || x === undefined || Number.isNaN(x)) return "–";
  return (x * 100).toFixed(digits);
}

/** Half-width of a CI in percentage points, e.g. "±3.2". */
export function ciHalf(low: number, high: number, digits = 1): string {
  return `±${(((high - low) / 2) * 100).toFixed(digits)}`;
}

export function usd(x: number | null | undefined): string {
  if (x === null || x === undefined) return "–";
  if (x === 0) return "$0";
  if (x < 0.01) return `$${x.toFixed(4)}`;
  if (x < 1) return `$${x.toFixed(3)}`;
  return `$${x.toFixed(2)}`;
}

export function seconds(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "–";
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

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
