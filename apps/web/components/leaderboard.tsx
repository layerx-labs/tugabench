"use client";

import { type ReactNode, useMemo, useState } from "react";
import { ModelLink } from "@/components/tracking";
import { useAnalytics } from "@/lib/analytics";
import { fmt, seriesColor } from "@/lib/format";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { taskInfo } from "@/lib/tasks";
import type { ModelRow, VersionData } from "@/lib/types";
import { CiBar, HBarChart } from "./charts";
import { DraftNote, ModelDot, OpenWeightsBadge } from "./chrome";
import { Rich } from "./rich";
import { useVersion, VersionSelect } from "./version";

type SortKey = "score" | "name" | "cost" | "latency" | "ptbr" | `task:${string}`;

function scoreOf(row: ModelRow, rankBy: string) {
  return rankBy === "overall" ? row.overall : row.tasks[rankBy]?.metric;
}

function sortValue(row: ModelRow, key: SortKey, rankBy: string): number | string | null {
  if (key === "score") return scoreOf(row, rankBy)?.score ?? null;
  if (key === "name") return row.displayName.toLowerCase();
  if (key === "cost") return row.costUsd;
  if (key === "latency") return row.latencyP50Ms;
  if (key === "ptbr") return row.ptbr?.per10k ?? null;
  return row.tasks[key.slice(5)]?.metric.score ?? null;
}

function SortTh({
  k,
  children,
  className = "",
  sort,
  onSort,
}: {
  k: SortKey;
  children: ReactNode;
  className?: string;
  sort: { key: SortKey; dir: 1 | -1 };
  onSort: (k: SortKey) => void;
}) {
  const active = sort.key === k;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
      className={`whitespace-nowrap px-3 py-2 font-medium ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(k)}
        className={`inline-flex items-center gap-1 hover:text-fg ${active ? "text-fg" : ""}`}
      >
        {children}
        <span aria-hidden="true" className="text-[10px] text-faint">
          {active ? (sort.dir === 1 ? "▲" : "▼") : "↕"}
        </span>
      </button>
    </th>
  );
}

export function Leaderboard({ locale, versions }: { locale: Locale; versions: VersionData[] }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const [data, setVersion] = useVersion(versions);
  const [rankBy, setRankBy] = useState("overall");
  const track = useAnalytics();
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "score", dir: -1 });

  const tasks = data?.tasks ?? [];
  const effectiveRankBy = rankBy === "overall" || tasks.includes(rankBy) ? rankBy : "overall";

  const filtered = useMemo(
    () => (data?.rows ?? []).filter((r) => !openOnly || r.openWeights),
    [data, openOnly],
  );
  const ranked = useMemo(
    () =>
      [...filtered].sort(
        (a, b) =>
          (scoreOf(b, effectiveRankBy)?.score ?? -1) - (scoreOf(a, effectiveRankBy)?.score ?? -1),
      ),
    [filtered, effectiveRankBy],
  );
  const rankOf = new Map(ranked.map((r, i) => [r.id, i + 1]));
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const va = sortValue(a, sort.key, effectiveRankBy);
      const vb = sortValue(b, sort.key, effectiveRankBy);
      if (va === null && vb === null) return 0;
      if (va === null) return 1;
      if (vb === null) return -1;
      if (typeof va === "string" || typeof vb === "string")
        return String(va).localeCompare(String(vb)) * sort.dir;
      return (va - vb) * sort.dir;
    });
  }, [filtered, sort, effectiveRankBy]);

  if (!data) return <p className="text-muted">{t.common.noResults}</p>;

  const toggleSort = (key: SortKey) => {
    track("LeaderboardSort", { props: { column: key } });
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 1 ? -1 : 1 }
        : {
            key,
            dir: key === "name" || key === "cost" || key === "latency" || key === "ptbr" ? 1 : -1,
          },
    );
  };

  const rankLabel =
    effectiveRankBy === "overall" ? t.common.overall : taskInfo(effectiveRankBy, locale).name;
  const anyDrafts = data.rows.some((r) => r.includesDrafts);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-line bg-surface px-3 py-2">
        <VersionSelect
          locale={locale}
          versions={versions}
          value={data.version}
          onChange={setVersion}
        />
        <label className="flex items-center gap-2 text-xs text-muted">
          {t.leaderboard.filterTask}
          <select
            className="rounded border border-line bg-surface px-2 py-1 text-xs text-fg"
            value={effectiveRankBy}
            onChange={(e) => {
              setRankBy(e.target.value);
              track("LeaderboardRankBy", { props: { task: e.target.value } });
              setSort({ key: "score", dir: -1 });
            }}
          >
            <option value="overall">{t.common.overall}</option>
            {tasks.map((task) => (
              <option key={task} value={task}>
                {taskInfo(task, locale).name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={openOnly}
            onChange={(e) => {
              setOpenOnly(e.target.checked);
              track("LeaderboardOpenWeightsOnly", { props: { enabled: String(e.target.checked) } });
            }}
            className="accent-[var(--accent)]"
          />
          {t.leaderboard.onlyOpen}
        </label>
        {anyDrafts ? <DraftNote locale={locale} /> : null}
      </div>

      <section className="mb-8 rounded-lg border border-line bg-surface p-4">
        <h2 className="mb-2 text-sm font-medium">
          {rankLabel} <span className="font-normal text-muted">· {t.common.ci}</span>
        </h2>
        <HBarChart
          locale={locale}
          title={t.leaderboard.chartTitle(rankLabel)}
          data={ranked.flatMap((r) => {
            const m = scoreOf(r, effectiveRankBy);
            return m
              ? [
                  {
                    key: r.id,
                    label: r.displayName,
                    value: m.score,
                    low: m.ciLow,
                    high: m.ciHigh,
                    color: seriesColor(r.colorSlot),
                  },
                ]
              : [];
          })}
        />
      </section>

      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
            <tr>
              <th scope="col" className="w-10 px-3 py-2 text-right font-medium">
                {t.common.rankHeader}
              </th>
              <SortTh sort={sort} onSort={toggleSort} k="name">
                {t.common.model}
              </SortTh>
              <SortTh sort={sort} onSort={toggleSort} k="score">
                {rankLabel} <span className="font-normal">± {t.common.ciShort}</span>
              </SortTh>
              {tasks.map((task) => (
                <SortTh
                  sort={sort}
                  onSort={toggleSort}
                  key={task}
                  k={`task:${task}`}
                  className="text-right"
                >
                  <span title={taskInfo(task, locale).name}>{taskInfo(task, locale).short}</span>
                </SortTh>
              ))}
              <SortTh sort={sort} onSort={toggleSort} k="cost" className="text-right">
                {t.common.cost}
              </SortTh>
              <SortTh sort={sort} onSort={toggleSort} k="latency" className="text-right">
                {t.common.latency}
              </SortTh>
              <SortTh sort={sort} onSort={toggleSort} k="ptbr" className="text-right">
                <span title={t.common.ptbrHeaderTitle}>{t.common.ptbr}</span>
              </SortTh>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const m = scoreOf(r, effectiveRankBy);
              return (
                <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="px-3 py-2 text-right tabular-nums text-muted">
                    {rankOf.get(r.id)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <ModelDot color={seriesColor(r.colorSlot)} />
                      <ModelLink
                        model={r.id}
                        from="leaderboard"
                        href={localePath(locale, `/models/${r.slug}/`)}
                        className="font-medium hover:underline"
                      >
                        {r.displayName}
                      </ModelLink>
                      {r.openWeights ? <OpenWeightsBadge locale={locale} /> : null}
                    </div>
                    <div className="pl-[18px] text-xs text-muted">{r.provider}</div>
                  </td>
                  <td className="px-3 py-2">
                    {m ? (
                      <div className="flex items-center gap-3">
                        <span className="w-24 whitespace-nowrap tabular-nums">
                          <span className="font-medium">{f.pct(m.score)}</span>{" "}
                          <span className="text-xs text-muted">{f.ciHalf(m.ciLow, m.ciHigh)}</span>
                        </span>
                        <CiBar
                          score={m.score}
                          low={m.ciLow}
                          high={m.ciHigh}
                          color={seriesColor(r.colorSlot)}
                        />
                      </div>
                    ) : (
                      "–"
                    )}
                  </td>
                  {tasks.map((task) => {
                    const cell = r.tasks[task];
                    return (
                      <td
                        key={task}
                        className={`px-3 py-2 text-right tabular-nums ${task === effectiveRankBy ? "font-medium" : ""}`}
                        title={
                          cell
                            ? t.common.cellTitle(
                                taskInfo(task, locale).name,
                                f.pct(cell.metric.score),
                                f.pct(cell.metric.ciLow),
                                f.pct(cell.metric.ciHigh),
                                cell.metric.n,
                              )
                            : undefined
                        }
                      >
                        {cell ? f.pct(cell.metric.score) : "–"}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-right tabular-nums">{f.usd(r.costUsd)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{f.seconds(r.latencyP50Ms)}</td>
                  <td
                    className="px-3 py-2 text-right tabular-nums"
                    title={
                      r.ptbr
                        ? t.common.ptbrTitle(
                            r.ptbr.markers,
                            f.int(r.ptbr.words),
                            r.ptbr.answersWithMarkers,
                            r.ptbr.answers,
                          )
                        : undefined
                    }
                  >
                    {r.ptbr ? f.num(r.ptbr.per10k, 1) : "–"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        <Rich
          code="mono"
          text={t.leaderboard.footnote(data.version, String(data.rows[0]?.epochs ?? "?"))}
        />
      </p>
    </div>
  );
}
