import { z } from "zod";

/** Bumped whenever the results file shape changes. The site refuses files it does not know. */
export const RESULTS_SCHEMA_VERSION = 1;

export const ScorerId = z.enum(["mcq", "exact", "simpleqa", "rubric", "ptpt-writing"]);
export type ScorerId = z.infer<typeof ScorerId>;

export const Split = z.enum(["dev", "test"]);
export type Split = z.infer<typeof Split>;

export const RubricCriterion = z.object({
  /** What the answer must (or must not) do, written in PT-PT. */
  criterion: z.string().min(1),
  /** Positive points reward meeting it; negative points penalise it (e.g. invented law). */
  points: z
    .number()
    .int()
    .refine((n) => n !== 0, "points must not be 0"),
});
export type RubricCriterion = z.infer<typeof RubricCriterion>;

/** Where an item sits in an official national exam paper (IAVE), so model results can be read as an exam grade. */
export const ExamRef = z.object({
  /** Exam code, e.g. "639" (Português) or "714" (Filosofia). */
  code: z.string().regex(/^\d{3}$/),
  /** Subject name as printed on the paper, e.g. "Português". */
  subject: z.string().min(1),
  year: z.number().int().min(2000),
  /** 1.ª fase, 2.ª fase or época especial. */
  phase: z.enum(["F1", "F2", "EE"]),
  /** Item number as printed on the paper (version 1), e.g. "5.2.". */
  item: z.string().min(1),
  /** Official cotação of the item, in points out of 200 for the whole paper. */
  points: z.number().int().positive(),
  /**
   * True when the item is in the paper's optional pool: of those items only the best N
   * answers count towards the exam grade (N is printed in the paper's cotações).
   */
  optional: z.boolean().optional(),
});
export type ExamRef = z.infer<typeof ExamRef>;

export const DatasetItem = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** Sub-category inside the task, used for breakdown charts (e.g. "geografia"). */
    category: z.string().min(1),
    input: z.string().min(1),
    scorer: ScorerId,
    /** Multiple choice options, rendered as "A) …". Required for `mcq`. */
    choices: z.array(z.string()).min(2).optional(),
    /** Reference answer: the letter for `mcq`, the value for `exact` / `simpleqa`. */
    answer: z.string().optional(),
    /** Other answers accepted as correct (`exact`, `simpleqa`). */
    acceptable: z.array(z.string()).optional(),
    rubric: z.array(RubricCriterion).optional(),
    /** Where the item comes from, and under which licence it can be redistributed. */
    source: z.string().min(1),
    licence: z.string().min(1),
    /** For time-sensitive facts: the date the answer was checked (YYYY-MM-DD). */
    asOf: z.iso.date().optional(),
    /** Only `reviewed` items count towards official scores. */
    status: z.enum(["draft", "reviewed"]),
    notes: z.string().optional(),
    /** Set on items transcribed from an official exam paper (task `pt-exams`). */
    exam: ExamRef.optional(),
  })
  .superRefine((item, ctx) => {
    const need = (cond: boolean, message: string) => {
      if (!cond) ctx.addIssue({ code: "custom", message });
    };
    switch (item.scorer) {
      case "mcq":
        need(!!item.choices, "mcq needs choices");
        need(
          !!item.answer &&
            /^[A-Z]$/.test(item.answer) &&
            item.answer.charCodeAt(0) - 65 < (item.choices?.length ?? 0),
          "mcq answer must be a letter within choices",
        );
        break;
      case "exact":
      case "simpleqa":
        need(!!item.answer, `${item.scorer} needs answer`);
        break;
      case "rubric":
      case "ptpt-writing":
        need(
          !!item.rubric?.some((c) => c.points > 0),
          `${item.scorer} needs a rubric with positive points`,
        );
        break;
    }
  });
export type DatasetItem = z.infer<typeof DatasetItem>;

export const TaskDefinition = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  description: z.string(),
  /** System prompt sent with every item of the task. */
  systemPrompt: z.string(),
  maxTokens: z.number().int().positive().default(1024),
});
export type TaskDefinition = z.infer<typeof TaskDefinition>;

export const Usage = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  /** Null when no price is known for the model. */
  costUsd: z.number().nonnegative().nullable(),
});
export type Usage = z.infer<typeof Usage>;

export const ItemResult = z.object({
  task: z.string(),
  itemId: z.string(),
  category: z.string(),
  split: Split,
  epoch: z.number().int().nonnegative(),
  /** Model answer. Removed for `test` split items by `tugabench publish`. */
  output: z.string().nullable(),
  /** 0..1. Null when the call failed after retries. */
  score: z.number().min(0).max(1).nullable(),
  /** Scorer-specific: grade label, matched criteria, judge rationale, detected markers… */
  details: z.record(z.string(), z.unknown()),
  usage: Usage,
  judgeUsage: Usage.nullable(),
  latencyMs: z.number().nonnegative().nullable(),
  error: z.string().nullable(),
});
export type ItemResult = z.infer<typeof ItemResult>;

export const Metric = z.object({
  score: z.number(),
  ciLow: z.number(),
  ciHigh: z.number(),
  /** Number of distinct items (epochs averaged per item first). */
  n: z.number().int(),
});
export type Metric = z.infer<typeof Metric>;

export const TaskSummary = z.object({
  task: z.string(),
  metric: Metric,
  byCategory: z.record(z.string(), Metric),
  /** Extra task-specific metrics, e.g. simpleqa `attempted` and `accuracyGivenAttempted`. */
  extra: z.record(z.string(), z.number()),
  usage: Usage,
  latencyP50Ms: z.number().nullable(),
  latencyP95Ms: z.number().nullable(),
  errors: z.number().int(),
});
export type TaskSummary = z.infer<typeof TaskSummary>;

export const RunResult = z.object({
  schemaVersion: z.literal(RESULTS_SCHEMA_VERSION),
  benchmark: z.object({
    name: z.literal("tugabench"),
    version: z.string(),
    /** sha256 over the dataset items that were run, so results are tied to exact questions. */
    datasetHash: z.string(),
  }),
  run: z.object({
    id: z.string(),
    startedAt: z.iso.datetime(),
    finishedAt: z.iso.datetime(),
    harnessVersion: z.string(),
    gitCommit: z.string().nullable(),
    splits: z.array(Split),
    /** True when draft items were included; such runs are not official. */
    includesDrafts: z.boolean(),
  }),
  model: z.object({
    id: z.string(),
    displayName: z.string(),
    provider: z.string(),
    openWeights: z.boolean(),
  }),
  settings: z.object({
    temperature: z.number(),
    epochs: z.number().int().positive(),
  }),
  judge: z
    .object({
      model: z.string(),
      promptVersion: z.string(),
    })
    .nullable(),
  overall: Metric,
  tasks: z.array(TaskSummary),
  usage: Usage,
  items: z.array(ItemResult),
  /**
   * The questions as they were run, keyed "<task>/<itemId>", so results stay readable after
   * the dataset changes. Held-out (test) questions are removed by `tugabench publish`.
   * Optional: files written before this field existed do not have it.
   */
  questions: z
    .record(
      z.string(),
      z.object({
        input: z.string(),
        choices: z.array(z.string()).optional(),
        answer: z.string().optional(),
        acceptable: z.array(z.string()).optional(),
        rubric: z.array(RubricCriterion).optional(),
        source: z.string(),
        licence: z.string(),
        asOf: z.string().optional(),
        status: z.enum(["draft", "reviewed"]),
      }),
    )
    .optional(),
});
export type RunResult = z.infer<typeof RunResult>;

export const ModelEntry = z.object({
  id: z.string(),
  displayName: z.string(),
  provider: z.string(),
  openWeights: z.boolean().default(false),
  /** USD per 1M tokens. Omit when unknown; cost is then reported as null. */
  pricing: z.object({ input: z.number(), output: z.number() }).optional(),
});
export type ModelEntry = z.infer<typeof ModelEntry>;

export const ModelRegistry = z.object({ models: z.array(ModelEntry) });
