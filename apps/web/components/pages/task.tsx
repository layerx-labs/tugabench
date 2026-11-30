import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CiBar } from "@/components/charts";
import { Card, ModelDot, OpenWeightsBadge, PageHeader, Section } from "@/components/chrome";
import { QuestionExplorer } from "@/components/question-explorer";
import { ModelLink } from "@/components/tracking";
import { getLatestVersion, getQuestions, getTaskItems } from "@/lib/data";
import { fmt, seriesColor } from "@/lib/format";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { categoryLabel, scorerInfo, taskInfo } from "@/lib/tasks";

export function taskStaticParams() {
  return (getLatestVersion()?.tasks ?? []).map((task) => ({ task }));
}

export function taskMetadata(locale: Locale, task: string): Metadata {
  const name = taskInfo(task, locale).name;
  return pageMetadata(locale, `/tasks/${task}/`, {
    title: name,
    description: getMessages(locale).task.metaDescription(name),
  });
}

/** Background tint for a 0..1 score: one hue (the accent purple), faint to strong. */
function heat(score: number): string {
  return `color-mix(in oklab, var(--accent) ${Math.round(score * 40)}%, var(--surface))`;
}

/** Exam code → dataset category id, for the paper's subject label. */
const EXAM_CATEGORY: Record<string, string> = {
  "639": "portugues",
  "714": "filosofia",
  "623": "historia-a",
  "712": "economia-a",
  "635": "matematica-a",
  "702": "biologia-geologia",
  "715": "fisica-quimica-a",
  "719": "geografia-a",
  "724": "historia-cultura-artes",
};

/** Per-paper exam grades live in `extra` too, but on a 0–200 scale; they get their own table. */
const isExamExtra = (k: string) => k.startsWith("exam");

function extraLabel(locale: Locale, key: string): string {
  const e = (getMessages(locale).extras as Record<string, { short: string } | undefined>)[key];
  return e?.short ?? key.charAt(0).toUpperCase() + key.slice(1);
}

export function TaskPage({ locale, task }: { locale: Locale; task: string }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const version = getLatestVersion();
  if (!version?.tasks.includes(task)) notFound();
  const info = taskInfo(task, locale);
  const rows = version.rows
    .filter((r) => r.tasks[task])
    .sort((a, b) => (b.tasks[task]?.metric.score ?? 0) - (a.tasks[task]?.metric.score ?? 0));
  const cats = [
    ...new Set(rows.flatMap((r) => Object.keys(r.tasks[task]?.byCategory ?? {}))),
  ].sort();
  const items = getTaskItems(version.version, task);
  const questions = getQuestions(task);
  const devItems = items.filter((i) => i.split === "dev");
  const testCount = items.length - devItems.length;
  const allExtra = [...new Set(rows.flatMap((r) => Object.keys(r.tasks[task]?.extra ?? {})))];
  const extraKeys = allExtra.filter((k) => !isExamExtra(k));
  const examKeys = allExtra
    .filter((k) => k.startsWith("exam:"))
    .map((k) => k.slice("exam:".length))
    .sort((a, b) => {
      const [ca = "", ya = "", pa = ""] = a.split("-");
      const [cb = "", yb = "", pb = ""] = b.split("-");
      return Number(yb) - Number(ya) || ca.localeCompare(cb) || pa.localeCompare(pb);
    });

  return (
    <>
      <PageHeader
        kicker={
          <Link href={localePath(locale, "/tasks/")} className="hover:underline">
            ← {t.task.back}
          </Link>
        }
        title={info.name}
      >
        <p>{info.description}</p>
        <p className="mt-1 font-mono text-xs">
          {t.task.summary(task, version.version, items.length, devItems.length, testCount)}
        </p>
      </PageHeader>

      <Section title={t.task.howScored}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-sm text-muted">{info.scoring || t.task.noScoringNotes}</p>
          </Card>
          <Card>
            <ul className="space-y-2 text-sm">
              {info.scorers.map((s) => (
                <li key={s}>
                  <span className="font-medium">{scorerInfo(s, locale).name}</span>{" "}
                  <span className="font-mono text-xs text-muted">{s}</span>
                  <p className="text-muted">{scorerInfo(s, locale).summary}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      <Section title={t.task.ranking}>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="w-10 px-3 py-2 text-right font-medium">
                  {t.common.rankHeader}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.common.model}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t.common.scoreCi}
                </th>
                {extraKeys.map((k) => (
                  <th key={k} scope="col" className="px-3 py-2 text-right font-medium">
                    {extraLabel(locale, k)}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  {t.common.costShort}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  p50
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const cell = r.tasks[task];
                if (!cell) return null;
                return (
                  <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                    <td className="px-3 py-2 text-right tabular-nums text-muted">{i + 1}</td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <ModelDot color={seriesColor(r.colorSlot)} />
                        <ModelLink
                          model={r.id}
                          from="task"
                          href={localePath(locale, `/models/${r.slug}/`)}
                          className="font-medium hover:underline"
                        >
                          {r.displayName}
                        </ModelLink>
                        {r.openWeights ? <OpenWeightsBadge locale={locale} /> : null}
                      </span>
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
                          color={seriesColor(r.colorSlot)}
                        />
                      </div>
                    </td>
                    {extraKeys.map((k) => (
                      <td key={k} className="px-3 py-2 text-right tabular-nums">
                        {f.pct(cell.extra[k])}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right tabular-nums">{f.usd(cell.costUsd)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {f.seconds(cell.latencyP50Ms)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {cats.length > 0 ? (
        <Section title={t.common.byCategory} description={t.task.byCategoryNote}>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t.common.model}
                  </th>
                  {cats.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 text-right font-medium">
                      {categoryLabel(c, locale)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-1.5 text-left font-normal">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <ModelDot color={seriesColor(r.colorSlot)} />
                        {r.displayName}
                      </span>
                    </th>
                    {cats.map((c) => {
                      const m = r.tasks[task]?.byCategory[c];
                      return (
                        <td
                          key={c}
                          className="px-3 py-1.5 text-right tabular-nums"
                          style={m ? { background: heat(m.score) } : undefined}
                          title={
                            m ? t.common.ciTitle(f.pct(m.ciLow), f.pct(m.ciHigh), m.n) : undefined
                          }
                        >
                          {m ? f.pct(m.score) : "–"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {examKeys.length > 0 ? (
        <Section title={t.task.examGrades} description={t.task.examGradesNote}>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    {t.task.examPaper}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">
                    {t.task.examCoverage}
                  </th>
                  {rows.map((r) => (
                    <th key={r.id} scope="col" className="px-3 py-2 text-right font-medium">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <ModelDot color={seriesColor(r.colorSlot)} />
                        {r.displayName}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {examKeys.map((key) => {
                  const [code = "", year = "", phase = ""] = key.split("-");
                  const coverage = rows
                    .map((r) => r.tasks[task]?.extra[`examCoverage:${key}`])
                    .find((x) => x !== undefined);
                  return (
                    <tr key={key} className="border-b border-line last:border-0">
                      <th
                        scope="row"
                        className="px-3 py-1.5 text-left font-normal whitespace-nowrap"
                      >
                        {categoryLabel(EXAM_CATEGORY[code] ?? code, locale)} ({code}),{" "}
                        {t.task.examPhase[phase] ?? phase} {year}
                      </th>
                      <td className="px-3 py-1.5 text-right tabular-nums text-muted">
                        {coverage === undefined ? "–" : `${Math.round(coverage)}/200`}
                      </td>
                      {rows.map((r) => {
                        const g = r.tasks[task]?.extra[`exam:${key}`];
                        return (
                          <td
                            key={r.id}
                            className="px-3 py-1.5 text-right tabular-nums"
                            style={g === undefined ? undefined : { background: heat(g / 200) }}
                          >
                            {g === undefined ? "–" : Math.round(g)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr className="border-t border-line-strong font-medium">
                  <th scope="row" className="px-3 py-1.5 text-left">
                    {t.task.examMean}
                  </th>
                  <td />
                  {rows.map((r) => {
                    const g = r.tasks[task]?.extra.examGradeMean;
                    return (
                      <td key={r.id} className="px-3 py-1.5 text-right tabular-nums">
                        {g === undefined ? "–" : Math.round(g)}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      <Section title={t.task.explorer} description={t.task.explorerNote(testCount)}>
        <QuestionExplorer
          locale={locale}
          task={task}
          items={devItems.map((i) => ({
            itemId: i.itemId,
            category: i.category,
            categoryLabel: categoryLabel(i.category, locale),
            question: questions.get(i.itemId)?.input ?? null,
            meanScore: i.meanScore,
          }))}
        />
      </Section>
    </>
  );
}
