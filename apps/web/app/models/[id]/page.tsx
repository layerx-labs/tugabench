import type { ItemResult } from "@tugabench/core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CiBar, HBarChart } from "@/components/charts";
import {
  Card,
  DraftNote,
  ModelDot,
  OpenWeightsBadge,
  PageHeader,
  Section,
} from "@/components/chrome";
import { allModelSlugs, getModelRun, getQuestions } from "@/lib/data";
import { ciHalf, isoDate, pct, seconds, seriesColor, usd } from "@/lib/format";
import { categoryLabel, taskInfo } from "@/lib/tasks";

export const dynamicParams = false;

export function generateStaticParams() {
  return allModelSlugs().map((id) => ({ id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: getModelRun(id)?.run.model.displayName ?? "Model" };
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card>
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub ? <div className="mt-0.5 text-xs text-muted">{sub}</div> : null}
    </Card>
  );
}

const EXTRA_LABELS: Record<string, string> = {
  attempted: "Attempted",
  notAttempted: "Not attempted",
  accuracyGivenAttempted: "Accuracy when attempted",
};

export default async function ModelPage({ params }: Props) {
  const { id } = await params;
  const found = getModelRun(id);
  if (!found) notFound();
  const { run, version } = found;
  const row = version.rows.find((r) => r.id === run.model.id);
  if (!row) notFound();
  const color = seriesColor(row.colorSlot);
  const rank = version.rows.findIndex((r) => r.id === row.id) + 1;

  // Category scores vs the field (mean of the other models in the same version).
  const cats = version.tasks.flatMap((task) =>
    Object.entries(row.tasks[task]?.byCategory ?? {}).map(([cat, m]) => {
      const others = version.rows
        .filter((r) => r.id !== row.id)
        .map((r) => r.tasks[task]?.byCategory[cat]?.score)
        .filter((x): x is number => x !== undefined);
      const field = others.length ? others.reduce((a, b) => a + b, 0) / others.length : null;
      return { task, cat, m, field, delta: field === null ? null : m.score - field };
    }),
  );
  const byDelta = [...cats]
    .filter((c) => c.delta !== null)
    .sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0));
  const strengths = byDelta.slice(0, 3);
  const weaknesses = byDelta.slice(-3).reverse();

  // Sample answers: per task, the best and worst dev item for this model (first epoch).
  const samples = version.tasks.flatMap((task) => {
    const items = run.items.filter(
      (i) => i.task === task && i.split === "dev" && i.epoch === 0 && i.output !== null,
    );
    const sorted = [...items].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    const pick: ItemResult[] = [];
    if (sorted[0]) pick.push(sorted[0]);
    const last = sorted[sorted.length - 1];
    if (last && last !== sorted[0]) pick.push(last);
    const qs = getQuestions(task);
    return pick.map((i) => ({ item: i, question: qs.get(i.itemId)?.input }));
  });

  return (
    <>
      <PageHeader
        kicker={
          <Link href="/" className="hover:underline">
            ← Leaderboard
          </Link>
        }
        title={
          <span className="flex flex-wrap items-center gap-2">
            <ModelDot color={color} />
            {row.displayName}
            {row.openWeights ? <OpenWeightsBadge /> : null}
          </span>
        }
      >
        <p>
          {row.provider} · <span className="font-mono">{row.id}</span>
        </p>
        <p className="mt-1">
          Benchmark <span className="font-mono">{version.version}</span> · run{" "}
          <span className="font-mono">{row.runId}</span> · {isoDate(row.finishedAt)} · temperature{" "}
          {row.temperature} · {row.epochs} epochs
          {row.judge ? (
            <>
              {" "}
              · judge <span className="font-mono">{row.judge.model}</span> (
              {row.judge.promptVersion})
            </>
          ) : null}
        </p>
        {row.includesDrafts ? (
          <p className="mt-2">
            <DraftNote />
          </p>
        ) : null}
      </PageHeader>

      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label="Overall"
          value={pct(row.overall.score)}
          sub={`${ciHalf(row.overall.ciLow, row.overall.ciHigh)} · rank ${rank} of ${version.rows.length}`}
        />
        <Stat
          label="Cost per full run"
          value={usd(row.costUsd)}
          sub={row.judgeCostUsd !== null ? `+ ${usd(row.judgeCostUsd)} judge` : undefined}
        />
        <Stat label="Latency p50" value={seconds(row.latencyP50Ms)} sub="per request" />
        <Stat
          label="Items"
          value={String(row.overall.n)}
          sub={`${Object.values(row.tasks).reduce((a, t) => a + t.errors, 0)} failed requests`}
        />
      </div>

      <Section title="Per task">
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Task
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Score ± CI
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Rank
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Cost
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  p50 / p95
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Extra
                </th>
              </tr>
            </thead>
            <tbody>
              {version.tasks.map((task) => {
                const cell = row.tasks[task];
                if (!cell) return null;
                const taskRank =
                  [...version.rows]
                    .sort(
                      (a, b) =>
                        (b.tasks[task]?.metric.score ?? -1) - (a.tasks[task]?.metric.score ?? -1),
                    )
                    .findIndex((r) => r.id === row.id) + 1;
                return (
                  <tr key={task} className="border-b border-line last:border-0">
                    <td className="px-3 py-2">
                      <Link href={`/tasks/${task}/`} className="font-medium hover:underline">
                        {taskInfo(task).name}
                      </Link>
                      <div className="text-xs text-muted">n = {cell.metric.n}</div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-3">
                        <span className="w-24 tabular-nums">
                          <span className="font-semibold">{pct(cell.metric.score)}</span>{" "}
                          <span className="text-xs text-muted">
                            {ciHalf(cell.metric.ciLow, cell.metric.ciHigh)}
                          </span>
                        </span>
                        <CiBar
                          score={cell.metric.score}
                          low={cell.metric.ciLow}
                          high={cell.metric.ciHigh}
                          color={color}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {taskRank} / {version.rows.length}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{usd(cell.costUsd)}</td>
                    <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                      {seconds(cell.latencyP50Ms)} / {seconds(cell.latencyP95Ms)}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted">
                      {Object.entries(cell.extra).map(([k, v]) => (
                        <div key={k}>
                          {EXTRA_LABELS[k] ?? k}: <span className="text-fg">{pct(v)}</span>
                        </div>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {byDelta.length > 0 ? (
        <Section
          title="Strengths and weaknesses"
          description="Categories where this model is furthest above or below the average of the other models on the same benchmark version. Small categories have wide intervals; treat as indicative."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { title: "Strongest", list: strengths },
              { title: "Weakest", list: weaknesses },
            ].map((g) => (
              <Card key={g.title}>
                <h3 className="mb-2 text-sm font-semibold">{g.title}</h3>
                <ul className="space-y-1.5 text-sm">
                  {g.list.map((c) => (
                    <li
                      key={`${c.task}:${c.cat}`}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <span>
                        {categoryLabel(c.cat)}{" "}
                        <span className="text-xs text-muted">{taskInfo(c.task).short}</span>
                      </span>
                      <span className="tabular-nums">
                        {pct(c.m.score)}{" "}
                        <span
                          className={`text-xs ${(c.delta ?? 0) >= 0 ? "text-good" : "text-bad"}`}
                        >
                          {(c.delta ?? 0) >= 0 ? "+" : "−"}
                          {Math.abs((c.delta ?? 0) * 100).toFixed(1)} vs field
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="By category">
        <div className="grid gap-4 lg:grid-cols-2">
          {version.tasks.map((task) => {
            const entries = Object.entries(row.tasks[task]?.byCategory ?? {}).sort(
              (a, b) => b[1].score - a[1].score,
            );
            if (entries.length === 0) return null;
            return (
              <Card key={task}>
                <h3 className="mb-2 text-sm font-semibold">{taskInfo(task).name}</h3>
                <HBarChart
                  title={`${row.displayName}: ${taskInfo(task).name} by category`}
                  minWidth={380}
                  data={entries.map(([cat, m]) => ({
                    key: cat,
                    label: categoryLabel(cat),
                    note: `n=${m.n}`,
                    value: m.score,
                    low: m.ciLow,
                    high: m.ciHigh,
                    color,
                  }))}
                />
              </Card>
            );
          })}
        </div>
      </Section>

      {samples.length > 0 ? (
        <Section
          title="Sample answers"
          description="For each task, this model's best and worst public (dev split) item, first epoch."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {samples.map(({ item, question }) => (
              <Card key={`${item.task}:${item.itemId}`}>
                <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    {taskInfo(item.task).short} · {categoryLabel(item.category)} ·{" "}
                    <Link
                      href={`/tasks/${item.task}/${item.itemId}/`}
                      className="font-mono hover:underline"
                    >
                      {item.itemId}
                    </Link>
                  </span>
                  <span
                    className={`tabular-nums font-medium ${(item.score ?? 0) >= 0.5 ? "text-good" : "text-bad"}`}
                  >
                    {pct(item.score, 0)}
                  </span>
                </div>
                {question ? (
                  <p lang="pt-PT" className="mb-2 text-sm font-medium">
                    {question}
                  </p>
                ) : null}
                <p
                  lang="pt-PT"
                  className="line-clamp-6 whitespace-pre-line rounded bg-surface-2 p-2 text-sm text-muted"
                >
                  {item.output}
                </p>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
