import { LETTERS } from "../prompt.ts";
import type { Scorer } from "./types.ts";

/** Lowercase, strip accents, punctuation, leading articles and extra spaces. */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/[^\p{L}\p{N}.\s-]/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/^\s*(o|a|os|as|um|uma)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Text after the last "Resposta:" line, or the whole output when absent. */
export function finalAnswer(output: string): string {
  const matches = [...output.matchAll(/resposta\s*(?:final)?\s*[:：]\s*(.+)/gi)];
  const last = matches.at(-1)?.[1];
  return (last ?? output).replace(/[*_`]/g, "").trim();
}

export function extractLetter(output: string, nChoices: number): string | null {
  const valid = LETTERS.slice(0, nChoices);
  const ans = finalAnswer(output);
  const m = ans.match(new RegExp(`^\\(?([${valid}])\\)?(?:[).:\\s]|$)`, "i"));
  if (m?.[1]) return m[1].toUpperCase();
  const bare = output.trim().replace(/[*_`().]/g, "");
  if (bare.length === 1 && valid.includes(bare.toUpperCase())) return bare.toUpperCase();
  return null;
}

export const mcq: Scorer = async ({ item, output }) => {
  const extracted = extractLetter(output, item.choices?.length ?? 0);
  return {
    score: extracted === item.answer ? 1 : 0,
    details: { extracted, expected: item.answer },
    judgeUsage: null,
  };
};

export const exact: Scorer = async ({ item, output }) => {
  const got = normalize(finalAnswer(output));
  const accepted = [item.answer ?? "", ...(item.acceptable ?? [])].map(normalize);
  return {
    score: accepted.includes(got) ? 1 : 0,
    details: { extracted: got, expected: item.answer },
    judgeUsage: null,
  };
};
