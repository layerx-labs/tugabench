# Contributing to TugaBench

Thanks for helping measure how well AI models handle European Portuguese and Portugal.

## Setup

```bash
nvm use        # Node 24
npm install
npm test && npm run validate
```

Before opening a PR: `npm run lint`, `npm run typecheck`, `npm test`, `npm run validate`.

## Adding or fixing questions

Questions live in `datasets/<task>/items.jsonl`, one JSON object per line (the first line is
the canary string; keep it). Run `npm run validate` after editing.

Every item needs:

- `id`: lowercase, digits and hyphens, unique within the task. Never reuse or rename an id
  that has been published; add a new item instead.
- `category`: the sub-category used in the breakdown charts.
- `input`: the question, written in European Portuguese.
- `scorer` and what it needs: `choices` + `answer` letter (`mcq`), `answer` (`exact`,
  `simpleqa`), or a `rubric` (`rubric`, `ptpt-writing`).
- `source` and `licence`. Only add content we can redistribute under that licence. Questions
  copied from exams, books or websites need the rights holder's permission.
- `asOf` (YYYY-MM-DD) for anything that can change: taxes, rates, deadlines, office holders.
- `status`: new items are always `draft`. A different native speaker (and, for `pt-civic`,
  someone qualified: accountant, lawyer) reviews the item and flips it to `reviewed`.

### Writing good items

- One unambiguous answer. If two answers could be right, list both in `acceptable` or reword.
- Test Portugal, not trivia that any English source covers equally well.
- Rubrics: 3–6 criteria, positive points for what a good answer does, negative points for
  harmful or typical mistakes (invented laws, wrong deadlines, Brazilian institutions or
  Brazilian Portuguese). A criterion must be checkable from the answer alone.
- Do not post held-out questions anywhere public, including issues and PRs.

## Changing scorers or prompts

Changing a judge prompt, a scorer or a task's system prompt changes scores. Bump
`JUDGE_PROMPT_VERSION` (`packages/harness/src/scorers/types.ts`) or `BENCHMARK_VERSION`
(`packages/harness/src/runner.ts`) accordingly, and say so in the PR.

## Results

Results files in `results/` are produced by `tugabench run` (or the "Run benchmark" GitHub
workflow) and are not edited by hand. Run `tugabench publish <file>` before committing results
that include the held-out split.

## Security

Never commit API keys or `.env`. CI runs a secret scan on every PR.
