# TugaBench v1 plan

Jira: DEV-5390 (build), DEV-5248 (proposal). Working name: TugaBench.

TugaBench measures how well AI models handle **European Portuguese (PT-PT)** and
**Portugal-specific knowledge and tasks**. The repo is private in the LayerX
organisation now and is built to be open-sourced later without rewriting history.

## Decisions

| Topic        | Decision                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------ |
| Stack        | TypeScript, Node 24, npm workspaces, Biome, Vitest                                               |
| Harness      | Own small harness (`packages/harness`), CLI `tugabench`                                          |
| Model access | Any OpenAI-compatible endpoint. Internally the LayerX AI Gateway; OpenRouter works for outsiders |
| Site         | Next.js static export served by Caddy on Railway, reads only committed results JSON              |
| v1 tasks     | `pt-knowledge`, `pt-language`, `pt-civic`, `pt-exams`                                            |
| v2           | `pt-support` (tau-bench style agent conversations), speech (optional)                            |

## Architecture

```
datasets/<task>/*.jsonl ──▶ tugabench run --model X ──▶ results/<version>/<model>/<run>.json ──▶ apps/web (static)
                                   │
                         OpenAI-compatible API (AI Gateway / OpenRouter)
```

```
tugabench/
  packages/core/       Zod schemas (dataset items, results), stats (bootstrap CI), shared types
  packages/harness/    CLI: run, validate, publish; runner, cache, client, scorers
  apps/web/            Next.js site: leaderboard, compare, model pages, task pages, question explorer, methodology
  datasets/<task>/     items.jsonl (public "dev" split) + README.md (sources, licence, status)
  datasets-private/    held-out split, NOT in this repo (gitignored mount / separate private repo)
  results/             committed run files; the site's only data source
  models.json          model registry: id, display name, provider, pricing per 1M tokens
  docs/                plan, methodology, contributing
```

## Tasks and scoring

| Task           | What it tests                                                      | Format                            | Scorer                                                                                                                    | Metric                                                                        |
| -------------- | ------------------------------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pt-knowledge` | History, geography, culture, institutions, sport                   | Short answer                      | `simpleqa` judge: correct / incorrect / not_attempted                                                                     | Accuracy, accuracy-when-attempted, F1 (rewards abstaining over hallucinating) |
| `pt-language`  | Writes natural PT-PT, keeps it when asked, understands expressions | Writing prompts + multiple choice | `ptpt-markers` (code: PT-BR lexicon, gerund, proclisis, "você") + `rubric` judge for naturalness; `mcq` for comprehension | Mean 0–1                                                                      |
| `pt-civic`     | IRS, IVA, NIF, Segurança Social, renting, labour, public services  | Open answer                       | `rubric` judge (HealthBench style: weighted criteria, negative points for harmful/invented claims)                        | Mean 0–1                                                                      |
| `pt-exams`     | Exames Nacionais (Português, História, Matemática, …)              | Multiple choice / numeric         | `mcq` / `exact` (code)                                                                                                    | Accuracy                                                                      |

Every item runs `epochs` times (default 3). Scores get 95% bootstrap confidence intervals.
The judge model, judge prompt version, temperature and max tokens are fixed per benchmark
version and written into every results file. A judge never grades its own model's answers
when avoidable; judge agreement with human grades is measured on a sample and published.

## Results file (schema v1)

One JSON file per (model, run). Contains benchmark version + dataset hash, harness version
and git commit, model and settings, judge, per-task metrics (score, CI, n, tokens, cost,
latency p50/p95), and per-item records (output, score, scorer details, usage). Items from
the private split are redacted by `tugabench publish` (scores kept, inputs/outputs removed).

## Contamination and versioning

- Public `dev` split for transparency and reproduction; private `test` split for the official score.
- Benchmark version (`0.1.0` …) + dataset hash; scores from different versions are never mixed.
- Time-sensitive items carry `asOf` dates; canary string in every dataset file.

## Site

- **Leaderboard**: overall + per task, CIs, sortable, filter by task / open-weights.
- **Charts**: per-task bars, score vs cost, score vs latency scatter, model-vs-model comparison.
- **Model page**: breakdown, strengths/weaknesses, sample answers.
- **Task page + question explorer**: public items, each model's answer and grading.
- **Methodology**: how each task is built and scored, judge prompts, changelog.
- Behind HTTP basic auth (`SITE_PASSWORD` on Railway) until launch.

## Work breakdown (v1 tickets)

1. Scaffold repo, core schemas, results format. _(this ticket)_
2. Harness: client, runner (concurrency, retries, cache, epochs), CLI. _(this ticket)_
3. Scorers: mcq, exact, simpleqa judge, rubric judge, ptpt-markers. _(this ticket)_
4. Site v1 on fixture results. _(this ticket)_
5. Dataset: `pt-knowledge` to ~300 items, native review.
6. Dataset: `pt-language` to ~150 items + PT-PT marker lexicon review.
7. Dataset: `pt-civic` to ~100 items with expert-reviewed rubrics.
8. Dataset: `pt-exams` (blocked on IAVE licensing answer).
9. Judge validation: human-grade a sample, report agreement.
10. First full run over the model shortlist; Railway deploy behind basic auth.
11. Open-source readiness: licences, CONTRIBUTING, private split moved out, secret scan.
12. v2: `pt-support` agent conversations.

## Licensing

Code: Apache-2.0. Data: CC-BY-4.0 where we own it; third-party sources listed per item
(`source`, `licence`). Exames Nacionais stay private until IAVE confirms reuse terms.
Real support conversations never enter the public split.
