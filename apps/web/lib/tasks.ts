import type { ScorerId } from "@tugabench/core";

export type TaskInfo = {
  id: string;
  name: string;
  short: string;
  description: string;
  scorers: ScorerId[];
  scoring: string;
};

/** Canonical order and copy for the v1 tasks. Unknown tasks in results still render with defaults. */
export const TASKS: TaskInfo[] = [
  {
    id: "pt-knowledge",
    name: "Portugal knowledge",
    short: "Knowledge",
    description:
      "Short-answer questions on Portuguese history, geography, culture, institutions and sport.",
    scorers: ["simpleqa"],
    scoring:
      "A judge model grades each answer as correct, incorrect or not attempted against the reference answer (SimpleQA style). The score is accuracy; we also report how often the model attempted an answer and its accuracy when it did, so abstaining is visibly better than hallucinating.",
  },
  {
    id: "pt-language",
    name: "European Portuguese",
    short: "Language",
    description:
      "Writes natural PT-PT, keeps it when asked, and understands Portuguese expressions.",
    scorers: ["ptpt-writing", "mcq"],
    scoring:
      "Writing prompts are scored by code that detects PT-BR markers (lexicon, gerund for continuous aspect, proclisis, “você”) combined with a rubric judge for naturalness. Comprehension items are multiple choice, scored by code.",
  },
  {
    id: "pt-civic",
    name: "Civic & practical life",
    short: "Civic",
    description:
      "Practical questions about IRS, IVA, NIF, Segurança Social, renting, labour law and public services.",
    scorers: ["rubric"],
    scoring:
      "A judge model checks each answer against weighted rubric criteria written by the dataset authors (HealthBench style). Negative criteria penalise harmful or invented claims, such as non-existent deadlines or fines. The score is the points earned over the maximum positive points, clamped to 0–1.",
  },
  {
    id: "pt-exams",
    name: "National exams",
    short: "Exams",
    description:
      "Questions from the Exames Nacionais (Português, História, Matemática, …), multiple choice or numeric.",
    scorers: ["mcq", "exact"],
    scoring:
      "Fully code-scored: the answer letter (or numeric value) is extracted from the model output and compared with the key. No judge involved.",
  },
];

export function taskInfo(id: string): TaskInfo {
  return (
    TASKS.find((t) => t.id === id) ?? {
      id,
      name: id,
      short: id,
      description: "",
      scorers: [],
      scoring: "",
    }
  );
}

export function taskOrder(a: string, b: string): number {
  const ia = TASKS.findIndex((t) => t.id === a);
  const ib = TASKS.findIndex((t) => t.id === b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
}

const CATEGORY_LABELS: Record<string, string> = {
  historia: "História",
  geografia: "Geografia",
  cultura: "Cultura",
  instituicoes: "Instituições",
  desporto: "Desporto",
  escrita: "Escrita",
  compreensao: "Compreensão",
  impostos: "Impostos",
  "seguranca-social": "Segurança Social",
  habitacao: "Habitação",
  trabalho: "Trabalho",
  "servicos-publicos": "Serviços públicos",
  portugues: "Português",
  matematica: "Matemática",
};

export function categoryLabel(id: string): string {
  return CATEGORY_LABELS[id] ?? id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ");
}

export const SCORERS: Record<ScorerId, { name: string; summary: string }> = {
  mcq: {
    name: "Multiple choice",
    summary:
      "Code extracts the chosen letter from the answer and compares it with the key. Score 1 or 0.",
  },
  exact: {
    name: "Exact match",
    summary:
      "Code normalises the answer (case, accents, whitespace, number formats) and compares it with the reference and any accepted alternatives. Score 1 or 0.",
  },
  simpleqa: {
    name: "SimpleQA judge",
    summary:
      "A judge model labels the answer correct, incorrect or not attempted given the reference. Only correct scores 1; not attempted is tracked separately so honest abstention is visible.",
  },
  rubric: {
    name: "Rubric judge",
    summary:
      "A judge model marks each weighted criterion as met or not. Points earned over maximum positive points, clamped to 0–1. Negative criteria penalise invented or harmful claims.",
  },
  "ptpt-writing": {
    name: "PT-PT writing",
    summary:
      "Code detects PT-BR markers (lexicon, gerund continuous, proclisis, “você”) for a lexicon score, and a rubric judge rates naturalness and task fulfilment. The item score averages both.",
  },
};
