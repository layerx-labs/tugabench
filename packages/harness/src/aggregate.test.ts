import type { ItemResult } from "@tugabench/core";
import { bootstrapMetric, stratifiedBootstrapMetric } from "@tugabench/core";
import { describe, expect, it } from "vitest";
import { overallMetric, perItemScores, summariseTask } from "./aggregate.ts";

const r = (itemId: string, score: number | null, extra: Partial<ItemResult> = {}): ItemResult => ({
  task: "t",
  itemId,
  category: "c",
  split: "dev",
  epoch: 0,
  output: "x",
  score,
  details: {},
  usage: { inputTokens: 10, outputTokens: 5, costUsd: 0.01 },
  judgeUsage: { inputTokens: 100, outputTokens: 10, costUsd: 1 },
  latencyMs: 100,
  error: score === null ? "model: boom" : null,
  ...extra,
});

describe("aggregation", () => {
  it("averages epochs per item and counts failures as 0", () => {
    const s = perItemScores([r("a", 1), r("a", 0, { epoch: 1 }), r("b", null)]);
    expect(s.get("a")?.score).toBe(0.5);
    expect(s.get("b")?.score).toBe(0);
  });

  it("summarises a task with model-only cost, errors and SimpleQA extras", () => {
    const t = summariseTask("t", [
      r("a", 1, { details: { grade: "correct" } }),
      r("b", 0, { details: { grade: "not_attempted" } }),
      r("c", 0, { details: { grade: "incorrect" } }),
      r("d", 1, { details: { grade: "correct" } }),
    ]);
    expect(t.metric.score).toBe(0.5);
    expect(t.metric.n).toBe(4);
    expect(t.usage.costUsd).toBeCloseTo(0.04);
    expect(t.extra.attempted).toBe(0.75);
    expect(t.extra.accuracyGivenAttempted).toBeCloseTo(2 / 3);
    expect(t.errors).toBe(0);
  });

  it("overall is the macro average of tasks", () => {
    const m = overallMetric(
      new Map([
        ["big", Array.from({ length: 100 }, (_, i) => r(`b${i}`, 1, { task: "big" }))],
        ["small", [r("s1", 0, { task: "small" })]],
      ]),
    );
    expect(m.score).toBe(0.5);
  });
});

describe("bootstrap", () => {
  it("is deterministic and brackets the mean", () => {
    const xs = Array.from({ length: 50 }, (_, i) => (i % 3 === 0 ? 1 : 0));
    const a = bootstrapMetric(xs);
    expect(bootstrapMetric(xs)).toEqual(a);
    expect(a.ciLow).toBeLessThanOrEqual(a.score);
    expect(a.ciHigh).toBeGreaterThanOrEqual(a.score);
    expect(a.ciHigh - a.ciLow).toBeGreaterThan(0.1);
  });
  it("gives a zero-width interval for constant scores", () => {
    expect(stratifiedBootstrapMetric([[1, 1], [0]])).toMatchObject({
      score: 0.5,
      ciLow: 0.5,
      ciHigh: 0.5,
    });
  });
});

describe("adversarial filter", async () => {
  const { classify } = await import("./filter.ts");
  it("drops items every model gets right, keeps disagreements, flags all-wrong", () => {
    expect(classify([1, 1])).toBe("easy");
    expect(classify([1, 0])).toBe("keep");
    expect(classify([1, 0.5])).toBe("keep");
    expect(classify([0, 0])).toBe("check");
    expect(classify([null, null])).toBe("check");
    expect(classify([1, null])).toBe("easy");
  });
});

describe("exam grade", async () => {
  const { examGrades } = await import("./exam-grade.ts");
  const ref = (item: string, points: number, optional = false) => ({
    code: "714",
    subject: "Filosofia",
    year: 2026,
    phase: "F1" as const,
    item,
    points,
    optional,
  });
  it("counts compulsory items and only the best M optional items, scaled to coverage", () => {
    const [g] = examGrades(
      [
        { exam: ref("1", 100), score: 1 },
        { exam: ref("2", 20, true), score: 1 },
        { exam: ref("3", 20, true), score: 0.5 },
        { exam: ref("4", 20, true), score: 0 },
      ],
      { "714-2026-F1": 2 },
    );
    expect(g?.key).toBe("714-2026-F1");
    expect(g?.earned).toBe(130);
    expect(g?.coverable).toBe(140);
    expect(g?.grade200).toBeCloseTo((130 / 140) * 200);
  });
  it("fails loudly when a paper has no optional-pool rule", () => {
    expect(() => examGrades([{ exam: ref("1", 10), score: 1 }], {})).toThrow(/714-2026-F1/);
  });
});
