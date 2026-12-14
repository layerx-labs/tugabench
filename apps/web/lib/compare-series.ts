/**
 * Series styles for the compare page. Unlike the rest of the site, where colour follows the model
 * (seriesColor(colorSlot)), compare colours follow the position in the selection, so the (at most
 * four) selected models can never share a colour. Each position also gets its own fill pattern,
 * so series stay apart without relying on colour (colour-blind readers, greyscale print).
 */

export const COMPARE_MAX = 4;

/** "solid" draws no overlay; the others reference the SVG patterns in <ComparePatternDefs>. */
export type ComparePattern = "solid" | "diagonal" | "dots" | "cross";

export type CompareSeries = { color: string; pattern: ComparePattern };

/** Colours live in globals.css (--compare-1..4): blue, orange, pink, green. */
export const COMPARE_SERIES: readonly CompareSeries[] = [
  { color: "var(--compare-1)", pattern: "solid" },
  { color: "var(--compare-2)", pattern: "diagonal" },
  { color: "var(--compare-3)", pattern: "dots" },
  { color: "var(--compare-4)", pattern: "cross" },
];

/** Style for the model at `index` (0-based) in the compare selection. */
export function compareSeries(index: number): CompareSeries {
  const s = COMPARE_SERIES[index];
  if (!Number.isInteger(index) || !s) {
    throw new RangeError(`compare selection index ${index} outside 0..${COMPARE_MAX - 1}`);
  }
  return s;
}

/** Element id of a pattern overlay, or undefined for the solid series. */
export function comparePatternId(pattern: ComparePattern): string | undefined {
  return pattern === "solid" ? undefined : `compare-pattern-${pattern}`;
}
