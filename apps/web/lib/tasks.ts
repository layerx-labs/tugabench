import type { ScorerId } from "@tugabench/core";
import { getMessages, type Locale } from "./i18n";

export type TaskInfo = {
  id: string;
  name: string;
  short: string;
  description: string;
  scorers: ScorerId[];
  scoring: string;
};

type TaskCopy = Omit<TaskInfo, "id" | "scorers">;

/** Canonical order and scorers of the v1 tasks. Copy lives in the dictionaries (`tasks`). */
export const TASKS: { id: string; scorers: ScorerId[] }[] = [
  { id: "pt-knowledge", scorers: ["simpleqa"] },
  { id: "pt-language", scorers: ["ptpt-writing", "mcq"] },
  { id: "pt-civic", scorers: ["rubric"] },
  { id: "pt-exams", scorers: ["mcq", "exact", "rubric"] },
  { id: "pt-current", scorers: ["simpleqa"] },
];

/** Localised task info. Unknown tasks in results still render with defaults. */
export function taskInfo(id: string, locale: Locale): TaskInfo {
  const copy = (getMessages(locale).tasks as Record<string, TaskCopy | undefined>)[id];
  const scorers = TASKS.find((t) => t.id === id)?.scorers ?? [];
  return copy
    ? { id, scorers, ...copy }
    : { id, scorers, name: id, short: id, description: "", scoring: "" };
}

export function taskOrder(a: string, b: string): number {
  const ia = TASKS.findIndex((t) => t.id === a);
  const ib = TASKS.findIndex((t) => t.id === b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
}

/** Display label for a dataset category id (the id itself is Portuguese and never translated). */
export function categoryLabel(id: string, locale: Locale): string {
  const label = (getMessages(locale).categories as Record<string, string | undefined>)[id];
  return label ?? id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, " ");
}

export function scorerInfo(id: ScorerId, locale: Locale): { name: string; summary: string } {
  return getMessages(locale).scorers[id];
}

export const SCORER_IDS = Object.keys(getMessages("en").scorers) as ScorerId[];
