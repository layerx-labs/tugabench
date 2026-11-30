"use client";

import { fmt, seriesColor } from "@/lib/format";
import { getMessages, type Locale } from "@/lib/i18n";
import { taskInfo } from "@/lib/tasks";
import type { VersionData } from "@/lib/types";
import { HBarChart, ScatterChart } from "./charts";
import { useVersion, VersionSelect } from "./version";

export function ChartsView({ locale, versions }: { locale: Locale; versions: VersionData[] }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const [data, setVersion] = useVersion(versions);
  if (!data) return <p className="text-muted">{t.common.noResults}</p>;
  const rows = data.rows;
  return (
    <div>
      <div className="mb-6 flex justify-end">
        <VersionSelect
          locale={locale}
          versions={versions}
          value={data.version}
          onChange={setVersion}
        />
      </div>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-sm font-medium">{t.charts.scoreVsCost}</h2>
        <p className="mb-3 text-xs text-muted">{t.charts.scoreVsCostNote}</p>
        <ScatterChart
          locale={locale}
          title={t.charts.scoreVsCostChart}
          xLabel={t.charts.costAxis}
          xLog
          formatX={(v) => f.usd(v)}
          points={rows
            .filter((r) => r.costUsd !== null && r.costUsd > 0)
            .map((r) => ({
              key: r.id,
              label: r.displayName,
              x: r.costUsd as number,
              y: r.overall.score,
              yLow: r.overall.ciLow,
              yHigh: r.overall.ciHigh,
              color: seriesColor(r.colorSlot),
            }))}
          footnote={rows.some((r) => r.costUsd === null) ? t.charts.noPricing : undefined}
        />
      </section>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-sm font-medium">{t.charts.scoreVsLatency}</h2>
        <p className="mb-3 text-xs text-muted">{t.charts.scoreVsLatencyNote}</p>
        <ScatterChart
          locale={locale}
          title={t.charts.scoreVsLatencyChart}
          xLabel={t.charts.latencyAxis}
          formatX={(v) => f.seconds(v)}
          points={rows
            .filter((r) => r.latencyP50Ms !== null)
            .map((r) => ({
              key: r.id,
              label: r.displayName,
              x: r.latencyP50Ms as number,
              y: r.overall.score,
              yLow: r.overall.ciLow,
              yHigh: r.overall.ciHigh,
              color: seriesColor(r.colorSlot),
            }))}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {data.tasks.map((task) => (
          <section key={task} className="min-w-0 rounded-lg border border-line bg-surface p-4">
            <h2 className="mb-2 text-sm font-medium">
              {taskInfo(task, locale).name}{" "}
              <span className="font-normal text-muted">· {t.common.ci}</span>
            </h2>
            <HBarChart
              locale={locale}
              title={t.charts.taskChart(taskInfo(task, locale).name)}
              minWidth={420}
              data={[...rows]
                .filter((r) => r.tasks[task])
                .sort(
                  (a, b) => (b.tasks[task]?.metric.score ?? 0) - (a.tasks[task]?.metric.score ?? 0),
                )
                .map((r) => {
                  const m = r.tasks[task]?.metric;
                  return {
                    key: r.id,
                    label: r.displayName,
                    value: m?.score ?? 0,
                    low: m?.ciLow,
                    high: m?.ciHigh,
                    color: seriesColor(r.colorSlot),
                  };
                })}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
