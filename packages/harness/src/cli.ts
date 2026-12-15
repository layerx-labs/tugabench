#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { type ModelEntry, ModelRegistry, RunResult, type Split } from "@tugabench/core";
import { CachedClient } from "./cache.ts";
import {
  type ChatClient,
  DEFAULT_TIMEOUT_S,
  MockClient,
  OpenAICompatibleClient,
  parseTimeoutMs,
  RateLimiter,
} from "./client.ts";
import { DatasetError, loadTasks, readJsonl } from "./datasets.ts";
import { filterRows } from "./filter.ts";
import {
  agreement,
  buildSample,
  type KeyRow,
  parseCsv,
  type SampleRow,
  toCsv,
} from "./judge-validation.ts";
import { BENCHMARK_VERSION, runBenchmark, selectItems } from "./runner.ts";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../..");

const HELP = `tugabench — European Portuguese & Portugal benchmark

Usage:
  tugabench run --model <id> [options]   Run the benchmark against one model
  tugabench validate                     Validate datasets and print item counts
  tugabench models                       List models in models.json
  tugabench publish <results.json>       Redact held-out (test split) inputs/outputs in place
  tugabench judge-sample --out <dir> [--n 120] [--version v]
                                         Export a blind sample of judge decisions for human grading
  tugabench judge-agreement <dir>        Compare the filled-in human grades with the judge
  tugabench filter <candidates.jsonl> --task <id> --models a,b --out <dir> [--judge j] [--epochs 2]
                                         Keep only candidates that at least one model gets wrong

Run options:
  --model <id>[,<id>]   Model id(s) from models.json (required); several run one after another
  --judge <id>          Judge model id from models.json (required for judged tasks)
  --tasks a,b           Task ids (default: all)
  --split dev,test      Splits to run (default: dev, plus test when datasets-private/ exists)
  --include-drafts      Include items with status "draft" (run is marked unofficial)
  --epochs <n>          Samples per item (default 3)
  --temperature <t>     Sampling temperature (default 0.7)
  --concurrency <n>     Parallel items (default 8)
  --rpm <n>             Max requests per minute per API key (default 50, env TUGABENCH_RPM)
  --timeout <s>         Seconds before a request is abandoned and retried (default 300,
                        env TUGABENCH_TIMEOUT); raise it for slow self-hosted models
  --stream              Stream answers (model and judge). Needed when a proxy cuts off
                        requests that run long, e.g. Cloudflare after ~100-120 s
  --limit <n>           Max items per task (smoke tests)
  --mock                Offline fake model and judge (no API calls)
  --no-cache            Do not read or write .cache/
  --out <path>          Output file (default results/<version>/<model>/<timestamp>.json)

Environment: TUGABENCH_BASE_URL, TUGABENCH_API_KEY, optional TUGABENCH_JUDGE_BASE_URL / TUGABENCH_JUDGE_API_KEY.
`;

function loadModels(): ModelEntry[] {
  return ModelRegistry.parse(JSON.parse(readFileSync(join(ROOT, "models.json"), "utf8"))).models;
}

function findModel(models: ModelEntry[], id: string): ModelEntry {
  const m = models.find((x) => x.id === id);
  if (!m)
    throw new Error(`Unknown model "${id}". Add it to models.json (see \`tugabench models\`).`);
  return m;
}

function makeClient(
  mock: boolean,
  judge: boolean,
  limiters: Map<string, RateLimiter>,
  rpm: number,
  timeoutMs: number,
  stream = false,
): ChatClient {
  if (mock) return new MockClient();
  const baseUrl = (judge && process.env.TUGABENCH_JUDGE_BASE_URL) || process.env.TUGABENCH_BASE_URL;
  const apiKey = (judge && process.env.TUGABENCH_JUDGE_API_KEY) || process.env.TUGABENCH_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new Error(
      "Set TUGABENCH_BASE_URL and TUGABENCH_API_KEY (see .env.example), or use --mock.",
    );
  }
  // Rate limits are per key, so model and judge share a limiter when they share a key.
  const id = `${baseUrl}|${apiKey}`;
  if (!limiters.has(id)) limiters.set(id, new RateLimiter(rpm));
  return new OpenAICompatibleClient({
    baseUrl,
    apiKey,
    timeoutMs,
    stream,
    limiter: limiters.get(id) ?? null,
  });
}

const slug = (s: string) => s.replace(/[^a-zA-Z0-9.-]+/g, "_");

async function cmdRun(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      model: { type: "string" },
      judge: { type: "string" },
      tasks: { type: "string" },
      split: { type: "string" },
      "include-drafts": { type: "boolean", default: false },
      epochs: { type: "string", default: "3" },
      temperature: { type: "string", default: "0.7" },
      concurrency: { type: "string", default: "8" },
      rpm: { type: "string", default: process.env.TUGABENCH_RPM ?? "50" },
      timeout: { type: "string", default: process.env.TUGABENCH_TIMEOUT ?? `${DEFAULT_TIMEOUT_S}` },
      limit: { type: "string" },
      stream: { type: "boolean", default: false },
      mock: { type: "boolean", default: false },
      "no-cache": { type: "boolean", default: false },
      out: { type: "string" },
    },
  });
  if (!values.model) throw new Error("--model is required");
  const models = loadModels();
  const runModels = values.model.split(",").map((id) => findModel(models, id.trim()));
  if (values.out && runModels.length > 1) throw new Error("--out only works with a single --model");
  const judgeModel = values.judge ? findModel(models, values.judge) : null;
  const all = loadTasks(ROOT);
  const wanted = values.tasks?.split(",").map((s) => s.trim());
  const tasks = wanted ? all.filter((t) => wanted.includes(t.def.id)) : all;
  const unknown = wanted?.filter((w) => !all.some((t) => t.def.id === w)) ?? [];
  if (unknown.length) throw new Error(`Unknown task(s): ${unknown.join(", ")}`);
  const splits = (values.split?.split(",") ??
    (existsSync(join(ROOT, "datasets-private")) ? ["dev", "test"] : ["dev"])) as Split[];
  const cacheDir = values["no-cache"] ? null : join(ROOT, ".cache");
  const ns = values.mock ? "mock" : (process.env.TUGABENCH_BASE_URL ?? "");
  const limiters = new Map<string, RateLimiter>();
  const rpm = Number(values.rpm);
  const timeoutMs = parseTimeoutMs(values.timeout);
  const modelClient = new CachedClient(
    makeClient(values.mock, false, limiters, rpm, timeoutMs, values.stream),
    cacheDir,
    `model:${ns}`,
  );
  const judgeClient = judgeModel
    ? new CachedClient(
        makeClient(values.mock, true, limiters, rpm, timeoutMs, values.stream),
        cacheDir,
        `judge:${ns}`,
      )
    : null;

  for (const model of runModels) {
    let lastLogged = -1;
    const result = await runBenchmark({
      model,
      client: modelClient,
      judge: judgeModel && judgeClient ? { model: judgeModel, client: judgeClient } : null,
      tasks,
      splits,
      includeDrafts: values["include-drafts"],
      epochs: Number(values.epochs),
      temperature: Number(values.temperature),
      concurrency: Number(values.concurrency),
      limit: values.limit ? Number(values.limit) : undefined,
      onProgress: (done, total) => {
        if (process.stderr.isTTY) {
          process.stderr.write(`\r${model.id}: ${done}/${total} items`);
          return;
        }
        const tenth = Math.floor((done / total) * 10);
        if (tenth > lastLogged) {
          lastLogged = tenth;
          console.error(`${model.id}: ${done}/${total} items`);
        }
      },
    });
    if (process.stderr.isTTY) process.stderr.write("\n");

    const stamp = result.run.startedAt.replace(/[:.]/g, "-");
    const out =
      values.out ??
      join(ROOT, "results", result.benchmark.version, slug(model.id), `${stamp}.json`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
    printSummary(result, out);
  }
}

function printSummary(result: RunResult, out: string) {
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  console.log(
    `\n${result.model.displayName}  (benchmark ${result.benchmark.version}${result.run.includesDrafts ? ", includes drafts — unofficial" : ""})`,
  );
  console.log(
    `overall  ${pct(result.overall.score)}  [${pct(result.overall.ciLow)}, ${pct(result.overall.ciHigh)}]  n=${result.overall.n}`,
  );
  for (const t of result.tasks) {
    const cost = t.usage.costUsd === null ? "cost n/a" : `$${t.usage.costUsd.toFixed(4)}`;
    console.log(
      `  ${t.task.padEnd(14)} ${pct(t.metric.score).padStart(6)}  [${pct(t.metric.ciLow)}, ${pct(t.metric.ciHigh)}]  n=${t.metric.n}  ${cost}${t.errors ? `  errors=${t.errors}` : ""}`,
    );
  }
  console.log(`wrote ${out}`);
}

function cmdValidate() {
  const tasks = loadTasks(ROOT);
  let total = 0;
  for (const t of tasks) {
    const count = (f: (x: (typeof t.items)[number]) => boolean) => t.items.filter(f).length;
    const reviewed = selectItems(t, { splits: ["dev", "test"], includeDrafts: false }).length;
    total += t.items.length;
    console.log(
      `${t.def.id.padEnd(14)} items=${t.items.length} dev=${count((x) => x.split === "dev")} test=${count((x) => x.split === "test")} reviewed=${reviewed} draft=${t.items.length - reviewed}`,
    );
  }
  console.log(`ok: ${tasks.length} tasks, ${total} items`);
}

/** Latest run per model for a benchmark version. */
function latestRuns(version: string): RunResult[] {
  const dir = join(ROOT, "results", version);
  if (!existsSync(dir)) throw new Error(`No results for version ${version}`);
  const latest = new Map<string, RunResult>();
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    if (!f.endsWith(".json")) continue;
    const r = RunResult.parse(JSON.parse(readFileSync(join(dir, f), "utf8")));
    const prev = latest.get(r.model.id);
    if (!prev || prev.run.finishedAt < r.run.finishedAt) latest.set(r.model.id, r);
  }
  return [...latest.values()];
}

const SAMPLE_COLUMNS: (keyof SampleRow | "human" | "comment")[] = [
  "rowId",
  "kind",
  "task",
  "itemId",
  "question",
  "reference",
  "answer",
  "criterion",
  "allowed",
  "human",
  "comment",
];

function cmdJudgeSample(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      out: { type: "string" },
      n: { type: "string", default: "120" },
      version: { type: "string", default: BENCHMARK_VERSION },
      seed: { type: "string", default: "1" },
    },
  });
  if (!values.out) throw new Error("--out <dir> is required");
  const { rows, key } = buildSample(
    latestRuns(values.version),
    loadTasks(ROOT),
    Number(values.n),
    Number(values.seed),
  );
  mkdirSync(values.out, { recursive: true });
  writeFileSync(join(values.out, "sample.csv"), toCsv(SAMPLE_COLUMNS, rows));
  writeFileSync(join(values.out, "key.json"), `${JSON.stringify(key, null, 2)}\n`);
  console.log(`wrote ${rows.length} rows to ${join(values.out, "sample.csv")}`);
  console.log(
    "Fill the `human` column (see `allowed`), without opening key.json. Then run judge-agreement.",
  );
}

function cmdJudgeAgreement(args: string[]) {
  const dir = args[0];
  if (!dir) throw new Error("usage: tugabench judge-agreement <dir>");
  const graded = parseCsv(readFileSync(join(dir, "sample.csv"), "utf8")).map((r) => ({
    rowId: r.rowId ?? "",
    kind: r.kind ?? "",
    human: r.human ?? "",
  }));
  const key = JSON.parse(readFileSync(join(dir, "key.json"), "utf8")) as KeyRow[];
  const report = agreement(graded, key);
  if (report.length === 0) throw new Error("No graded rows: fill the `human` column first.");
  writeFileSync(join(dir, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  for (const r of report) {
    console.log(
      `${r.kind.padEnd(10)} n=${r.n}  agreement=${(r.agreement * 100).toFixed(1)}%  kappa=${r.kappa.toFixed(2)}  disagreements=${r.disagreements.length}`,
    );
  }
  console.log(`wrote ${join(dir, "report.json")}`);
}

function cmdPublish(args: string[]) {
  const file = args[0];
  if (!file) throw new Error("usage: tugabench publish <results.json>");
  const result = RunResult.parse(JSON.parse(readFileSync(file, "utf8")));
  let redacted = 0;
  for (const it of result.items) {
    if (it.split === "test" && it.output !== null) {
      it.output = null;
      it.details = { redacted: true };
      redacted++;
    }
  }
  for (const it of result.items) {
    if (it.split === "test") delete result.questions?.[`${it.task}/${it.itemId}`];
  }
  writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`redacted ${redacted} held-out item results in ${file}`);
}

async function cmdFilter(args: string[]) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      task: { type: "string" },
      models: { type: "string" },
      judge: { type: "string" },
      out: { type: "string" },
      epochs: { type: "string", default: "2" },
      temperature: { type: "string", default: "0.7" },
      concurrency: { type: "string", default: "8" },
      rpm: { type: "string", default: process.env.TUGABENCH_RPM ?? "50" },
      timeout: { type: "string", default: process.env.TUGABENCH_TIMEOUT ?? `${DEFAULT_TIMEOUT_S}` },
      stream: { type: "boolean", default: false },
      mock: { type: "boolean", default: false },
    },
  });
  const file = positionals[0];
  if (!file || !values.task || !values.models || !values.out) {
    throw new Error(
      "usage: tugabench filter <candidates.jsonl> --task <id> --models a,b --out <dir>",
    );
  }
  const def = loadTasks(ROOT).find((t) => t.def.id === values.task)?.def;
  if (!def) throw new Error(`Unknown task: ${values.task}`);
  const items = readJsonl(resolve(file), def.id, "dev");
  const existing = new Set(
    loadTasks(ROOT)
      .find((t) => t.def.id === def.id)
      ?.items.map((i) => i.id),
  );
  const clash = items.filter((i) => existing.has(i.id)).map((i) => i.id);
  if (clash.length) throw new Error(`Ids already in ${def.id}: ${clash.join(", ")}`);

  const models = loadModels();
  const runModels = values.models.split(",").map((id) => findModel(models, id.trim()));
  const judgeModel = values.judge ? findModel(models, values.judge) : null;
  const cacheDir = join(ROOT, ".cache");
  const ns = values.mock ? "mock" : (process.env.TUGABENCH_BASE_URL ?? "");
  const limiters = new Map<string, RateLimiter>();
  const rpm = Number(values.rpm);
  const timeoutMs = parseTimeoutMs(values.timeout);
  const client = new CachedClient(
    makeClient(values.mock, false, limiters, rpm, timeoutMs, values.stream),
    cacheDir,
    `model:${ns}`,
  );
  const judgeClient = judgeModel
    ? new CachedClient(
        makeClient(values.mock, true, limiters, rpm, timeoutMs, values.stream),
        cacheDir,
        `judge:${ns}`,
      )
    : null;

  const runs: RunResult[] = [];
  for (const model of runModels) {
    runs.push(
      await runBenchmark({
        model,
        client,
        judge: judgeModel && judgeClient ? { model: judgeModel, client: judgeClient } : null,
        tasks: [{ def, items }],
        splits: ["dev"],
        includeDrafts: true,
        epochs: Number(values.epochs),
        temperature: Number(values.temperature),
        concurrency: Number(values.concurrency),
        onProgress: (done, total) => {
          if (done === total || done % 50 === 0) console.error(`${model.id}: ${done}/${total}`);
        },
      }),
    );
  }

  const rows = filterRows(runs);
  const verdict = new Map(rows.map((r) => [r.itemId, r.verdict]));
  mkdirSync(values.out, { recursive: true });
  const lines = readFileSync(resolve(file), "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.trim().startsWith("//") && !l.includes('"canary"'));
  for (const v of ["keep", "check", "easy"] as const) {
    const picked = lines.filter((l) => verdict.get((JSON.parse(l) as { id: string }).id) === v);
    writeFileSync(join(values.out, `${v}.jsonl`), picked.map((l) => `${l}\n`).join(""));
  }
  writeFileSync(join(values.out, "report.json"), `${JSON.stringify(rows, null, 2)}\n`);
  const count = (v: string) => rows.filter((r) => r.verdict === v).length;
  console.log(
    `keep=${count("keep")}  check=${count("check")}  easy=${count("easy")}  (of ${rows.length}); wrote ${values.out}`,
  );
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  switch (cmd) {
    case "run":
      return cmdRun(rest);
    case "validate":
      return cmdValidate();
    case "models":
      for (const m of loadModels()) console.log(`${m.id.padEnd(40)} ${m.displayName}`);
      return;
    case "judge-sample":
      return cmdJudgeSample(rest);
    case "judge-agreement":
      return cmdJudgeAgreement(rest);
    case "publish":
      return cmdPublish(rest);
    case "filter":
      return cmdFilter(rest);
    default:
      console.log(HELP);
      if (cmd && cmd !== "help" && cmd !== "--help") process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(
    e instanceof DatasetError ? `dataset error: ${e.message}` : `error: ${(e as Error).message}`,
  );
  process.exitCode = 1;
});
