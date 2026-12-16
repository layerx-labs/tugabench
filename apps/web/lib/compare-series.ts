/**
 * Series styles for the compare page. Unlike the rest of the site, where colour follows the model
 * (seriesColor(colorSlot)), compare colours follow the position in the selection, so the (at most
 * four) selected models can never share a colour. Each position also gets its own fill pattern,
 * so series stay apart without relying on colour (colour-blind readers, greyscale print).
 */

export const COMPARE_MAX = 4;

/** "solid" draws no overlay; the others reference the SVG patterns in <ComparePatternDefs>. */
export type ComparePattern = "solid" | "diagonal" | "dots" | "lines";

export type CompareSeries = { color: string; pattern: ComparePattern };

/** Colours live in globals.css (--compare-1..4): blue, orange, pink, green. */
export const COMPARE_SERIES: readonly CompareSeries[] = [
  { color: "var(--compare-1)", pattern: "solid" },
  { color: "var(--compare-2)", pattern: "diagonal" },
  { color: "var(--compare-3)", pattern: "dots" },
  // Pink and green are the closest pair for deutan readers, so they get the two patterns that
  // differ most in shape (dots vs horizontal lines).
  { color: "var(--compare-4)", pattern: "lines" },
];

/** Style for the model at `index` (0-based) in the compare selection. */
export function compareSeries(index: number): CompareSeries {
  const s = COMPARE_SERIES[index];
  if (!Number.isInteger(index) || !s) {
    throw new RangeError(`compare selection index ${index} outside 0..${COMPARE_MAX - 1}`);
  }
  return s;
}

/**
 * Styles for a selection, keyed by model id. Position decides the style; a repeated id keeps its
 * first position and does not take a slot, so no two models share a colour or pattern.
 */
export function assignCompareSeries(ids: readonly string[]): Map<string, CompareSeries> {
  const unique = [...new Set(ids)];
  if (unique.length > COMPARE_MAX) {
    throw new RangeError(`compare selection has ${unique.length} models, max ${COMPARE_MAX}`);
  }
  return new Map(unique.map((id, i) => [id, compareSeries(i)]));
}

/** Element id of a pattern overlay, or undefined for the solid series. */
export function comparePatternId(pattern: ComparePattern): string | undefined {
  return pattern === "solid" ? undefined : `compare-pattern-${pattern}`;
}

/** AMALIA, the Portuguese model, is always in the default comparison when it has a result. */
export const FEATURED_COMPARE_MODEL = "layerx-labs/AMALIA-9B-0626-DPO-GGUF";

/**
 * Models the compare page starts with: the top three of the ranking plus the featured model. When
 * the featured model is already in the top three, the fourth model takes its place; without a
 * result for it, the top three alone.
 */
export function defaultCompareSelection(
  rows: readonly { id: string }[],
  featured: string = FEATURED_COMPARE_MODEL,
): string[] {
  const ids = rows.map((r) => r.id);
  if (!ids.includes(featured)) return ids.slice(0, 3);
  const top = ids.filter((id) => id !== featured).slice(0, COMPARE_MAX - 1);
  return ids.filter((id) => id === featured || top.includes(id));
}
