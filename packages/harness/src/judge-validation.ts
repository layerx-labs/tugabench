import { mulberry32, type RunResult } from "@tugabench/core";
import type { LoadedTask } from "./datasets.ts";

/**
 * Judge validation: export a blind sample of judged decisions for human grading, then measure
 * how often humans and the judge agree (raw agreement + Cohen's kappa).
 *
 * One row per decision: a SimpleQA grade, or one rubric criterion (met / not met).
 * The judge's verdicts go to a separate key file so graders do not see them.
 */

export type SampleRow = {
  rowId: string;
  kind: "simpleqa" | "criterion";
  task: string;
  itemId: string;
  model: string;
  epoch: number;
  question: string;
  reference: string;
  answer: string;
  /** For criterion rows: the criterion text with its points. */
  criterion: string;
  /** Allowed values the human writes in the `human` column. */
  allowed: string;
};

/** `ref` = model|task|item|epoch[|criterion]; kept out of the CSV so grading stays blind. */
export type KeyRow = { rowId: string; ref: string; model: string; judge: string };

export const SIMPLEQA_LABELS = ["correct", "incorrect", "not_attempted"];
export const CRITERION_LABELS = ["met", "not_met"];

export function buildSample(
  runs: RunResult[],
  tasks: LoadedTask[],
  n: number,
  seed = 1,
): { rows: SampleRow[]; key: KeyRow[] } {
  const itemsById = new Map(tasks.flatMap((t) => t.items.map((i) => [`${t.def.id}/${i.id}`, i])));
  const candidates: { row: SampleRow; judge: string }[] = [];
  for (const run of runs) {
    for (const r of run.items) {
      if (r.split !== "dev" || r.output === null || r.error) continue;
      const item = itemsById.get(`${r.task}/${r.itemId}`);
      if (!item) continue;
      const base = {
        task: r.task,
        itemId: r.itemId,
        model: run.model.id,
        epoch: r.epoch,
        question: item.input,
        answer: r.output,
      };
      const id = `${run.model.id}|${r.task}|${r.itemId}|${r.epoch}`;
      if (typeof r.details.grade === "string") {
        candidates.push({
          row: {
            ...base,
            rowId: id,
            kind: "simpleqa",
            reference: [item.answer, ...(item.acceptable ?? [])].join(" | "),
            criterion: "",
            allowed: SIMPLEQA_LABELS.join("/"),
          },
          judge: r.details.grade,
        });
      }
      const criteria = r.details.criteria as
        | { criterion: string; points: number; met: boolean }[]
        | undefined;
      criteria?.forEach((c, i) => {
        candidates.push({
          row: {
            ...base,
            rowId: `${id}|c${i + 1}`,
            kind: "criterion",
            reference: "",
            criterion: `[${c.points > 0 ? "+" : ""}${c.points}] ${c.criterion}`,
            allowed: CRITERION_LABELS.join("/"),
          },
          judge: c.met ? "met" : "not_met",
        });
      });
    }
  }
  // Seeded shuffle, then take n.
  const rand = mulberry32(seed);
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j] as never, candidates[i] as never];
  }
  const picked = candidates.slice(0, n);
  const pad = String(picked.length).length;
  const rows = picked.map((c, i) => ({ ...c.row, rowId: `r${String(i + 1).padStart(pad, "0")}` }));
  return {
    rows,
    key: picked.map((c, i) => ({
      rowId: rows[i]?.rowId ?? "",
      ref: c.row.rowId,
      model: c.row.model,
      judge: c.judge,
    })),
  };
}

/** Cohen's kappa for two raters over the same items. */
export function cohensKappa(pairs: [string, string][]): number {
  const n = pairs.length;
  if (n === 0) return Number.NaN;
  const labels = [...new Set(pairs.flat())];
  const po = pairs.filter(([a, b]) => a === b).length / n;
  let pe = 0;
  for (const l of labels) {
    const pa = pairs.filter(([a]) => a === l).length / n;
    const pb = pairs.filter(([, b]) => b === l).length / n;
    pe += pa * pb;
  }
  return pe === 1 ? 1 : (po - pe) / (1 - pe);
}

export type AgreementReport = {
  kind: string;
  n: number;
  agreement: number;
  kappa: number;
  disagreements: { rowId: string; human: string; judge: string }[];
};

export function agreement(
  graded: { rowId: string; kind: string; human: string }[],
  key: KeyRow[],
): AgreementReport[] {
  const judgeBy = new Map(key.map((k) => [k.rowId, k.judge]));
  const byKind = new Map<string, { rowId: string; human: string; judge: string }[]>();
  for (const g of graded) {
    const human = g.human
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");
    const judge = judgeBy.get(g.rowId);
    if (!human || !judge) continue;
    byKind.set(g.kind, [...(byKind.get(g.kind) ?? []), { rowId: g.rowId, human, judge }]);
  }
  return [...byKind].map(([kind, rows]) => ({
    kind,
    n: rows.length,
    agreement: rows.filter((r) => r.human === r.judge).length / rows.length,
    kappa: cohensKappa(rows.map((r) => [r.human, r.judge])),
    disagreements: rows.filter((r) => r.human !== r.judge),
  }));
}

// --- minimal RFC 4180 CSV -------------------------------------------------------------

export function toCsv(header: string[], rows: Record<string, unknown>[]): string {
  const esc = (v: unknown) => {
    const s = v === undefined || v === null ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `${[header, ...rows.map((r) => header.map((h) => r[h]))].map((r) => r.map(esc).join(",")).join("\n")}\n`;
}

export function parseCsv(text: string): Record<string, string>[] {
  const records: string[][] = [];
  let field = "";
  let record: string[] = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      record.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else field += c;
  }
  if (field || record.length) {
    record.push(field);
    records.push(record);
  }
  const [header, ...body] = records.filter((r) => r.some((f) => f !== ""));
  if (!header) return [];
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}
