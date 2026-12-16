"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAnalytics } from "@/lib/analytics";
import {
  assignCompareSeries,
  COMPARE_MAX,
  type CompareSeries,
  comparePatternId,
  defaultCompareSelection,
} from "@/lib/compare-series";
import { fmt } from "@/lib/format";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { categoryLabel, taskInfo } from "@/lib/tasks";
import type { ModelRow, VersionData } from "@/lib/types";
import { GroupedBarChart, Legend } from "./charts";
import { ModelDot } from "./chrome";
import { ComparePatternDefs, SeriesSwatch } from "./compare-patterns";
import { useVersion, VersionSelect } from "./version";

const MIN = 2;
const MAX = COMPARE_MAX;

function Delta({ locale, a, b }: { locale: Locale; a: number | undefined; b: number | undefined }) {
  if (a === undefined || b === undefined) return <span className="text-faint">–</span>;
  const d = (b - a) * 100;
  const cls = Math.abs(d) < 0.05 ? "text-muted" : d > 0 ? "text-good" : "text-bad";
  return (
    <span className={`tabular-nums ${cls}`}>
      {d > 0 ? "+" : d < 0 ? "−" : "±"}
      {fmt(locale).num(Math.abs(d), 1)}
    </span>
  );
}

export function Compare({ locale, versions }: { locale: Locale; versions: VersionData[] }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const [data, setVersion] = useVersion(versions);
  const rows = data?.rows ?? [];
  const track = useAnalytics();
  const [picked, setPicked] = useState<string[]>(() => defaultCompareSelection(rows));

  // Keep the selection valid when the version changes; read ?m= once on mount.
  useEffect(() => {
    const all = data?.rows ?? [];
    const ids = new Set(all.map((r) => r.id));
    const fromUrl = [
      ...new Set((new URLSearchParams(window.location.search).get("m") ?? "").split(",")),
    ]
      .filter((id) => ids.has(id))
      .slice(0, MAX);
    setPicked((p) => {
      if (fromUrl.length >= MIN) return fromUrl;
      const kept = p.filter((id) => ids.has(id));
      return kept.length >= MIN ? kept : defaultCompareSelection(all);
    });
  }, [data]);

  if (!data) return <p className="text-muted">{t.common.noResults}</p>;

  const selected = picked
    .map((id) => rows.find((r) => r.id === id))
    .filter((r): r is ModelRow => !!r);
  const toggle = (id: string) => {
    const next = picked.includes(id)
      ? picked.length > MIN
        ? picked.filter((x) => x !== id)
        : picked
      : picked.length < MAX
        ? [...picked, id]
        : picked;
    if (next === picked) return;
    setPicked(next);
    const url = new URL(window.location.href);
    url.searchParams.set("m", next.join(","));
    window.history.replaceState(null, "", url);
    track("CompareModels", {
      props: { models: [...next].sort().join(","), count: String(next.length) },
    });
  };
  const base = selected[0];
  // Colour and pattern follow the position in the selection, never the model's colorSlot, so
  // the selected models can't share a colour (the per-model palette wraps after 8 models).
  const style = assignCompareSeries(selected.map((r) => r.id));
  const seriesOf = (r: ModelRow): CompareSeries => {
    const s = style.get(r.id);
    if (!s) throw new Error(`${r.id} is not in the compare selection`);
    return s;
  };
  const bar = (r: ModelRow) => {
    const s = seriesOf(r);
    return { color: s.color, pattern: comparePatternId(s.pattern) };
  };
  const legend = selected.map((r) => ({
    key: r.id,
    label: r.displayName,
    color: seriesOf(r).color,
    swatch: <SeriesSwatch series={seriesOf(r)} size={10} />,
  }));

  return (
    <div>
      <ComparePatternDefs />
      <div className="mb-6 rounded-lg border border-line bg-surface p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted">{t.compare.pick(MIN, MAX, selected.length)}</span>
          <VersionSelect
            locale={locale}
            versions={versions}
            value={data.version}
            onChange={setVersion}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {rows.map((r) => {
            const on = picked.includes(r.id);
            const disabled = (!on && picked.length >= MAX) || (on && picked.length <= MIN);
            return (
              <button
                key={r.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(r.id)}
                disabled={disabled && !on}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                  on
                    ? "border-fg/30 bg-surface-2 font-medium text-fg"
                    : "border-line text-muted hover:text-fg disabled:opacity-40"
                }`}
              >
                {on ? (
                  <SeriesSwatch series={seriesOf(r)} size={10} />
                ) : (
                  <ModelDot color="var(--line-strong)" />
                )}
                {r.displayName}
              </button>
            );
          })}
        </div>
      </div>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium">
            {t.compare.perTask} · {t.common.ci}
          </h2>
          <Legend items={legend} />
        </div>
        <GroupedBarChart
          locale={locale}
          title={t.compare.perTaskChart}
          groups={[
            {
              key: "overall",
              label: t.common.overall,
              values: selected.map((r) => ({
                key: r.id,
                label: r.displayName,
                value: r.overall.score,
                low: r.overall.ciLow,
                high: r.overall.ciHigh,
                ...bar(r),
              })),
            },
            ...data.tasks.map((task) => ({
              key: task,
              label: taskInfo(task, locale).short,
              values: selected.map((r) => {
                const m = r.tasks[task]?.metric;
                return {
                  key: r.id,
                  label: r.displayName,
                  value: m?.score ?? null,
                  low: m?.ciLow,
                  high: m?.ciHigh,
                  ...bar(r),
                };
              }),
            })),
          ]}
        />
      </section>

      {data.tasks.map((task) => {
        const cats = [
          ...new Set(selected.flatMap((r) => Object.keys(r.tasks[task]?.byCategory ?? {}))),
        ].sort();
        if (cats.length === 0) return null;
        return (
          <section key={task} className="mb-8 rounded-lg border border-line bg-surface p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-medium">
                <Link href={localePath(locale, `/tasks/${task}/`)} className="hover:underline">
                  {taskInfo(task, locale).name}
                </Link>{" "}
                <span className="font-normal text-muted">{t.compare.byCategory}</span>
              </h2>
              <Legend items={legend} />
            </div>
            <GroupedBarChart
              locale={locale}
              title={t.compare.byCategoryChart(taskInfo(task, locale).name)}
              groups={cats.map((c) => ({
                key: c,
                label: categoryLabel(c, locale),
                values: selected.map((r) => {
                  const m = r.tasks[task]?.byCategory[c];
                  return {
                    key: r.id,
                    label: r.displayName,
                    value: m?.score ?? null,
                    low: m?.ciLow,
                    high: m?.ciHigh,
                    ...bar(r),
                  };
                }),
              }))}
            />
          </section>
        );
      })}

      {base ? (
        <section className="mb-8">
          <h2 className="mb-1 text-sm font-medium">{t.compare.deltasTitle(base.displayName)}</h2>
          <p className="mb-3 text-xs text-muted">{t.compare.deltasNote}</p>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t.compare.metric}
                  </th>
                  {selected.map((r) => (
                    <th key={r.id} scope="col" className="px-3 py-2 text-right font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <SeriesSwatch series={seriesOf(r)} size={10} />
                        {r.displayName}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    key: "overall",
                    label: t.common.overall,
                    get: (r: ModelRow) => r.overall.score,
                    strong: true,
                  },
                  ...data.tasks.flatMap((task) => [
                    {
                      key: task,
                      label: taskInfo(task, locale).name,
                      get: (r: ModelRow) => r.tasks[task]?.metric.score,
                      strong: true,
                    },
                    ...[
                      ...new Set(
                        selected.flatMap((r) => Object.keys(r.tasks[task]?.byCategory ?? {})),
                      ),
                    ]
                      .sort()
                      .map((c) => ({
                        key: `${task}:${c}`,
                        label: categoryLabel(c, locale),
                        get: (r: ModelRow) => r.tasks[task]?.byCategory[c]?.score,
                        strong: false,
                      })),
                  ]),
                ].map((m) => (
                  <tr key={m.key} className="border-b border-line last:border-0">
                    <th
                      scope="row"
                      className={`px-3 py-1.5 text-left ${m.strong ? "font-medium" : "pl-6 font-normal text-muted"}`}
                    >
                      {m.label}
                    </th>
                    {selected.map((r, i) => (
                      <td key={r.id} className="px-3 py-1.5 text-right tabular-nums">
                        <span className={m.strong ? "font-medium" : ""}>{f.pct(m.get(r))}</span>
                        {i > 0 ? (
                          <span className="ml-2 inline-block w-12 text-xs">
                            <Delta locale={locale} a={m.get(base)} b={m.get(r)} />
                          </span>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
