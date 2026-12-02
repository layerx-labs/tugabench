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
import { fmt, isoDate, seriesColor } from "@/lib/format";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { categoryLabel, taskInfo } from "@/lib/tasks";

export function modelStaticParams() {
  return allModelSlugs().map((id) => ({ id }));
}

export function modelMetadata(locale: Locale, id: string): Metadata {
  const t = getMessages(locale);
  const name = getModelRun(id)?.run.model.displayName;
  return pageMetadata(locale, `/models/${id}/`, {
    title: name ?? t.model.fallbackTitle,
    description: name ? t.model.metaDescription(name) : undefined,
  });
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card>
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-medium tabular-nums">{value}</div>
      {sub ? <div className="mt-0.5 text-xs text-muted">{sub}</div> : null}
    </Card>
  );
}

export function ModelPage({ locale, id }: { locale: Locale; id: string }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const extraLabels = t.extras as Record<string, { long: string } | undefined>;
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
          <Link href={localePath(locale, "/")} className="hover:underline">
            ← {t.model.back}
          </Link>
        }
        title={
          <span className="flex flex-wrap items-center gap-2">
            <ModelDot color={color} />
            {row.displayName}
            {row.openWeights ? <OpenWeightsBadge locale={locale} /> : null}
          </span>
        }
      >
        <p>
          {row.provider} · <span className="font-mono">{row.id}</span>
        </p>
        <p className="mt-1">
          Benchmark <span className="font-mono">{version.version}</span> · {t.model.run}{" "}
          <span className="font-mono">{row.runId}</span> · {isoDate(row.finishedAt)} ·{" "}
          {t.model.temperature} {f.plain(row.temperature)} · {t.model.epochs(row.epochs)}
          {row.judge ? (
            <>
              {" "}
              · {t.model.judge} <span className="font-mono">{row.judge.model}</span> (
              {row.judge.promptVersion})
            </>
          ) : null}
        </p>
        {row.includesDrafts ? (
          <p className="mt-2">
            <DraftNote locale={locale} />
          </p>
        ) : null}
      </PageHeader>

      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={t.common.overall}
          value={f.pct(row.overall.score)}
          sub={`${f.ciHalf(row.overall.ciLow, row.overall.ciHigh)} · ${t.model.rankOf(rank, version.rows.length)}`}
        />
        <Stat
          label={t.model.costPerRun}
          value={f.usd(row.costUsd)}
          sub={row.judgeCostUsd !== null ? t.model.judgeCost(f.usd(row.judgeCostUsd)) : undefined}
        />
        <Stat
          label={t.common.latency}
          value={f.seconds(row.latencyP50Ms)}
          sub={t.model.perRequest}
        />
        <Stat
          label={t.model.items}
          value={String(row.overall.n)}
          sub={t.model.failedRequests(
            Object.values(row.tasks).reduce((a, cell) => a + cell.errors, 0),
          )}
        />
      </div>

      <Section title={t.model.perTask}>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.common.task}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.common.scoreCi}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  {t.common.rank}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  {t.common.costShort}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  p50 / p95
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.model.extra}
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
                      <Link
                        href={localePath(locale, `/tasks/${task}/`)}
                        className="font-medium hover:underline"
                      >
                        {taskInfo(task, locale).name}
                      </Link>
                      <div className="text-xs text-muted">n = {cell.metric.n}</div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-3">
                        <span className="w-24 tabular-nums">
                          <span className="font-medium">{f.pct(cell.metric.score)}</span>{" "}
                          <span className="text-xs text-muted">
                            {f.ciHalf(cell.metric.ciLow, cell.metric.ciHigh)}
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
                    <td className="px-3 py-2 text-right tabular-nums">{f.usd(cell.costUsd)}</td>
                    <td className="px-3 py-2 text-right tabular-nums whitespace-nowrap">
                      {f.seconds(cell.latencyP50Ms)} / {f.seconds(cell.latencyP95Ms)}
                    </td>
                    <td className="px-3 py-2 text-xs text-muted">
                      {Object.entries(cell.extra).map(([k, v]) => (
                        <div key={k}>
                          {extraLabels[k]?.long ?? k}: <span className="text-fg">{f.pct(v)}</span>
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
        <Section title={t.model.strengthsTitle} description={t.model.strengthsNote}>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { title: t.model.strongest, list: strengths },
              { title: t.model.weakest, list: weaknesses },
            ].map((g) => (
              <Card key={g.title}>
                <h3 className="mb-2 text-sm font-medium">{g.title}</h3>
                <ul className="space-y-1.5 text-sm">
                  {g.list.map((c) => (
                    <li
                      key={`${c.task}:${c.cat}`}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <span>
                        {categoryLabel(c.cat, locale)}{" "}
                        <span className="text-xs text-muted">{taskInfo(c.task, locale).short}</span>
                      </span>
                      <span className="tabular-nums">
                        {f.pct(c.m.score)}{" "}
                        <span
                          className={`text-xs ${(c.delta ?? 0) >= 0 ? "text-good" : "text-bad"}`}
                        >
                          {(c.delta ?? 0) >= 0 ? "+" : "−"}
                          {f.num(Math.abs((c.delta ?? 0) * 100), 1)} {t.model.vsField}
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

      {row.ptbr ? (
        <Section title={t.model.ptbrHeading} description={t.model.ptbrNote}>
          <Card>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <div>
                <div className="text-xs text-muted">{t.model.ptbrRate}</div>
                <div className="text-2xl font-semibold tabular-nums">
                  {f.num(row.ptbr.per10k, 1)}
                </div>
              </div>
              <div className="text-sm text-muted">
                {t.model.ptbrAnswers(row.ptbr.answersWithMarkers, row.ptbr.answers)}
              </div>
            </div>
            {row.ptbr.top.length ? (
              <div className="mt-4">
                <div className="mb-2 text-xs text-muted">{t.model.ptbrTop}</div>
                <ul className="flex flex-wrap gap-2 text-sm">
                  {row.ptbr.top.map((m) => (
                    <li
                      key={`${m.kind}:${m.match}`}
                      className="rounded border border-line px-2 py-1"
                    >
                      <span className="font-medium">{m.match}</span>{" "}
                      <span className="text-muted">→ {m.hint}</span>{" "}
                      <span className="tabular-nums text-faint">×{m.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">{t.model.ptbrNone}</p>
            )}
          </Card>
        </Section>
      ) : null}

      <Section title={t.common.byCategory}>
        <div className="grid gap-4 lg:grid-cols-2">
          {version.tasks.map((task) => {
            const entries = Object.entries(row.tasks[task]?.byCategory ?? {}).sort(
              (a, b) => b[1].score - a[1].score,
            );
            if (entries.length === 0) return null;
            const taskName = taskInfo(task, locale).name;
            return (
              <Card key={task}>
                <h3 className="mb-2 text-sm font-medium">{taskName}</h3>
                <HBarChart
                  locale={locale}
                  title={t.model.categoryChart(row.displayName, taskName)}
                  minWidth={380}
                  data={entries.map(([cat, m]) => ({
                    key: cat,
                    label: categoryLabel(cat, locale),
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
        <Section title={t.model.samples} description={t.model.samplesNote}>
          <div className="grid gap-4 md:grid-cols-2">
            {samples.map(({ item, question }) => (
              <Card key={`${item.task}:${item.itemId}`}>
                <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    {taskInfo(item.task, locale).short} · {categoryLabel(item.category, locale)} ·{" "}
                    <Link
                      href={localePath(locale, `/tasks/${item.task}/${item.itemId}/`)}
                      className="font-mono hover:underline"
                    >
                      {item.itemId}
                    </Link>
                  </span>
                  <span
                    className={`tabular-nums font-medium ${(item.score ?? 0) >= 0.5 ? "text-good" : "text-bad"}`}
                  >
                    {f.pct(item.score, 0)}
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
