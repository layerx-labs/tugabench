import type { ScorerId } from "@tugabench/core";
import { exact, mcq } from "./match.ts";
import { ptptWriting } from "./ptpt.ts";
import { rubric } from "./rubric.ts";
import { simpleqa } from "./simpleqa.ts";
import type { Scorer } from "./types.ts";

export const SCORERS: Record<ScorerId, Scorer> = {
  mcq,
  exact,
  simpleqa,
  rubric,
  "ptpt-writing": ptptWriting,
};

export const NEEDS_JUDGE: ReadonlySet<ScorerId> = new Set(["simpleqa", "rubric", "ptpt-writing"]);

export { JUDGE_PROMPT_VERSION } from "./types.ts";
