"use client";

import { seconds, seriesColor, usd } from "@/lib/format";
import { taskInfo } from "@/lib/tasks";
import type { VersionData } from "@/lib/types";
import { HBarChart, ScatterChart } from "./charts";
import { useVersion, VersionSelect } from "./version";

export function ChartsView({ versions }: { versions: VersionData[] }) {
  const [data, setVersion] = useVersion(versions);
  if (!data) return <p className="text-muted">No results yet.</p>;
  const rows = data.rows;
  return (
    <div>
      <div className="mb-6 flex justify-end">
        <VersionSelect versions={versions} value={data.version} onChange={setVersion} />
      </div>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-sm font-semibold">Score vs cost</h2>
        <p className="mb-3 text-xs text-muted">
          Up and to the left is better. Cost is one full benchmark run, model tokens only.
        </p>
        <ScatterChart
          title="Overall score against cost per run"
          xLabel="Cost per full run (USD)"
          xLog
          formatX={(v) => usd(v)}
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
          footnote={
            rows.some((r) => r.costUsd === null)
              ? "Models without known pricing are left out."
              : undefined
          }
        />
      </section>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-sm font-semibold">Score vs latency</h2>
        <p className="mb-3 text-xs text-muted">
          Median time per request across all items. Depends on the provider endpoint as much as on
          the model.
        </p>
        <ScatterChart
          title="Overall score against median latency"
          xLabel="Latency p50 (seconds)"
          formatX={(v) => seconds(v)}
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
          <section key={task} className="rounded-lg border border-line bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold">
              {taskInfo(task).name} <span className="font-normal text-muted">· 95% CI</span>
            </h2>
            <HBarChart
              title={`${taskInfo(task).name} score by model`}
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
