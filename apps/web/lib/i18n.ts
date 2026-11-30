/**
 * UI strings. English only for now; add a `pt` dictionary with the same keys to localise.
 * Portuguese dataset text (questions, answers, categories) is shown as-is and never translated.
 */
const en = {
  siteName: "TugaBench",
  tagline: "How well AI models handle European Portuguese and Portugal.",
  nav: {
    leaderboard: "Leaderboard",
    compare: "Compare",
    charts: "Charts",
    tasks: "Tasks",
    methodology: "Methodology",
  },
  footer: {
    by: "TugaBench by LayerX",
    version: "Benchmark version",
    github: "GitHub (coming soon)",
  },
  fixtures: {
    title: "Fake data.",
    body: "No benchmark results have been published yet. Everything on this site is generated fixture data for previewing the design — scores, outputs and costs are invented.",
  },
  drafts: "Includes draft items — not an official score.",
  common: {
    version: "Version",
    model: "Model",
    overall: "Overall",
    score: "Score",
    ci: "95% CI",
    cost: "Cost / run",
    latency: "Latency p50",
    openWeights: "Open weights",
    provider: "Provider",
    rank: "#",
    items: "items",
    all: "All",
    category: "Category",
    hidden: "Hidden (held-out split)",
  },
  leaderboard: {
    title: "Leaderboard",
    intro:
      "Overall score is the mean of task scores. Bars show 95% bootstrap confidence intervals; overlapping intervals mean the difference is not conclusive.",
    filterTask: "Rank by",
    onlyOpen: "Open weights only",
    chartTitle: "Overall score",
  },
} as const;

export type Messages = typeof en;
export const t: Messages = en;
