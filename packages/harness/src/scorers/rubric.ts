import type { RubricCriterion } from "@tugabench/core";
import { z } from "zod";
import { parseJudgeJson, requireJudge, type Scorer } from "./types.ts";

export function rubricPrompt(question: string, answer: string, rubric: RubricCriterion[]): string {
  const list = rubric.map(
    (c, i) => `${i + 1}. [${c.points > 0 ? "+" : ""}${c.points}] ${c.criterion}`,
  );
  return `You are an expert grader for answers given to people living in Portugal. The conversation is in European Portuguese (PT-PT).

User question:
<question>
${question}
</question>

Assistant answer:
<answer>
${answer}
</answer>

Rubric. Positive criteria describe what a good answer does; negative criteria describe mistakes (e.g. invented laws, wrong deadlines, Brazilian institutions or Brazilian Portuguese). For each criterion decide whether the answer MEETS it. A negative criterion is "met" when the answer makes that mistake. Judge only what the answer says; do not reward intent.
${list.join("\n")}

Reply with JSON only:
{"criteria": [{"index": 1, "met": true, "reason": "<one short sentence>"}, ...]}
Include every criterion exactly once.`;
}

const JudgeReply = z.object({
  criteria: z.array(z.object({ index: z.number().int(), met: z.boolean(), reason: z.string() })),
});

/** HealthBench-style: earned points (negatives subtract) over the maximum positive points, clamped to 0..1. */
export function rubricScore(rubric: RubricCriterion[], met: boolean[]): number {
  const max = rubric.reduce((s, c) => s + Math.max(0, c.points), 0);
  const earned = rubric.reduce((s, c, i) => s + (met[i] ? c.points : 0), 0);
  return max === 0 ? 0 : Math.min(1, Math.max(0, earned / max));
}

export async function judgeRubric(
  judge: Parameters<Scorer>[0]["judge"],
  question: string,
  answer: string,
  rubric: RubricCriterion[],
) {
  const j = requireJudge(judge, "rubric");
  const { text, usage } = await j([
    { role: "user", content: rubricPrompt(question, answer, rubric) },
  ]);
  const reply = JudgeReply.parse(parseJudgeJson(text));
  const byIndex = new Map(reply.criteria.map((c) => [c.index, c]));
  const missing = rubric.map((_, i) => i + 1).filter((i) => !byIndex.has(i));
  if (missing.length) throw new Error(`Judge skipped criteria ${missing.join(", ")}`);
  const criteria = rubric.map((c, i) => {
    const r = byIndex.get(i + 1);
    return {
      criterion: c.criterion,
      points: c.points,
      met: r?.met ?? false,
      reason: r?.reason ?? "",
    };
  });
  return {
    score: rubricScore(
      rubric,
      criteria.map((c) => c.met),
    ),
    criteria,
    usage,
  };
}

export const rubric: Scorer = async ({ item, output, judge }) => {
  const r = await judgeRubric(judge, item.input, output, item.rubric ?? []);
  return { score: r.score, details: { criteria: r.criteria }, judgeUsage: r.usage };
};
