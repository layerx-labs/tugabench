import { type CompareSeries, comparePatternId } from "@/lib/compare-series";

/** Overlay strokes use the card colour, so the pattern reads as gaps cut into the bar. */
const INK = { stroke: "var(--surface)", strokeWidth: 1.5, strokeOpacity: 0.85 };

/**
 * Pattern overlays for the compare page, rendered once per page and referenced by id from the
 * bars, legend swatches, chips and table headers.
 */
export function ComparePatternDefs() {
  return (
    <svg width={0} height={0} aria-hidden="true" className="absolute">
      <defs>
        <pattern
          id={comparePatternId("diagonal")}
          width={5}
          height={5}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1={2.5} y1={0} x2={2.5} y2={5} {...INK} />
        </pattern>
        <pattern id={comparePatternId("dots")} width={5} height={5} patternUnits="userSpaceOnUse">
          <circle cx={2.5} cy={2.5} r={1.3} fill={INK.stroke} fillOpacity={INK.strokeOpacity} />
        </pattern>
        <pattern id={comparePatternId("lines")} width={4} height={4} patternUnits="userSpaceOnUse">
          <line x1={0} y1={2} x2={4} y2={2} {...INK} strokeWidth={1} />
        </pattern>
      </defs>
    </svg>
  );
}

/** Colour plus pattern swatch: the compare page's stand-in for ModelDot. */
export function SeriesSwatch({ series, size = 12 }: { series: CompareSeries; size?: number }) {
  const id = comparePatternId(series.pattern);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width={size} height={size} rx={2} fill={series.color} />
      {id ? <rect width={size} height={size} rx={2} fill={`url(#${id})`} /> : null}
    </svg>
  );
}
