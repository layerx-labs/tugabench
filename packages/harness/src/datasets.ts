import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatasetItem, type Split, TaskDefinition } from "@tugabench/core";

export type LoadedItem = DatasetItem & { task: string; split: Split };
export type LoadedTask = {
  def: TaskDefinition;
  items: LoadedItem[];
  /** From `datasets/<task>/exams.json`: per exam paper, how many optional items count. */
  examBestOptional?: Record<string, number>;
};

/** Marker that lets model trainers filter this benchmark out of training data. */
export const CANARY = "TUGABENCH CANARY 7f3c9a2e-5b1d-4e8a-9c6f-2d4b8e1a0c37";

export class DatasetError extends Error {}

export function readJsonl(path: string, task: string, split: Split): LoadedItem[] {
  const out: LoadedItem[] = [];
  const lines = readFileSync(path, "utf8").split("\n");
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//")) return;
    let raw: unknown;
    try {
      raw = JSON.parse(trimmed);
    } catch (e) {
      throw new DatasetError(`${path}:${i + 1}: invalid JSON (${(e as Error).message})`);
    }
    if (typeof raw === "object" && raw !== null && "canary" in raw) return;
    const parsed = DatasetItem.safeParse(raw);
    if (!parsed.success) {
      const msg = parsed.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ");
      throw new DatasetError(`${path}:${i + 1}: ${msg}`);
    }
    out.push({ ...parsed.data, task, split });
  });
  return out;
}

/**
 * Loads `datasets/<task>/` (public dev split) and, when present,
 * `datasets-private/<task>/items.jsonl` (held-out test split).
 */
export function loadTasks(root: string): LoadedTask[] {
  const dir = join(root, "datasets");
  const tasks: LoadedTask[] = [];
  for (const name of readdirSync(dir).sort()) {
    const taskFile = join(dir, name, "task.json");
    if (!existsSync(taskFile)) continue;
    const def = TaskDefinition.parse(JSON.parse(readFileSync(taskFile, "utf8")));
    if (def.id !== name) throw new DatasetError(`${taskFile}: id "${def.id}" != folder "${name}"`);
    const items: LoadedItem[] = [];
    const dev = join(dir, name, "items.jsonl");
    if (existsSync(dev)) items.push(...readJsonl(dev, name, "dev"));
    const test = join(root, "datasets-private", name, "items.jsonl");
    if (existsSync(test)) items.push(...readJsonl(test, name, "test"));
    const seen = new Set<string>();
    for (const it of items) {
      if (seen.has(it.id)) throw new DatasetError(`${name}: duplicate item id "${it.id}"`);
      seen.add(it.id);
    }
    const examsFile = join(dir, name, "exams.json");
    const examBestOptional = existsSync(examsFile)
      ? (JSON.parse(readFileSync(examsFile, "utf8")) as { bestOptional: Record<string, number> })
          .bestOptional
      : undefined;
    tasks.push({ def, items, ...(examBestOptional ? { examBestOptional } : {}) });
  }
  return tasks;
}

export function datasetHash(tasks: LoadedTask[]): string {
  const h = createHash("sha256");
  for (const t of tasks) {
    h.update(JSON.stringify(t.def));
    for (const it of t.items) h.update(JSON.stringify(it));
  }
  return `sha256:${h.digest("hex")}`;
}
