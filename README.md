# TugaBench

A benchmark of how well AI models handle **European Portuguese (PT-PT)** and
**Portugal-specific knowledge and tasks**. Built by LayerX.

> Status: v0.1 in development. All dataset items are `draft` until reviewed by native
> speakers (and, for civic questions, by an accountant or lawyer). Draft runs are unofficial.

## Tasks

| Task           | What it tests                                                | Scoring                                                                                    |
| -------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `pt-knowledge` | History, geography, culture, institutions, sport             | SimpleQA-style judge: correct / incorrect / not attempted                                  |
| `pt-language`  | Writing natural PT-PT; understanding Portuguese expressions  | PT-BR marker check (code) + judge rubric; multiple choice                                  |
| `pt-civic`     | Taxes, Segurança Social, renting, labour, public services    | Judge against weighted rubrics (negative points for invented rules)                        |
| `pt-exams`     | Official 12.º ano national exams (IAVE and EduQA, 2025–2026) | Official key (code) + judge with the official grading criteria; grade out of 200 per paper |
| `pt-current`   | Recent facts from official sources (2025 local elections)    | SimpleQA-style judge; mostly measures knowledge recency                                    |

See [docs/PLAN.md](docs/PLAN.md) for the design and roadmap.

## Quick start

Requires Node 24 (`nvm use`).

```bash
npm install
npm run validate                       # check datasets
npm run tugabench -- run --model mock --judge mock-judge --mock --include-drafts   # offline dry run
```

Against a real model, through any OpenAI-compatible endpoint (LayerX AI Gateway, OpenRouter, …):

```bash
cp .env.example .env                   # set TUGABENCH_BASE_URL and TUGABENCH_API_KEY
npm run tugabench -- run \
  --model openai/gpt-6-luna,anthropic/claude-haiku-5.5 \
  --judge openai/gpt-6-sol --include-drafts
```

Results are written to `results/<benchmark-version>/<model>/<timestamp>.json`. Responses are
cached in `.cache/`, so an interrupted run resumes where it stopped. Requests are throttled
per API key (`--rpm`, default 50; the LayerX AI Gateway allows 60/min) and `Retry-After` is
honoured. Run `npm run tugabench -- help` for all options.

The cache is what keeps reruns cheap (rebuilding it costs about $200), so back it up after a run:

```bash
npm run cache:backup                   # .cache/ → S3-compatible bucket (keeps the newest 10)
npm run cache:backup -- --list
npm run cache:restore                  # newest backup, merged into .cache/
```

The bucket and its credentials come from `BACKUP_S3_*` in `.env` (see `.env.example`).

Models are declared in [`models.json`](models.json): id as the endpoint expects it, display
name, provider, open-weights flag. Cost comes from the endpoint's `usage.cost` when it reports
one; otherwise from optional `pricing` (USD per 1M tokens); otherwise it is shown as n/a.

## Judge validation

LLM judges make mistakes, so we measure them against people:

```bash
npm run tugabench -- judge-sample --out judge-validation/2026-12 --n 120
# graders fill the `human` column of sample.csv without opening key.json
npm run tugabench -- judge-agreement judge-validation/2026-12
```

This prints agreement and Cohen's kappa per decision type and writes `report.json`.

## Results site

`apps/web` is a static Next.js site that reads only the committed files in `results/`.

```bash
npm run dev:web
npm run build:web
```

### Deploying (Railway)

The repo root has a `Dockerfile` (Railway picks it up automatically): it builds the static export
and serves it with Caddy on Railway's `PORT`. Every push to `master` redeploys, so committing new
results updates the site.

The public URL is **https://layerx.xyz/tugabench**: the LayerX website (layerx-landing-page)
proxies `/tugabench` to this service, as it does for `/ardaven` and `/ai-gateway`. The site is
built with `basePath: "/tugabench"` and without trailing slashes (the proxy strips them); Caddy
redirects anything outside `/tugabench` into it. Optionally set `SITE_PASSWORD` (and `SITE_USER`,
default `tugabench`) to put the site behind HTTP basic auth and mark it `noindex`.

## Repository layout

```
packages/core      Zod schemas (datasets, results) and statistics
packages/harness   CLI, runner, model client, cache, scorers
apps/web           Results site
datasets/<task>    task.json + items.jsonl (public dev split)
results/           Committed run results (the site's data)
```

The held-out test split lives outside this repository (`datasets-private/`, gitignored) so it
cannot leak into training data. Only its scores are published (`tugabench publish` redacts it).

## Adding questions

Append a line to `datasets/<task>/items.jsonl` and run `npm run validate`. Each item needs a
`source` and `licence`; time-sensitive facts need `asOf`. New items start as `draft`.

To keep the benchmark from saturating, new questions can be filtered against strong models first
(the SimpleQA method):

```bash
npm run tugabench -- filter candidates.jsonl --task pt-knowledge \
  --models anthropic/claude-opus-5.5,openai/gpt-6.2-sol,google/gemini-4-neon \
  --judge anthropic/claude-opus-5.5 --out filtered/
```

It writes `keep.jsonl` (at least one model wrong, at least one right), `check.jsonl` (no model
right: hard, or a wrong reference; a person must confirm it), `easy.jsonl` (all right; dropped)
and `report.json` with every model's answer. Questions picked this way are biased against the
filtering models, so use models from several labs.

## Licence

Code: Apache-2.0. Data written by LayerX: CC-BY-4.0. Third-party sources are listed per item.
Dataset files contain a canary string; please exclude them from training data.
