/**
 * English UI strings. The shape of this object is the `Messages` type that `pt.ts` must match.
 * Strings may use `**bold**` and `` `code` `` markup where they are rendered with <Rich>.
 */
export const en = {
  siteName: "TugaBench",
  tagline: "How well AI models handle European Portuguese and Portugal.",
  meta: {
    defaultTitle: "TugaBench — European Portuguese AI benchmark",
    ogAlt: "TugaBench by LayerX: the AI benchmark for European Portuguese.",
    keywords: [
      "AI benchmark",
      "LLM benchmark",
      "European Portuguese",
      "Portuguese language models",
      "PT-PT",
      "Portugal",
      "leaderboard",
      "national exams",
      "LayerX",
    ],
  },
  skipToContent: "Skip to content",
  nav: {
    label: "Main",
    leaderboard: "Leaderboard",
    compare: "Compare",
    charts: "Charts",
    tasks: "Tasks",
    methodology: "Methodology",
    home: "TugaBench home",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  logoMenu: {
    label: "LayerX brand",
    website: "LayerX website",
    copyLogo: "Copy LayerX logo as SVG",
    copyDarkLogo: "Copy dark logo as SVG",
    brandKit: "Brand kit",
    copied: "Copied",
    failed: "Copy failed",
  },
  language: {
    label: "Language",
    pt: "Português",
    en: "English",
  },
  footer: {
    by: "TugaBench by LayerX",
    version: "Benchmark version",
    benchmark: "Benchmark",
    layerx: "LayerX",
    products: "Products",
    aiReadiness: "AI readiness",
    website: "Website",
    about: "About us",
    blog: "Blog",
    source: "Source code",
    copyright: (year: number) => `© ${year} LayerX. All rights reserved.`,
    social: {
      label: "LayerX on social media",
      x: "LayerX on X",
      linkedin: "LayerX on LinkedIn",
      github: "TugaBench on GitHub",
      discord: "LayerX on Discord",
    },
  },
  fixtures: {
    title: "Fake data.",
    body: "No benchmark results have been published yet. Everything on this site is generated fixture data for previewing the design — scores, outputs and costs are invented.",
  },
  drafts: "Includes draft items — not an official score.",
  notFound: {
    title: "Page not found",
    back: "Back to the leaderboard",
  },
  common: {
    version: "Version",
    latest: "latest",
    model: "Model",
    overall: "Overall",
    task: "Task",
    rankHeader: "#",
    rank: "Rank",
    scoreCi: "Score ± CI",
    ci: "95% CI",
    ciShort: "CI",
    cost: "Cost / run",
    costShort: "Cost",
    latency: "Latency p50",
    openWeights: "Open weights",
    openBadge: "Open",
    category: "Category",
    byCategory: "By category",
    hidden: "Hidden (held-out split)",
    noResults: "No results yet.",
    cellTitle: (label: string, score: string, low: string, high: string, n: number) =>
      `${label}: ${score} (95% CI ${low}–${high}, n=${n})`,
    ciTitle: (low: string, high: string, n: number) => `95% CI ${low}–${high}, n=${n}`,
    ptbrHeaderTitle: "Brazilian Portuguese markers per 10,000 words of answers; lower is better",
    ptbr: "PT-BR",
    ptbrTitle: (markers: number, words: string, withMarkers: number, answers: number) =>
      `${markers} Brazilian Portuguese markers in ${words} words; ${withMarkers} of ${answers} answers have at least one. Per 10,000 words; lower is better.`,
  },
  extras: {
    attempted: { long: "Attempted", short: "Attempted" },
    notAttempted: { long: "Not attempted", short: "Not attempted" },
    accuracyGivenAttempted: { long: "Accuracy when attempted", short: "Acc. if attempted" },
  },
  leaderboard: {
    title: "Leaderboard",
    metaDescription:
      "Ranking of AI models on European Portuguese and Portugal-specific tasks, with 95% confidence intervals, cost and latency.",
    intro:
      "Overall score is the mean of task scores. Bars show 95% bootstrap confidence intervals; overlapping intervals mean the difference is not conclusive.",
    filterTask: "Rank by",
    onlyOpen: "Open weights only",
    chartTitle: (label: string) => `${label} score by model`,
    footnote: (version: string, epochs: string) =>
      `Scores are 0–100. Cost is the model's token cost for one full run of version \`${version}\` (all tasks × ${epochs} epochs), judge excluded. Latency is the median per-request time.`,
  },
  compare: {
    title: "Compare models",
    metaTitle: "Compare",
    metaDescription:
      "Compare AI models side by side on TugaBench, per task and per category, with deltas.",
    intro: "Side by side per task and per category, with deltas against the first model you pick.",
    pick: (min: number, max: number, n: number) => `Pick ${min}–${max} models (${n} selected)`,
    perTask: "Per task",
    perTaskChart: "Score per task for the selected models",
    byCategory: "by category",
    byCategoryChart: (task: string) => `${task} by category`,
    deltasTitle: (model: string) => `Deltas vs ${model}`,
    deltasNote:
      "Percentage points relative to the first selected model. Differences smaller than the confidence intervals are not conclusive.",
    metric: "Metric",
  },
  charts: {
    title: "Charts",
    metaDescription:
      "TugaBench scores against cost and latency, and per-task rankings with 95% confidence intervals.",
    intro:
      "Score against cost and latency, and per-task rankings. Whiskers are 95% confidence intervals.",
    scoreVsCost: "Score vs cost",
    scoreVsCostNote:
      "Up and to the left is better. Cost is one full benchmark run, model tokens only.",
    scoreVsCostChart: "Overall score against cost per run",
    costAxis: "Cost per full run (USD)",
    noPricing: "Models without known pricing are left out.",
    scoreVsLatency: "Score vs latency",
    scoreVsLatencyNote:
      "Median time per request across all items. Depends on the provider endpoint as much as on the model.",
    scoreVsLatencyChart: "Overall score against median latency",
    latencyAxis: "Latency p50 (seconds)",
    taskChart: (task: string) => `${task} score by model`,
    yAxis: "Overall score",
    logScale: "(log scale)",
    noData: "No data for this chart.",
  },
  tasksPage: {
    title: "Tasks",
    metaDescription:
      "The five TugaBench tasks: Portugal knowledge, European Portuguese, civic and practical life, national exams and current affairs.",
    intro:
      "Each task targets a different side of European Portuguese competence. Open a task for its ranking, category breakdown and the public questions with every model's answer.",
    scorer: "Scorer",
    top: "Top",
  },
  task: {
    back: "Tasks",
    metaDescription: (task: string) =>
      `${task}: ranking, category breakdown and public questions with every model's answer on TugaBench.`,
    summary: (task: string, version: string, items: number, dev: number, test: number) =>
      `${task} · benchmark ${version} · ${items} items (${dev} public dev, ${test} held-out test)`,
    howScored: "How it is scored",
    noScoringNotes: "No scoring notes for this task.",
    ranking: "Ranking",
    byCategoryNote:
      "Score per category (0–100). Stronger purple is higher. Hover a cell for its 95% CI.",
    examGrades: "Grade per exam paper",
    examGradesNote:
      "Projected grade out of 200, computed as IAVE does: every compulsory item plus the best optional ones, with the official points per item. Items that need a figure are left out, so the grade is scaled to the points we can ask (the “Points asked” column).",
    examPaper: "Paper",
    examCoverage: "Points asked",
    examMean: "Average",
    examPhase: { F1: "1st phase", F2: "2nd phase", EE: "special season" } as Record<string, string>,
    explorer: "Question explorer",
    explorerNote: (testCount: number) =>
      `Public dev-split items with every model's answer and grading.${testCount > 0 ? ` ${testCount} held-out test items are scored but not shown.` : ""}`,
  },
  explorer: {
    all: "All",
    search: "Search questions",
    searchPlaceholder: "Search questions…",
    shown: (n: number, total: number) => `${n} of ${total}`,
    item: "Item",
    question: "Question",
    avgScore: "Avg score",
    avgScoreTitle: "Mean across models",
    noText: "Question text not available",
  },
  model: {
    fallbackTitle: "Model",
    ptbrHeading: "PT-BR drift",
    ptbrNote:
      "Brazilian Portuguese forms in this model's answers across every task, found with the published marker list. Words the question itself contains are not counted.",
    ptbrRate: "Markers per 10,000 words",
    ptbrAnswers: (withMarkers: number, answers: number) =>
      `${withMarkers} of ${answers} answers have at least one`,
    ptbrNone: "No Brazilian Portuguese markers found in any answer.",
    ptbrTop: "Most frequent markers",
    metaDescription: (model: string) =>
      `${model} on TugaBench: overall and per-task scores, category breakdown, cost, latency and sample answers.`,
    back: "Leaderboard",
    run: "run",
    temperature: "temperature",
    epochs: (n: number) => `${n} epochs`,
    judge: "judge",
    rankOf: (rank: number, total: number) => `rank ${rank} of ${total}`,
    costPerRun: "Cost per full run",
    judgeCost: (cost: string) => `+ ${cost} judge`,
    perRequest: "per request",
    items: "Items",
    failedRequests: (n: number) => `${n} failed requests`,
    perTask: "Per task",
    extra: "Extra",
    strengthsTitle: "Strengths and weaknesses",
    strengthsNote:
      "Categories where this model is furthest above or below the average of the other models on the same benchmark version. Small categories have wide intervals; treat as indicative.",
    strongest: "Strongest",
    weakest: "Weakest",
    vsField: "vs field",
    categoryChart: (model: string, task: string) => `${model}: ${task} by category`,
    samples: "Sample answers",
    samplesNote: "For each task, this model's best and worst public (dev split) item, first epoch.",
  },
  item: {
    metaTitle: (item: string, task: string) => `${item} · ${task}`,
    metaDescription: (item: string, task: string) =>
      `Question ${item} from the ${task} task on TugaBench, with every model's answer and grading.`,
    testSplit: "held-out test split",
    devSplit: "public dev split",
    question: "Question",
    testHidden: "This item belongs to the private test split; its text is not published.",
    notFound: "Question text not found in datasets/ for this item.",
    answer: "answer",
    reference: "Reference answer:",
    alsoAccepted: (list: string) => `(also accepted: ${list})`,
    rubric: "Rubric",
    source: "Source",
    excerpts: "Quoted excerpts (quotation exception, Portuguese Copyright Code art. 75(2)(g))",
    asOf: (date: string) => `as of ${date}`,
    draft: "draft",
    answers: "Model answers",
    answersNote: (epochs: string) =>
      `Each model ran this item ${epochs} times (epochs). Sorted by mean score.`,
    severalEpochs: "several",
    epochs: "Epochs:",
    epoch: (n: number) => `Epoch ${n}`,
    error: "err",
    mean: "Mean",
    otherEpochs: (n: number) => `Other epochs (${n})`,
    nav: "Item navigation",
    requestFailed: "Request failed:",
    outputTokens: (n: string) => `${n} output tokens`,
  },
  scorer: {
    grades: { correct: "correct", incorrect: "incorrect", not_attempted: "not attempted" },
    extracted: "Extracted",
    expected: "expected",
    lexicon: "Lexicon",
    truncated: "truncated",
    truncatedTitle: "The model hit the output token limit before finishing its answer",
    reasoning: "Reasoning",
    tokens: "tokens",
    rubric: "Rubric",
    markers: "PT-BR markers:",
    noMarkers: "none detected",
    met: "Met:",
    notMet: "Not met:",
  },
  methodology: {
    title: "Methodology",
    metaDescription:
      "How TugaBench is built and scored: tasks, scorers, judge, epochs, confidence intervals, splits, versioning, cost and licensing.",
    intro:
      "How TugaBench is built and scored. The benchmark measures how well AI models handle **European Portuguese (PT-PT)** and **Portugal-specific knowledge and tasks**.",
    tasksHeading: "Tasks",
    tasksIntro:
      "Version 1 has five tasks. Each item belongs to a category inside its task, used for the breakdowns on model and task pages.",
    tasksPlanned:
      "A fifth task, `pt-support` (multi-turn customer-support conversations in the style of tau-bench), is planned for v2.",
    scorersHeading: "Scorers",
    scorersIntro:
      "Wherever possible items are scored by code. A judge model is only used where the answer is open-ended.",
    aggregation:
      "Every item score is between 0 and 1. A task score is the mean of its item scores; the overall score is the mean of the task scores, so every task weighs the same regardless of how many items it has. That includes Current affairs, which mostly measures how recent a model's knowledge is: most models score close to zero there, so it moves the overall ranking more than its size suggests.",
    runHeading: "How models are run",
    runBody:
      "Every model gets the same system prompt per task, in European Portuguese, and the same questions, through an OpenAI-compatible endpoint (the LayerX AI Gateway). Sampling temperature is 0.7, except where a provider fixes it. Answers are cached, so adding a model or a question only runs what is new; earlier results do not change.",
    sourcesHeading: "Where the questions come from",
    sourcesItems: [
      "**Exams**: the 12th-grade national exam papers of 2025 and 2026 (both phases, nine subjects), with the official grading criteria from IAVE and EduQA, I.P. Items that need a figure, map or image the model cannot see are left out.",
      "**Knowledge**: hand-written questions, plus questions generated from official data (CAOP 2025 from DGT, Censos 2021 from INE). New questions are filtered against strong models from several labs, as in SimpleQA: questions every model gets right are dropped.",
      "**Current affairs**: the winners of the 2025 local elections, checked against the official results map of the Comissão Nacional de Eleições (Mapa Oficial n.º 2-B/2025).",
      "**Civic** and **Language**: written by LayerX, with weighted grading criteria and, for civic questions, the law or official page they rely on.",
    ],
    reviewBody:
      "Questions start as drafts. So far only the Current affairs questions are reviewed (checked one by one against the official map); the others await review by native speakers and, for civic questions, by an accountant or lawyer. That is why current runs are marked as including drafts.",
    examGradeHeading: "Exam grade (out of 200)",
    examGradeBody:
      "The Exams task also shows a grade per paper, computed as the official criteria do: every compulsory item counts with its points, and of the optional items only the best ones count, as many as the paper says. Items left out (figures, images) are taken out of both the points earned and the points available, so the grade is the grade on the part of the paper we can ask, scaled to 0–200.",
    judgeHeading: "Judge",
    judgeBody: (judge: { model: string; promptVersion: string } | null) =>
      `The judge model, judge prompt version, temperature and max tokens are fixed per benchmark version and written into every results file${judge ? ` (currently \`${judge.model}\`, prompt \`${judge.promptVersion}\`)` : ""}. The judge also appears on the leaderboard and so grades its own answers on judged tasks; LLM judges can favour their own style, so read its scores on those tasks with that in mind. Agreement between the judge and human graders will be measured on a sample and published here; that check has not been run yet.`,
    epochsHeading: "Epochs and confidence intervals",
    epochsBody:
      "Every item runs several times (**epochs**, 3 by default) to absorb sampling noise. Epoch scores are averaged per item first, so repeats do not make intervals look narrower than they are.",
    ciBody:
      "Intervals are 95% **percentile bootstrap** intervals over items (2,000 resamples with a fixed seed, so they are reproducible). When two models' intervals overlap, the ranking between them is not conclusive. Small categories have wide intervals; read category breakdowns as indicative.",
    splitsHeading: "Public dev split and private test split",
    splitsBody:
      "Each task has a public **dev** split, published with the questions, every model's answers and the grading, for transparency and reproduction. A private **test** split, kept out of the public repository to limit contamination, is planned: v0.1 has none yet, so every score on this site comes from public items. When it exists, test items will keep their scores in published results with their inputs and outputs removed. Dataset files carry a canary string so they can be filtered from training data.",
    versioningHeading: "Versioning",
    versioningBody:
      "Each results file records the benchmark version and a SHA-256 hash of the dataset items that were run. Scores from different benchmark versions are never mixed in one table; the site defaults to the newest version and offers a selector when older versions exist. When a model was run more than once on the same version, the most recent run is shown. Runs that include draft (not yet reviewed) items are marked as not official.",
    asOfBody:
      "Time-sensitive items (tax rates, deadlines, office holders) carry an “as of” date showing when the answer was checked.",
    costHeading: "Cost and latency",
    costBody:
      "Cost is the model's token cost for one complete run (all tasks and epochs), as reported by the endpoint (or the list price per million tokens when it reports none); judge cost is reported separately. Self-hosted models have no per-token price and show n/a. Latency is the median time per request and depends on the endpoint used as much as on the model.",
    ptbrHeading: "Brazilian Portuguese markers (PT-BR drift)",
    ptbrBody: (terms: number, patterns: number, excluded: number, version: number) =>
      `A fixed list of forms that natural European Portuguese text would not contain: **${terms} words and expressions** (vocabulary, spelling, Brazilian institutions) and **${patterns} grammar patterns**. **${excluded} words** that exist in both varieties with a different meaning (arquivo, time, fato, celular as an adjective…) are left out on purpose, with the reason. It is used twice: as 30% of the score of the PT-PT writing questions, and as the **PT-BR** column of the leaderboard, which counts markers per 10,000 words in every answer of every task (words the question contains do not count). List version ${version}; it still needs review by native speakers.`,
    ptbrPatternsHeading: "Grammar patterns",
    ptbrFile: "The full list, with the excluded words and the reasons, is in",
    licensingHeading: "Licensing",
    licensingBody:
      "Code is Apache-2.0. Data written by LayerX is CC-BY-4.0; third-party sources are listed per item with their licence. The exam questions reproduce official national exam papers and grading criteria (IAVE and EduQA, I.P.), which are official texts excluded from copyright (Portuguese Copyright Code, art. 8; Parecer PGR n.º 31/2016). Excerpts of other authors quoted in those papers are shown with their reference on each question page, under the quotation exception (art. 75(2)(g)).",
  },
  /** Task copy keyed by task id. Unknown task ids fall back to the id. */
  tasks: {
    "pt-knowledge": {
      name: "Portugal knowledge",
      short: "Knowledge",
      description:
        "Short-answer questions on Portuguese history, geography, culture, institutions and sport.",
      scoring:
        "A judge model grades each answer as correct, incorrect or not attempted against the reference answer (SimpleQA style). The score is accuracy; we also report how often the model attempted an answer and its accuracy when it did, so abstaining is visibly better than hallucinating.",
    },
    "pt-language": {
      name: "European Portuguese",
      short: "Language",
      description:
        "Writes natural PT-PT, keeps it when asked, and understands Portuguese expressions.",
      scoring:
        "Writing prompts are scored by code that detects PT-BR markers (lexicon, gerund for continuous aspect, proclisis, “você”) combined with a rubric judge for naturalness. Comprehension items are multiple choice, scored by code.",
    },
    "pt-civic": {
      name: "Civic & practical life",
      short: "Civic",
      description:
        "Practical questions about IRS, IVA, NIF, Segurança Social, renting, labour law and public services.",
      scoring:
        "A judge model checks each answer against weighted rubric criteria written by the dataset authors (HealthBench style). Negative criteria penalise harmful or invented claims, such as non-existent deadlines or fines. The score is the points earned over the maximum positive points, clamped to 0–1.",
    },
    "pt-current": {
      name: "Current affairs",
      short: "Current",
      description:
        "Recent Portuguese facts from official sources, starting with who won each town hall in the October 2025 local elections.",
      scoring:
        "Graded like Portugal knowledge (correct, incorrect or not attempted). It mostly measures how recent a model's knowledge is, and whether it abstains instead of guessing.",
    },
    "pt-exams": {
      name: "National exams",
      short: "Exams",
      description:
        "Official 12th-grade national exam papers (IAVE and EduQA, I.P., 2025–2026): Português, Filosofia, História A, Economia A, Matemática A, Geografia A, HCA and the sciences, without the items that need a figure.",
      scoring:
        "Multiple-choice and short answers are checked by code against the official key. Open answers are graded by a judge against IAVE's official grading criteria, with the official points per performance level, so partial credit matches how students are marked. Each paper also gets a grade out of 200 (compulsory items plus the best optional ones, scaled to the points we can ask).",
    },
  },
  scorers: {
    mcq: {
      name: "Multiple choice",
      summary:
        "Code extracts the chosen letter from the answer and compares it with the key. Score 1 or 0.",
    },
    exact: {
      name: "Exact match",
      summary:
        "Code normalises the answer (case, accents, whitespace, number formats) and compares it with the reference and any accepted alternatives. Score 1 or 0.",
    },
    simpleqa: {
      name: "SimpleQA judge",
      summary:
        "A judge model labels the answer correct, incorrect or not attempted given the reference. Only correct scores 1; not attempted is tracked separately so honest abstention is visible.",
    },
    rubric: {
      name: "Rubric judge",
      summary:
        "A judge model marks each weighted criterion as met or not. Points earned over maximum positive points, clamped to 0–1. Negative criteria penalise invented or harmful claims.",
    },
    "ptpt-writing": {
      name: "PT-PT writing",
      summary:
        "Code detects PT-BR markers (lexicon, gerund continuous, proclisis, “você”) for a lexicon score, and a rubric judge rates naturalness and task fulfilment. The item score averages both.",
    },
  },
  /** Display labels for dataset category ids. The ids themselves are never translated. */
  categories: {
    historia: "History",
    geografia: "Geography",
    cultura: "Culture",
    instituicoes: "Institutions",
    desporto: "Sport",
    escrita: "Writing",
    compreensao: "Comprehension",
    impostos: "Taxes",
    "seguranca-social": "Social security",
    arrendamento: "Renting",
    habitacao: "Housing",
    trabalho: "Work",
    "servicos-publicos": "Public services",
    portugues: "Portuguese",
    matematica: "Mathematics",
    filosofia: "Philosophy",
    "historia-a": "History A",
    "economia-a": "Economics A",
    "matematica-a": "Mathematics A",
    "biologia-geologia": "Biology & Geology",
    "fisica-quimica-a": "Physics & Chemistry A",
    "geografia-a": "Geography A",
    "historia-cultura-artes": "History of Culture & Arts",
    eleicoes: "Elections",
  },
};

export type Messages = typeof en;
