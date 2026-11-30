import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  type ItemResult,
  type ModelEntry,
  RESULTS_SCHEMA_VERSION,
  type RunResult,
  RunResult as RunResultSchema,
  type Split,
  type Usage,
} from "@tugabench/core";
import { addUsage, overallMetric, summariseTask, ZERO_USAGE } from "./aggregate.ts";
import type { CachedClient } from "./cache.ts";
import type { CompletionResponse } from "./client.ts";
import { datasetHash, type LoadedItem, type LoadedTask } from "./datasets.ts";
import { buildMessages } from "./prompt.ts";
import { JUDGE_PROMPT_VERSION, NEEDS_JUDGE, SCORERS } from "./scorers/index.ts";
import type { JudgeFn } from "./scorers/types.ts";

export const BENCHMARK_VERSION = "0.1.0";
export const HARNESS_VERSION = "0.1.0";

export type RunOptions = {
  model: ModelEntry;
  client: CachedClient;
  judge: { model: ModelEntry; client: CachedClient } | null;
  tasks: LoadedTask[];
  splits: Split[];
  includeDrafts: boolean;
  epochs: number;
  temperature: number;
  concurrency: number;
  limit?: number;
  onProgress?: (done: number, total: number) => void;
};

/** Prefers the cost the endpoint reports; falls back to models.json pricing; else null. */
export function costOf(model: ModelEntry, res: CompletionResponse): Usage {
  const { inputTokens, outputTokens } = res;
  let costUsd: number | null = null;
  if (typeof res.costUsd === "number") costUsd = res.costUsd;
  else if (model.pricing) {
    costUsd = (inputTokens * model.pricing.input + outputTokens * model.pricing.output) / 1e6;
  }
  return { inputTokens, outputTokens, costUsd };
}

async function pool<T>(jobs: (() => Promise<T>)[], concurrency: number): Promise<T[]> {
  const results = new Array<T>(jobs.length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await (jobs[i] as () => Promise<T>)();
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
  return results;
}

function gitCommit(): string | null {
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

export function selectItems(
  task: LoadedTask,
  opts: Pick<RunOptions, "splits" | "includeDrafts" | "limit">,
) {
  const items = task.items.filter(
    (it) => opts.splits.includes(it.split) && (opts.includeDrafts || it.status === "reviewed"),
  );
  return opts.limit ? items.slice(0, opts.limit) : items;
}

export async function runBenchmark(opts: RunOptions): Promise<RunResult> {
  const startedAt = new Date().toISOString();
  const selected = opts.tasks
    .map((t) => ({ ...t, items: selectItems(t, opts) }))
    .filter((t) => t.items.length > 0);
  if (selected.length === 0) {
    throw new Error("No items selected. Draft items need --include-drafts.");
  }
  const needsJudge = selected.some((t) => t.items.some((it) => NEEDS_JUDGE.has(it.scorer)));
  if (needsJudge && !opts.judge) throw new Error("Selected tasks need a judge model (--judge).");

  let judgeFn: JudgeFn | null = null;
  let judgeRetryFn: JudgeFn | null = null;
  if (opts.judge) {
    const { model, client } = opts.judge;
    // First attempt keeps the original request (and so its cache entry). The retry, used only
    // when the scorer could not parse the reply, gets more room: long rubrics (exam essays)
    // can run past 2048 tokens and come back truncated or empty.
    const make =
      (maxTokens: number, slot?: number): JudgeFn =>
      async (messages) => {
        const r = await client.complete(
          { model: model.id, messages, temperature: 0, maxTokens },
          slot ?? 0,
        );
        return { text: r.text, usage: costOf(model, r) };
      };
    judgeFn = make(2048);
    judgeRetryFn = make(8192, 1);
  }

  const jobs: (() => Promise<ItemResult>)[] = [];
  for (const task of selected) {
    for (const item of task.items) {
      for (let epoch = 0; epoch < opts.epochs; epoch++) {
        jobs.push(() => runOne(opts, task, item, epoch, judgeFn, judgeRetryFn));
      }
    }
  }
  let done = 0;
  const items = await pool(
    jobs.map((job) => async () => {
      const r = await job();
      opts.onProgress?.(++done, jobs.length);
      return r;
    }),
    opts.concurrency,
  );

  const byTask = new Map<string, ItemResult[]>();
  for (const r of items) byTask.set(r.task, [...(byTask.get(r.task) ?? []), r]);
  const tasks = [...byTask].map(([task, rs]) => {
    const def = opts.tasks.find((t) => t.def.id === task);
    const refs = new Map(
      (def?.items ?? []).flatMap((it) => (it.exam ? [[it.id, it.exam] as const] : [])),
    );
    return summariseTask(
      task,
      rs,
      def?.examBestOptional && refs.size ? { refs, bestOptional: def.examBestOptional } : undefined,
    );
  });
  let usage = ZERO_USAGE;
  for (const t of tasks) usage = addUsage(usage, t.usage);

  const result: RunResult = {
    schemaVersion: RESULTS_SCHEMA_VERSION,
    benchmark: {
      name: "tugabench",
      version: BENCHMARK_VERSION,
      datasetHash: datasetHash(selected),
    },
    run: {
      id: randomUUID(),
      startedAt,
      finishedAt: new Date().toISOString(),
      harnessVersion: HARNESS_VERSION,
      gitCommit: gitCommit(),
      splits: opts.splits,
      includesDrafts: opts.includeDrafts,
    },
    model: {
      id: opts.model.id,
      displayName: opts.model.displayName,
      provider: opts.model.provider,
      openWeights: opts.model.openWeights,
    },
    settings: { temperature: opts.temperature, epochs: opts.epochs },
    judge: opts.judge ? { model: opts.judge.model.id, promptVersion: JUDGE_PROMPT_VERSION } : null,
    overall: overallMetric(byTask),
    tasks,
    usage,
    items,
    questions: Object.fromEntries(
      selected.flatMap((t) =>
        t.items.map((it) => [
          `${it.task}/${it.id}`,
          {
            input: it.input,
            choices: it.choices,
            answer: it.answer,
            acceptable: it.acceptable,
            rubric: it.rubric,
            source: it.source,
            licence: it.licence,
            asOf: it.asOf,
            status: it.status,
          },
        ]),
      ),
    ),
  };
  return RunResultSchema.parse(result);
}

async function runOne(
  opts: RunOptions,
  task: LoadedTask,
  item: LoadedItem,
  epoch: number,
  judge: JudgeFn | null,
  judgeRetry: JudgeFn | null = null,
): Promise<ItemResult> {
  const base = {
    task: item.task,
    itemId: item.id,
    category: item.category,
    split: item.split,
    epoch,
  };
  let output: string | null = null;
  let usage: Usage = { ...ZERO_USAGE, costUsd: opts.model.pricing ? 0 : null };
  let latencyMs: number | null = null;
  const meta: Record<string, unknown> = {};
  try {
    const res = await opts.client.complete(
      {
        model: opts.model.id,
        messages: buildMessages(task.def.systemPrompt, item),
        temperature: opts.temperature,
        maxTokens: task.def.maxTokens,
      },
      epoch,
    );
    output = res.text;
    usage = costOf(opts.model, res);
    latencyMs = res.latencyMs;
    if (res.finishReason === "length") meta.truncated = true;
    if (res.reasoningTokens) meta.reasoningTokens = res.reasoningTokens;
  } catch (e) {
    return {
      ...base,
      output,
      score: null,
      details: {},
      usage,
      judgeUsage: null,
      latencyMs,
      error: `model: ${(e as Error).message}`,
    };
  }
  try {
    const s = await SCORERS[item.scorer]({ item, output, judge }).catch((e) => {
      if (!judgeRetry) throw e;
      return SCORERS[item.scorer]({ item, output, judge: judgeRetry });
    });
    return {
      ...base,
      output,
      score: s.score,
      details: { ...s.details, ...meta },
      usage,
      judgeUsage: s.judgeUsage,
      latencyMs,
      error: null,
    };
  } catch (e) {
    return {
      ...base,
      output,
      score: null,
      details: {},
      usage,
      judgeUsage: null,
      latencyMs,
      error: `scorer: ${(e as Error).message}`,
    };
  }
}
