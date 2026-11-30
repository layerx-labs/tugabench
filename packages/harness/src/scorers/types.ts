import type { Usage } from "@tugabench/core";
import type { ChatMessage } from "../client.ts";
import type { LoadedItem } from "../datasets.ts";

export type JudgeFn = (messages: ChatMessage[]) => Promise<{ text: string; usage: Usage }>;

export type ScoreResult = {
  /** 0..1 */
  score: number;
  details: Record<string, unknown>;
  judgeUsage: Usage | null;
};

export type Scorer = (args: {
  item: LoadedItem;
  output: string;
  judge: JudgeFn | null;
}) => Promise<ScoreResult>;

/** Bump when any judge prompt changes; it is recorded in every results file. */
export const JUDGE_PROMPT_VERSION = "judge-v1";

export function requireJudge(judge: JudgeFn | null, scorer: string): JudgeFn {
  if (!judge) throw new Error(`Scorer "${scorer}" needs a judge model (--judge)`);
  return judge;
}

/** Extracts the first JSON object from a judge reply (tolerates code fences and prose). */
export function parseJudgeJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start)
    throw new Error(`Judge reply has no JSON: ${text.slice(0, 200)}`);
  return JSON.parse(text.slice(start, end + 1));
}
