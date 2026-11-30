import type { ExamRef } from "@tugabench/core";

export type ExamItemScore = { exam: ExamRef; score: number };

export type ExamGrade = {
  /** `<code>-<year>-<phase>`, e.g. "639-2025-F1". */
  key: string;
  /** Points earned under the official rule (compulsory items + best M optional items). */
  earned: number;
  /** Points that can be earned with the items we include (excluded items are not counted). */
  coverable: number;
  /** earned / coverable × 200: the grade projected onto the official 0–200 scale. */
  grade200: number;
};

export const examKey = (e: Pick<ExamRef, "code" | "year" | "phase">) =>
  `${e.code}-${e.year}-${e.phase}`;

/**
 * Exam grades per paper, as IAVE computes them: every compulsory item counts with its official
 * points, and of the optional pool only the best M answers count (M from exams.json). Items
 * excluded from the dataset (figures, images) are left out of both earned and coverable points,
 * so `grade200` is the grade on the part of the paper we can ask.
 */
export function examGrades(
  items: ExamItemScore[],
  bestOptional: Record<string, number>,
): ExamGrade[] {
  const byExam = new Map<string, ExamItemScore[]>();
  for (const it of items) {
    const k = examKey(it.exam);
    byExam.set(k, [...(byExam.get(k) ?? []), it]);
  }
  const out: ExamGrade[] = [];
  for (const [key, its] of [...byExam].sort(([a], [b]) => a.localeCompare(b))) {
    const m = bestOptional[key];
    if (m === undefined) throw new Error(`exams.json has no optional-pool rule for ${key}`);
    const compulsory = its.filter((i) => !i.exam.optional);
    const optional = its.filter((i) => i.exam.optional);
    const best = (xs: number[]) => [...xs].sort((a, b) => b - a).slice(0, m);
    const earned =
      compulsory.reduce((s, i) => s + i.score * i.exam.points, 0) +
      best(optional.map((i) => i.score * i.exam.points)).reduce((s, x) => s + x, 0);
    const coverable =
      compulsory.reduce((s, i) => s + i.exam.points, 0) +
      best(optional.map((i) => i.exam.points)).reduce((s, x) => s + x, 0);
    out.push({
      key,
      earned,
      coverable,
      grade200: coverable > 0 ? (earned / coverable) * 200 : 0,
    });
  }
  return out;
}
