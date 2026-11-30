import type { Metric } from "./schemas.ts";

/** Deterministic PRNG so confidence intervals are reproducible run to run. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mean(xs: readonly number[]): number {
  return xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return Number.NaN;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const a = sorted[lo] as number;
  const b = sorted[hi] as number;
  return a + (b - a) * (idx - lo);
}

/**
 * Macro average over groups (tasks) with a stratified bootstrap: each resample redraws items
 * within every group, so each task keeps its weight in the overall score.
 */
export function stratifiedBootstrapMetric(
  groups: readonly (readonly number[])[],
  resamples = 2000,
  seed = 42,
): Metric {
  const nonEmpty = groups.filter((g) => g.length > 0);
  const n = nonEmpty.reduce((s, g) => s + g.length, 0);
  if (nonEmpty.length === 0) return { score: 0, ciLow: 0, ciHigh: 0, n: 0 };
  const rand = mulberry32(seed);
  const means = new Array<number>(resamples);
  for (let r = 0; r < resamples; r++) {
    let total = 0;
    for (const g of nonEmpty) {
      let sum = 0;
      for (let i = 0; i < g.length; i++) sum += g[Math.floor(rand() * g.length)] as number;
      total += sum / g.length;
    }
    means[r] = total / nonEmpty.length;
  }
  means.sort((a, b) => a - b);
  return {
    score: mean(nonEmpty.map(mean)),
    ciLow: percentile(means, 0.025),
    ciHigh: percentile(means, 0.975),
    n,
  };
}

/**
 * Mean with a 95% percentile-bootstrap interval over per-item scores.
 * Pass one value per item (average epochs first) so repeats do not shrink the interval.
 */
export function bootstrapMetric(values: readonly number[], resamples = 2000, seed = 42): Metric {
  const n = values.length;
  if (n === 0) return { score: 0, ciLow: 0, ciHigh: 0, n: 0 };
  const rand = mulberry32(seed);
  const means = new Array<number>(resamples);
  for (let r = 0; r < resamples; r++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += values[Math.floor(rand() * n)] as number;
    means[r] = sum / n;
  }
  means.sort((a, b) => a - b);
  return {
    score: mean(values),
    ciLow: percentile(means, 0.025),
    ciHigh: percentile(means, 0.975),
    n,
  };
}
