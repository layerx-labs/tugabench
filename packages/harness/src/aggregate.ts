import {
  bootstrapMetric,
  type ItemResult,
  type Metric,
  mean,
  percentile,
  stratifiedBootstrapMetric,
  type TaskSummary,
  type Usage,
} from "@tugabench/core";

export function addUsage(a: Usage, b: Usage | null): Usage {
  if (!b) return a;
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    costUsd: a.costUsd === null || b.costUsd === null ? null : a.costUsd + b.costUsd,
  };
}

export const ZERO_USAGE: Usage = { inputTokens: 0, outputTokens: 0, costUsd: 0 };

/** One score per item: mean over epochs. Failed calls count as 0 so errors are never rewarded. */
export function perItemScores(
  items: ItemResult[],
): Map<string, { category: string; score: number }> {
  const byItem = new Map<string, { category: string; scores: number[] }>();
  for (const r of items) {
    const e = byItem.get(r.itemId) ?? { category: r.category, scores: [] };
    e.scores.push(r.score ?? 0);
    byItem.set(r.itemId, e);
  }
  return new Map(
    [...byItem].map(([id, e]) => [id, { category: e.category, score: mean(e.scores) }]),
  );
}

function simpleQaExtra(items: ItemResult[]): Record<string, number> {
  const graded = items.filter((r) => typeof r.details.grade === "string");
  if (graded.length === 0) return {};
  const count = (g: string) => graded.filter((r) => r.details.grade === g).length;
  const correct = count("correct");
  const notAttempted = count("not_attempted");
  const attempted = graded.length - notAttempted;
  const accuracy = correct / graded.length;
  const accuracyGivenAttempted = attempted === 0 ? 0 : correct / attempted;
  const f1 =
    accuracy + accuracyGivenAttempted === 0
      ? 0
      : (2 * accuracy * accuracyGivenAttempted) / (accuracy + accuracyGivenAttempted);
  return {
    attempted: attempted / graded.length,
    notAttempted: notAttempted / graded.length,
    accuracyGivenAttempted,
    f1,
  };
}

export function summariseTask(task: string, items: ItemResult[]): TaskSummary {
  const scores = perItemScores(items);
  const byCat = new Map<string, number[]>();
  for (const { category, score } of scores.values()) {
    byCat.set(category, [...(byCat.get(category) ?? []), score]);
  }
  const latencies = items
    .map((r) => r.latencyMs)
    .filter((x): x is number => x !== null)
    .sort((a, b) => a - b);
  // Model cost only: what it costs to run this model. Judge cost stays on each item.
  let usage = ZERO_USAGE;
  for (const r of items) usage = addUsage(usage, r.usage);
  return {
    task,
    metric: bootstrapMetric([...scores.values()].map((s) => s.score)),
    byCategory: Object.fromEntries(
      [...byCat].sort(([a], [b]) => a.localeCompare(b)).map(([c, v]) => [c, bootstrapMetric(v)]),
    ),
    extra: simpleQaExtra(items),
    usage,
    latencyP50Ms: latencies.length ? percentile(latencies, 0.5) : null,
    latencyP95Ms: latencies.length ? percentile(latencies, 0.95) : null,
    errors: items.filter((r) => r.error !== null).length,
  };
}

/** Overall = macro average of task scores, so a task with many items does not dominate. */
export function overallMetric(itemsByTask: Map<string, ItemResult[]>): Metric {
  return stratifiedBootstrapMetric(
    [...itemsByTask.values()].map((items) =>
      [...perItemScores(items).values()].map((s) => s.score),
    ),
  );
}
