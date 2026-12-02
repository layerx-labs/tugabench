import type { Metric } from "@tugabench/core";

/** Serializable per-task cell passed to client components (no item records). */
export type TaskCell = {
  metric: Metric;
  byCategory: Record<string, Metric>;
  extra: Record<string, number>;
  costUsd: number | null;
  latencyP50Ms: number | null;
  latencyP95Ms: number | null;
  errors: number;
};

/** PT-BR markers found in a model's answers (all tasks, all epochs). */
export type PtBrDrift = {
  markers: number;
  words: number;
  /** Markers per 10,000 words of answer text. */
  per10k: number;
  answers: number;
  answersWithMarkers: number;
  top: { match: string; hint: string; kind: string; count: number }[];
};

export type ModelRow = {
  id: string;
  slug: string;
  displayName: string;
  provider: string;
  openWeights: boolean;
  /** 1-based categorical colour slot, stable per model across the whole site. */
  colorSlot: number;
  overall: Metric;
  tasks: Record<string, TaskCell>;
  /** Model cost for one full run (all tasks, all epochs). Excludes the judge. */
  costUsd: number | null;
  judgeCostUsd: number | null;
  latencyP50Ms: number | null;
  runId: string;
  finishedAt: string;
  includesDrafts: boolean;
  epochs: number;
  temperature: number;
  judge: { model: string; promptVersion: string } | null;
  datasetHash: string;
  ptbr: PtBrDrift | null;
};

export type VersionData = {
  version: string;
  /** Sorted by overall score, best first. */
  rows: ModelRow[];
  /** Task ids present in this version, in canonical order. */
  tasks: string[];
};
