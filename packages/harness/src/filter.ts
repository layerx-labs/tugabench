import type { RunResult } from "@tugabench/core";

/**
 * Adversarial filtering, as in SimpleQA: candidate questions are run against strong models and
 * only the ones that at least one of them gets wrong are kept, so the benchmark is not saturated.
 *
 * - `keep`:  at least one model is wrong and at least one is right. The reference is backed by a
 *            model, the question still separates models.
 * - `check`: no model is right. Either a genuinely hard question or a wrong reference, so a
 *            person must confirm the reference before it is kept.
 * - `easy`:  every model is right on every epoch. Dropped.
 */
export type Verdict = "keep" | "check" | "easy";

export type FilterRow = {
  itemId: string;
  verdict: Verdict;
  /** Mean score per model id over epochs; null when every call failed. */
  scores: Record<string, number | null>;
  /** One answer per model (first epoch), so a reviewer can see what the models said. */
  answers: Record<string, string | null>;
};

export function classify(scores: (number | null)[]): Verdict {
  const valid = scores.filter((s): s is number => s !== null);
  if (valid.length === 0) return "check";
  if (valid.every((s) => s === 1)) return "easy";
  if (valid.some((s) => s > 0)) return "keep";
  return "check";
}

export function filterRows(runs: RunResult[]): FilterRow[] {
  const byItem = new Map<string, FilterRow>();
  for (const run of runs) {
    const sums = new Map<string, { total: number; n: number }>();
    for (const it of run.items) {
      let row = byItem.get(it.itemId);
      if (!row) {
        row = { itemId: it.itemId, verdict: "check", scores: {}, answers: {} };
        byItem.set(it.itemId, row);
      }
      if (it.epoch === 0) row.answers[run.model.id] = it.output;
      if (it.score === null) continue;
      const s = sums.get(it.itemId) ?? { total: 0, n: 0 };
      s.total += it.score;
      s.n++;
      sums.set(it.itemId, s);
    }
    for (const row of byItem.values()) {
      const s = sums.get(row.itemId);
      row.scores[run.model.id] = s ? s.total / s.n : null;
    }
  }
  for (const row of byItem.values()) row.verdict = classify(Object.values(row.scores));
  return [...byItem.values()];
}
