/**
 * Hand-rolled SVG charts. Pure components (no hooks) so they render in server and client trees.
 * Colours come from CSS variables; text always uses text tokens, never the series colour.
 */
import type { ReactNode } from "react";
import { fmt } from "@/lib/format";
import { getMessages, type Locale } from "@/lib/i18n";

const FONT_PX = 11;

/** Approximate text width for label layout (system sans at 11px). */
function textWidth(s: string, px = FONT_PX): number {
  return s.length * px * 0.56;
}

/** Horizontal bar with only the data end rounded, anchored at the baseline. */
function hbarPath(x0: number, x1: number, y: number, h: number, r = 3): string {
  const w = Math.max(0, x1 - x0);
  const rr = Math.min(r, w, h / 2);
  return `M${x0},${y}H${x0 + w - rr}Q${x0 + w},${y} ${x0 + w},${y + rr}V${y + h - rr}Q${x0 + w},${y + h} ${x0 + w - rr},${y + h}H${x0}Z`;
}

/** Vertical bar with only the top rounded, anchored at the baseline. */
function vbarPath(x: number, w: number, yTop: number, yBase: number, r = 3): string {
  const h = Math.max(0, yBase - yTop);
  const rr = Math.min(r, h, w / 2);
  return `M${x},${yBase}V${yTop + rr}Q${x},${yTop} ${x + rr},${yTop}H${x + w - rr}Q${x + w},${yTop} ${x + w},${yTop + rr}V${yBase}Z`;
}

export type BarDatum = {
  key: string;
  label: string;
  value: number;
  low?: number;
  high?: number;
  color: string;
  note?: string;
};

/** Ranked horizontal bars (0–100%) with 95% CI whiskers and a value label. */
export function HBarChart({
  locale,
  data,
  title,
  minWidth = 520,
}: {
  locale: Locale;
  data: BarDatum[];
  title: string;
  minWidth?: number;
}) {
  const f = fmt(locale);
  const ci = getMessages(locale).common.ci;
  const labelW = Math.min(
    190,
    Math.max(90, ...data.map((d) => textWidth(d.label + (d.note ? ` ${d.note}` : "")) + 16)),
  );
  const W = 760;
  const rowH = 26;
  const top = 8;
  const bottom = 26;
  const right = 56;
  const H = top + data.length * rowH + bottom;
  const x = (v: number) => labelW + Math.max(0, Math.min(1, v)) * (W - labelW - right);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="overflow-x-auto">
      <svg
        className="chart block w-full"
        style={{ minWidth }}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={title}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={x(t)} x2={x(t)} y1={top} y2={H - bottom} strokeWidth={1} />
            <text x={x(t)} y={H - bottom + 16} textAnchor="middle">
              {Math.round(t * 100)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const y = top + i * rowH;
          const barH = 12;
          const by = y + (rowH - barH) / 2;
          const cy = by + barH / 2;
          const valueX = x(d.high ?? d.value) + 6;
          return (
            <g key={d.key}>
              <title>
                {`${d.label}: ${f.pct(d.value)}${d.low !== undefined && d.high !== undefined ? ` (${ci} ${f.pct(d.low)}–${f.pct(d.high)})` : ""}`}
              </title>
              <rect x={0} y={y} width={W} height={rowH} fill="transparent" />
              <text x={labelW - 10} y={cy + 4} textAnchor="end" className="label-strong">
                {d.label}
                {d.note ? <tspan className="fill-[var(--faint)]">{` ${d.note}`}</tspan> : null}
              </text>
              <path d={hbarPath(x(0), x(d.value), by, barH)} fill={d.color} />
              {d.low !== undefined && d.high !== undefined ? (
                <g className="whisker" strokeWidth={1.5}>
                  <line x1={x(d.low)} x2={x(d.high)} y1={cy} y2={cy} />
                  <line x1={x(d.low)} x2={x(d.low)} y1={cy - 5} y2={cy + 5} />
                  <line x1={x(d.high)} x2={x(d.high)} y1={cy - 5} y2={cy + 5} />
                </g>
              ) : null}
              <text x={valueX} y={cy + 4} className="label-strong">
                {f.pct(d.value)}
              </text>
            </g>
          );
        })}
        <line className="axis" x1={x(0)} x2={x(0)} y1={top} y2={H - bottom} strokeWidth={1} />
      </svg>
    </div>
  );
}

export type Group = {
  key: string;
  label: string;
  values: {
    key: string;
    label: string;
    value: number | null;
    low?: number;
    high?: number;
    color: string;
    /** Id of an SVG <pattern> laid over the bar: a second, non-colour cue per series. */
    pattern?: string;
  }[];
};

/** Vertical grouped bars, 0–100%. One group per task or category, one bar per model. */
export function GroupedBarChart({
  locale,
  groups,
  title,
}: {
  locale: Locale;
  groups: Group[];
  title: string;
}) {
  const f = fmt(locale);
  const ci = getMessages(locale).common.ci;
  const perGroup = Math.max(1, ...groups.map((g) => g.values.length));
  const barW = 14;
  const gap = 2;
  const groupW = perGroup * (barW + gap) - gap;
  const groupGap = 28;
  const left = 34;
  const top = 10;
  const bottom = 44;
  const plotH = 200;
  const W = left + groups.length * (groupW + groupGap) + 8;
  const H = top + plotH + bottom;
  const y = (v: number) => top + plotH - Math.max(0, Math.min(1, v)) * plotH;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="overflow-x-auto">
      <svg
        className="chart block"
        width={Math.max(W, 320)}
        height={H}
        viewBox={`0 0 ${Math.max(W, 320)} ${H}`}
        role="img"
        aria-label={title}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={left} x2={Math.max(W, 320)} y1={y(t)} y2={y(t)} />
            <text x={left - 6} y={y(t) + 4} textAnchor="end">
              {Math.round(t * 100)}
            </text>
          </g>
        ))}
        {groups.map((g, gi) => {
          const gx = left + 12 + gi * (groupW + groupGap);
          return (
            <g key={g.key}>
              {g.values.map((v, vi) => {
                const bx = gx + vi * (barW + gap);
                if (v.value === null) return null;
                return (
                  <g key={v.key}>
                    <title>{`${g.label} · ${v.label}: ${f.pct(v.value)}${v.low !== undefined && v.high !== undefined ? ` (${ci} ${f.pct(v.low)}–${f.pct(v.high)})` : ""}`}</title>
                    <path d={vbarPath(bx, barW, y(v.value), y(0))} fill={v.color} />
                    {v.pattern ? (
                      <path d={vbarPath(bx, barW, y(v.value), y(0))} fill={`url(#${v.pattern})`} />
                    ) : null}
                    {v.low !== undefined && v.high !== undefined ? (
                      <g className="whisker" strokeWidth={1.25}>
                        <line x1={bx + barW / 2} x2={bx + barW / 2} y1={y(v.low)} y2={y(v.high)} />
                        <line x1={bx + 3} x2={bx + barW - 3} y1={y(v.low)} y2={y(v.low)} />
                        <line x1={bx + 3} x2={bx + barW - 3} y1={y(v.high)} y2={y(v.high)} />
                      </g>
                    ) : null}
                  </g>
                );
              })}
              <text
                x={gx + groupW / 2}
                y={top + plotH + 16}
                textAnchor="middle"
                className="label-strong"
              >
                {g.label}
              </text>
            </g>
          );
        })}
        <line className="axis" x1={left} x2={Math.max(W, 320)} y1={y(0)} y2={y(0)} />
      </svg>
    </div>
  );
}

export type ScatterPoint = {
  key: string;
  label: string;
  x: number;
  y: number;
  yLow?: number;
  yHigh?: number;
  color: string;
};

function niceLogTicks(min: number, max: number): number[] {
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(min)); e <= Math.ceil(Math.log10(max)); e++) {
    for (const m of [1, 2, 5]) {
      const v = m * 10 ** e;
      if (v >= min && v <= max) out.push(v);
    }
  }
  return out;
}

function niceLinearTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const step0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(v);
  return out;
}

/** Scatter of score (y, 0–100%) against cost or latency (x, optionally log), labelled points. */
export function ScatterChart({
  locale,
  points,
  title,
  xLabel,
  yLabel,
  xLog = false,
  formatX,
  footnote,
}: {
  locale: Locale;
  points: ScatterPoint[];
  title: string;
  xLabel: string;
  yLabel?: string;
  xLog?: boolean;
  formatX: (v: number) => string;
  footnote?: ReactNode;
}) {
  const f = fmt(locale);
  const msg = getMessages(locale);
  const W = 760;
  const H = 380;
  const m = { l: 48, r: 24, t: 14, b: 44 };
  const valid = points.filter((p) => Number.isFinite(p.x) && (!xLog || p.x > 0));
  if (valid.length === 0) {
    return <p className="text-sm text-muted">{msg.charts.noData}</p>;
  }
  const xs = valid.map((p) => p.x);
  let xMin = Math.min(...xs);
  let xMax = Math.max(...xs);
  if (xLog) {
    xMin = xMin / 1.5;
    xMax = xMax * 1.8;
  } else {
    const pad = (xMax - xMin || xMax || 1) * 0.12;
    xMin = Math.max(0, xMin - pad);
    xMax = xMax + pad * 2;
  }
  const ys = valid.flatMap((p) => [p.yLow ?? p.y, p.yHigh ?? p.y]);
  const yMin = Math.max(0, Math.floor((Math.min(...ys) - 0.05) * 10) / 10);
  const yMax = Math.min(1, Math.ceil((Math.max(...ys) + 0.03) * 10) / 10);
  const px = (v: number) =>
    m.l +
    (xLog
      ? (Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin))
      : (v - xMin) / (xMax - xMin)) *
      (W - m.l - m.r);
  const py = (v: number) => m.t + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - m.t - m.b);
  const xTicks = xLog ? niceLogTicks(xMin, xMax) : niceLinearTicks(xMin, xMax);
  const yTicks = niceLinearTicks(yMin, yMax, 5);

  // Greedy label placement: right of the point, nudged vertically to avoid overlaps.
  const placed: { x0: number; x1: number; y: number }[] = [];
  const labels = [...valid]
    .sort((a, b) => py(a.y) - py(b.y))
    .map((p) => {
      const w = textWidth(p.label);
      let lx = px(p.x) + 9;
      let anchor: "start" | "end" = "start";
      if (lx + w > W - 4) {
        lx = px(p.x) - 9;
        anchor = "end";
      }
      const x0 = anchor === "start" ? lx : lx - w;
      const x1 = x0 + w;
      let ly = py(p.y) + 4;
      for (let tries = 0; tries < 12; tries++) {
        const hit = placed.find((q) => Math.abs(q.y - ly) < 12 && q.x0 < x1 && x0 < q.x1);
        if (!hit) break;
        ly = hit.y + 12;
      }
      placed.push({ x0, x1, y: ly });
      return { key: p.key, lx, ly, anchor, label: p.label };
    });

  return (
    <figure>
      <div className="overflow-x-auto">
        <svg
          className="chart block w-full"
          style={{ minWidth: 520 }}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={title}
        >
          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line className="grid" x1={m.l} x2={W - m.r} y1={py(t)} y2={py(t)} />
              <text x={m.l - 6} y={py(t) + 4} textAnchor="end">
                {Math.round(t * 100)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <g key={`x${t}`}>
              <line className="grid" x1={px(t)} x2={px(t)} y1={m.t} y2={H - m.b} />
              <text x={px(t)} y={H - m.b + 16} textAnchor="middle">
                {formatX(t)}
              </text>
            </g>
          ))}
          <line className="axis" x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} />
          <text x={(m.l + W - m.r) / 2} y={H - 6} textAnchor="middle">
            {xLabel}
            {xLog ? ` ${msg.charts.logScale}` : ""}
          </text>
          <text transform={`translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)`} textAnchor="middle">
            {yLabel ?? msg.charts.yAxis}
          </text>
          {valid.map((p) => (
            <g key={p.key}>
              <title>{`${p.label}: ${f.pct(p.y)} · ${formatX(p.x)}`}</title>
              {p.yLow !== undefined && p.yHigh !== undefined ? (
                <line
                  className="whisker"
                  x1={px(p.x)}
                  x2={px(p.x)}
                  y1={py(p.yLow)}
                  y2={py(p.yHigh)}
                  strokeWidth={1.25}
                />
              ) : null}
              <circle
                cx={px(p.x)}
                cy={py(p.y)}
                r={5.5}
                fill={p.color}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            </g>
          ))}
          {labels.map((l) => (
            <text key={l.key} x={l.lx} y={l.ly} textAnchor={l.anchor} className="label-strong">
              {l.label}
            </text>
          ))}
        </svg>
      </div>
      {footnote ? <figcaption className="mt-2 text-xs text-muted">{footnote}</figcaption> : null}
    </figure>
  );
}

/** Compact CI visual for table cells: track 0–100, CI band, point estimate. */
export function CiBar({
  score,
  low,
  high,
  color = "var(--fg)",
}: {
  score: number;
  low: number;
  high: number;
  color?: string;
}) {
  const W = 72;
  const x = (v: number) => 1 + Math.max(0, Math.min(1, v)) * (W - 2);
  return (
    <svg width={W} height={10} viewBox={`0 0 ${W} 10`} aria-hidden="true" className="shrink-0">
      <rect x={0} y={4} width={W} height={2} rx={1} fill="var(--line)" />
      <rect
        x={x(low)}
        y={2}
        width={Math.max(2, x(high) - x(low))}
        height={6}
        rx={2}
        fill={color}
        opacity={0.35}
      />
      <rect x={x(score) - 1} y={0} width={2.5} height={10} rx={1} fill={color} />
    </svg>
  );
}

export function Legend({
  items,
}: {
  /** swatch replaces the default colour square, e.g. to show a series' pattern too. */
  items: { key: string; label: string; color: string; swatch?: ReactNode }[];
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((i) => (
        <li key={i.key} className="flex items-center gap-1.5">
          {i.swatch ?? (
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ background: i.color }}
              aria-hidden="true"
            />
          )}
          {i.label}
        </li>
      ))}
    </ul>
  );
}
