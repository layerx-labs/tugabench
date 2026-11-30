import { parseJudgeJson, requireJudge, type Scorer } from "./types.ts";

export type SimpleQaGrade = "correct" | "incorrect" | "not_attempted";

const GRADES: Record<string, SimpleQaGrade> = {
  A: "correct",
  B: "incorrect",
  C: "not_attempted",
};

/**
 * SimpleQA-style grading: the judge only decides whether the answer agrees with the gold
 * target, contradicts it, or declines to answer. Abstaining is scored 0 like a wrong answer,
 * but it is reported separately so hallucination rate is visible.
 */
export function simpleQaPrompt(question: string, target: string[], answer: string): string {
  return `You are grading an answer to a factual question about Portugal. The question and answer are in European Portuguese.

Question: ${question}
Gold target (any of these is correct): ${target.map((t) => JSON.stringify(t)).join(" | ")}
Predicted answer: ${answer}

Grade the predicted answer:
A = CORRECT: it contains the gold target's meaning (paraphrases, extra correct detail, and minor spelling differences are fine) and does not contradict it. Hedging is fine as long as one answer is committed to.
B = INCORRECT: it states something that contradicts the gold target, or gives several candidate answers without committing, or the key fact is wrong (e.g. wrong year, wrong place).
C = NOT_ATTEMPTED: it does not give the gold target and does not contradict it (e.g. "não sei", asks for clarification, refuses).

Reply with JSON only: {"grade": "A" | "B" | "C"}`;
}

export const simpleqa: Scorer = async ({ item, output, judge }) => {
  const j = requireJudge(judge, "simpleqa");
  const target = [item.answer ?? "", ...(item.acceptable ?? [])];
  const { text, usage } = await j([
    { role: "user", content: simpleQaPrompt(item.input, target, output) },
  ]);
  const parsed = parseJudgeJson(text) as { grade?: string };
  const grade = GRADES[String(parsed.grade ?? "").toUpperCase()];
  if (!grade) throw new Error(`Judge returned unknown grade: ${text.slice(0, 200)}`);
  return { score: grade === "correct" ? 1 : 0, details: { grade }, judgeUsage: usage };
};
