/**
 * Build-time data loading. Runs only in server components / generateStaticParams.
 *
 * Source of truth: every `results/**\/*.json` at the repo root, parsed with `RunResult`.
 * When none are valid, falls back to the FAKE fixtures in `apps/web/fixtures/results`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import {
  countWords,
  DatasetItem,
  type ItemResult,
  makePtBrDetector,
  type PtBrDetector,
  PtBrMarkersFile,
  RunResult,
} from "@tugabench/core";
import { compareVersions, modelSlug } from "./format";
import { taskOrder } from "./tasks";
import type { ModelRow, PtBrDrift, TaskCell, VersionData } from "./types";

/** `next build` and `next dev` run with cwd = apps/web. */
const APP_DIR = process.cwd();
const REPO_ROOT = resolve(APP_DIR, "../..");
const RESULTS_DIR = join(REPO_ROOT, "results");
const DATASETS_DIR = join(REPO_ROOT, "datasets");
const FIXTURE_RESULTS_DIR = join(APP_DIR, "fixtures", "results");
const FIXTURE_DATASETS_DIR = join(APP_DIR, "fixtures", "datasets");

type Loaded = {
  /** Latest run per (model, benchmark version). */
  runs: RunResult[];
  usingFixtures: boolean;
  warnings: string[];
};

function listJson(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".json") && !f.split(/[\\/]/).some((p) => p.startsWith(".")))
    .map((f) => join(dir, f))
    .sort();
}

function parseDir(dir: string, warnings: string[]): RunResult[] {
  const runs: RunResult[] = [];
  for (const file of listJson(dir)) {
    const rel = relative(REPO_ROOT, file);
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      warnings.push(`${rel}: invalid JSON (${(e as Error).message})`);
      continue;
    }
    const parsed = RunResult.safeParse(raw);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      warnings.push(
        `${rel}: does not match RunResult (${first ? `${first.path.join(".")}: ${first.message}` : "unknown"}${parsed.error.issues.length > 1 ? `, +${parsed.error.issues.length - 1} more` : ""})`,
      );
      continue;
    }
    runs.push(parsed.data);
  }
  return runs;
}

/** Keeps only the most recent run (by finishedAt) for each model + benchmark version. */
function latestPerModelVersion(runs: RunResult[]): RunResult[] {
  const best = new Map<string, RunResult>();
  for (const r of runs) {
    const key = `${r.benchmark.version}\u0000${r.model.id}`;
    const cur = best.get(key);
    if (!cur || r.run.finishedAt > cur.run.finishedAt) best.set(key, r);
  }
  return [...best.values()];
}

let cache: Loaded | undefined;

export function loadRuns(): Loaded {
  // In `next dev`, re-read results/ on every request so new runs show up without a restart.
  if (cache && process.env.NODE_ENV === "production") return cache;
  const warnings: string[] = [];
  let runs = parseDir(RESULTS_DIR, warnings);
  let usingFixtures = false;
  if (runs.length === 0) {
    runs = parseDir(FIXTURE_RESULTS_DIR, warnings);
    usingFixtures = true;
  }
  for (const w of warnings) console.warn(`[tugabench/web] skipped ${w}`);
  if (usingFixtures) {
    console.warn(
      `[tugabench/web] no valid files in results/, using ${runs.length} FAKE fixture runs from apps/web/fixtures`,
    );
  }
  cache = { runs: latestPerModelVersion(runs), usingFixtures, warnings };
  return cache;
}

function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
}

function sumCost(items: ItemResult[], pick: (r: ItemResult) => number | null | undefined) {
  let total = 0;
  for (const r of items) {
    const c = pick(r);
    if (c === null) return null;
    total += c ?? 0;
  }
  return total;
}

let colorSlots: Map<string, number> | undefined;

/** Colour follows the model, never its rank: slots are assigned by name over all runs. */
function colorSlotFor(modelId: string): number {
  if (!colorSlots) {
    const all = new Map<string, string>();
    for (const r of loadRuns().runs) all.set(r.model.id, r.model.displayName);
    const ids = [...all.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => id);
    colorSlots = new Map(ids.map((id, i) => [id, i + 1]));
  }
  return colorSlots.get(modelId) ?? 1;
}

let ptbr: { detector: PtBrDetector; file: PtBrMarkersFile } | null | undefined;

/** The PT-BR marker list (datasets/pt-language/ptbr-markers.json), or null if missing. */
export function getPtBrMarkers(): { detector: PtBrDetector; file: PtBrMarkersFile } | null {
  if (ptbr !== undefined) return ptbr;
  const path = join(DATASETS_DIR, "pt-language", "ptbr-markers.json");
  if (existsSync(path)) {
    const file = PtBrMarkersFile.parse(JSON.parse(readFileSync(path, "utf8")));
    ptbr = { detector: makePtBrDetector(file), file };
  } else ptbr = null;
  return ptbr;
}

const driftCache = new Map<string, PtBrDrift | null>();

/**
 * PT-BR drift: Brazilian markers in a model's answers across every task, per 10,000 words.
 * Markers that also appear in the question (a model quoting it) are not counted.
 */
function driftOf(r: RunResult): PtBrDrift | null {
  const hit = driftCache.get(r.run.id);
  if (hit !== undefined) return hit;
  const m = getPtBrMarkers();
  if (!m) return null;
  let markers = 0;
  let words = 0;
  let answers = 0;
  let answersWithMarkers = 0;
  const top = new Map<string, { match: string; hint: string; kind: string; count: number }>();
  for (const it of r.items) {
    if (!it.output) continue;
    const q = getQuestions(it.task).get(it.itemId);
    const found = m.detector.detect(it.output, {
      ignoreIn: [q?.input ?? "", ...(q?.choices ?? [])].join("\n"),
    });
    answers++;
    words += countWords(it.output);
    if (found.length) answersWithMarkers++;
    markers += found.length;
    for (const f of found) {
      const key = `${f.kind}:${f.match.toLowerCase()}`;
      const cur = top.get(key) ?? {
        match: f.match.toLowerCase(),
        hint: f.hint ?? "",
        kind: f.kind,
        count: 0,
      };
      cur.count++;
      top.set(key, cur);
    }
  }
  const out: PtBrDrift = {
    markers,
    words,
    per10k: words ? (markers / words) * 10_000 : 0,
    answers,
    answersWithMarkers,
    top: [...top.values()].sort((a, b) => b.count - a.count).slice(0, 8),
  };
  driftCache.set(r.run.id, out);
  return out;
}

function toRow(r: RunResult): ModelRow {
  const tasks: Record<string, TaskCell> = {};
  for (const t of r.tasks) {
    tasks[t.task] = {
      metric: t.metric,
      byCategory: t.byCategory,
      extra: t.extra,
      costUsd: t.usage.costUsd,
      latencyP50Ms: t.latencyP50Ms,
      latencyP95Ms: t.latencyP95Ms,
      errors: t.errors,
    };
  }
  return {
    id: r.model.id,
    slug: modelSlug(r.model.id),
    displayName: r.model.displayName,
    provider: r.model.provider,
    openWeights: r.model.openWeights,
    colorSlot: colorSlotFor(r.model.id),
    overall: r.overall,
    tasks,
    costUsd: r.usage.costUsd,
    judgeCostUsd: r.judge ? sumCost(r.items, (i) => i.judgeUsage?.costUsd) : null,
    latencyP50Ms: median(r.items.map((i) => i.latencyMs).filter((x): x is number => x !== null)),
    runId: r.run.id,
    finishedAt: r.run.finishedAt,
    includesDrafts: r.run.includesDrafts,
    epochs: r.settings.epochs,
    temperature: r.settings.temperature,
    judge: r.judge,
    datasetHash: r.benchmark.datasetHash,
    ptbr: driftOf(r),
  };
}

/** All benchmark versions, newest first. Rows never mix versions. */
export function getVersions(): VersionData[] {
  const byVersion = new Map<string, RunResult[]>();
  for (const r of loadRuns().runs) {
    const list = byVersion.get(r.benchmark.version) ?? [];
    list.push(r);
    byVersion.set(r.benchmark.version, list);
  }
  return [...byVersion.entries()]
    .sort((a, b) => compareVersions(b[0], a[0]))
    .map(([version, runs]) => ({
      version,
      rows: runs.map(toRow).sort((a, b) => b.overall.score - a.overall.score),
      tasks: [...new Set(runs.flatMap((r) => r.tasks.map((t) => t.task)))].sort(taskOrder),
    }));
}

export function getLatestVersion(): VersionData | undefined {
  return getVersions()[0];
}

/** Runs of one benchmark version (latest per model), best overall first. */
export function getRuns(version: string): RunResult[] {
  return loadRuns()
    .runs.filter((r) => r.benchmark.version === version)
    .sort((a, b) => b.overall.score - a.overall.score);
}

/** For model pages: the newest version that has a run for this model. */
export function getModelRun(slug: string): { run: RunResult; version: VersionData } | undefined {
  for (const v of getVersions()) {
    const run = getRuns(v.version).find((r) => modelSlug(r.model.id) === slug);
    if (run) return { run, version: v };
  }
  return undefined;
}

export function allModelSlugs(): string[] {
  return [...new Set(loadRuns().runs.map((r) => modelSlug(r.model.id)))];
}

export type QuestionRecord = {
  id: string;
  category?: string;
  input?: string;
  choices?: string[];
  answer?: string;
  acceptable?: string[];
  rubric?: { criterion: string; points: number }[];
  source?: string;
  licence?: string;
  asOf?: string;
  status?: string;
  notes?: string;
};

const datasetCache = new Map<string, Map<string, QuestionRecord>>();

/**
 * Question text comes from the `questions` stored in results files, falling back to
 * `datasets/<task>/items.jsonl` (or the fixture copy when fixtures are in use) for older files.
 * Missing files and bad lines are tolerated.
 */
export function getQuestions(task: string): Map<string, QuestionRecord> {
  const hit = datasetCache.get(task);
  if (hit) return hit;
  const dir = loadRuns().usingFixtures ? FIXTURE_DATASETS_DIR : DATASETS_DIR;
  const out = new Map<string, QuestionRecord>();
  // Prefer the questions stored in the results files (exactly what was run), oldest run first
  // so the newest wins; then fill gaps from the current dataset files.
  const fromRuns = new Map<string, QuestionRecord>();
  const runs = [...loadRuns().runs].sort((a, b) =>
    a.run.finishedAt.localeCompare(b.run.finishedAt),
  );
  for (const run of runs) {
    for (const [key, q] of Object.entries(run.questions ?? {})) {
      const [t, id] = key.split("/");
      if (t === task && id) fromRuns.set(id, { id, category: "", ...q } as QuestionRecord);
    }
  }
  const taskDir = join(dir, task);
  const files = existsSync(taskDir)
    ? readdirSync(taskDir)
        .filter((f) => f.endsWith(".jsonl"))
        .map((f) => join(taskDir, f))
    : [];
  for (const file of files) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      try {
        const raw = JSON.parse(line) as Record<string, unknown>;
        const parsed = DatasetItem.safeParse(raw);
        if (parsed.success) out.set(parsed.data.id, parsed.data);
        else if (typeof raw.id === "string") out.set(raw.id, raw as QuestionRecord);
      } catch {
        // Canary lines or comments: ignore.
      }
    }
  }
  // What was asked and the reference come from the run; review metadata (status, source,
  // licence, asOf, notes) comes from the dataset, so a review shows without rerunning.
  for (const [id, q] of fromRuns) {
    const ds = out.get(id);
    const review = ds
      ? {
          status: ds.status,
          source: ds.source,
          licence: ds.licence,
          asOf: ds.asOf,
          notes: ds.notes,
        }
      : {};
    const defined = Object.fromEntries(Object.entries(review).filter(([, v]) => v !== undefined));
    out.set(id, { ...ds, ...q, ...defined, category: ds?.category ?? q.category });
  }
  datasetCache.set(task, out);
  return out;
}

export type ItemSummary = {
  itemId: string;
  category: string;
  split: "dev" | "test";
  /** Mean score across models (epochs averaged first). */
  meanScore: number | null;
};

/** Distinct items of a task in a version, in id order. */
export function getTaskItems(version: string, task: string): ItemSummary[] {
  const byItem = new Map<string, { category: string; split: "dev" | "test"; perModel: number[] }>();
  for (const run of getRuns(version)) {
    const scores = new Map<string, number[]>();
    for (const it of run.items) {
      if (it.task !== task) continue;
      if (!byItem.has(it.itemId))
        byItem.set(it.itemId, { category: it.category, split: it.split, perModel: [] });
      if (it.score !== null) {
        const l = scores.get(it.itemId) ?? [];
        l.push(it.score);
        scores.set(it.itemId, l);
      }
    }
    for (const [id, s] of scores)
      byItem.get(id)?.perModel.push(s.reduce((a, b) => a + b, 0) / s.length);
  }
  return [...byItem.entries()]
    .map(([itemId, v]) => ({
      itemId,
      category: v.category,
      split: v.split,
      meanScore: v.perModel.length
        ? v.perModel.reduce((a, b) => a + b, 0) / v.perModel.length
        : null,
    }))
    .sort((a, b) => a.itemId.localeCompare(b.itemId));
}
