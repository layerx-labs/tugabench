import {
  bootstrapMetric,
  type ExamRef,
  type ItemResult,
  type Metric,
  mean,
  percentile,
  stratifiedBootstrapMetric,
  type TaskSummary,
  type Usage,
} from "@tugabench/core";
import { examGrades } from "./exam-grade.ts";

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

/** Exam metadata for `pt-exams`: each item's place in its paper, and the best-M rule per paper. */
export type ExamContext = { refs: Map<string, ExamRef>; bestOptional: Record<string, number> };

/**
 * `exam:<code>-<year>-<phase>` = projected grade on 0–200, `examCoverage:<…>` = points we can ask
 * of the 200, and `examGradeMean` = mean projected grade over papers.
 */
function examExtra(scores: Map<string, { score: number }>, ctx: ExamContext) {
  const graded = [...scores]
    .map(([itemId, s]) => ({ exam: ctx.refs.get(itemId), score: s.score }))
    .filter((x): x is { exam: ExamRef; score: number } => x.exam !== undefined);
  const grades = examGrades(graded, ctx.bestOptional);
  const extra: Record<string, number> = {};
  for (const g of grades) {
    extra[`exam:${g.key}`] = g.grade200;
    extra[`examCoverage:${g.key}`] = g.coverable;
  }
  if (grades.length) extra.examGradeMean = mean(grades.map((g) => g.grade200));
  return extra;
}

export function summariseTask(task: string, items: ItemResult[], exam?: ExamContext): TaskSummary {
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
    extra: { ...simpleQaExtra(items), ...(exam ? examExtra(scores, exam) : {}) },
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
