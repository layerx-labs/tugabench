import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { type ModelEntry, ModelRegistry } from "@tugabench/core";
import { describe, expect, it } from "vitest";
import { BENCHMARK_VERSION } from "./runner.ts";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const RESULTS = join(ROOT, "results", BENCHMARK_VERSION);

/** Same directory name the CLI writes results to (cli.ts `slug`). */
const resultsDir = (id: string) => join(RESULTS, id.replace(/[^a-zA-Z0-9.-]+/g, "_"));

const models: ModelEntry[] = ModelRegistry.parse(
  JSON.parse(readFileSync(join(ROOT, "models.json"), "utf8")),
).models;

/** Offline fakes for --mock runs; they never get published results. */
const published = models.filter((m) => !m.id.startsWith("mock"));

/** The model block of the newest run in a model's results directory (the run the site shows). */
function latestRunModel(id: string): unknown {
  const dir = resultsDir(id);
  if (!existsSync(dir)) return undefined;
  const newest = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .at(-1);
  if (!newest) return undefined;
  const run = JSON.parse(readFileSync(join(dir, newest), "utf8"));
  const { id: runId, displayName, provider, openWeights } = run.model;
  return { id: runId, displayName, provider, openWeights, includesDrafts: run.run.includesDrafts };
}

describe("models.json", () => {
  it("has unique ids", () => {
    const ids = models.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("includes the self-hosted Qwen4 35B A3B served through the AI Gateway (DEV-5429)", () => {
    expect(models.find((m) => m.id === "Qwen/Qwen4-35B-A3B")).toEqual({
      id: "Qwen/Qwen4-35B-A3B",
      displayName: "Qwen4 35B A3B",
      provider: "Alibaba (self-hosted)",
      openWeights: true,
    });
  });

  it.each(published.map((m) => [m.id, m] as const))(
    "%s has an official run in results/ that matches its entry",
    (id, entry) => {
      expect(latestRunModel(id)).toEqual({
        id: entry.id,
        displayName: entry.displayName,
        provider: entry.provider,
        openWeights: entry.openWeights,
        includesDrafts: false,
      });
    },
  );
});
