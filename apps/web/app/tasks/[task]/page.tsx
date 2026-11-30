import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CiBar } from "@/components/charts";
import { Card, ModelDot, OpenWeightsBadge, PageHeader, Section } from "@/components/chrome";
import { QuestionExplorer } from "@/components/question-explorer";
import { getLatestVersion, getQuestions, getTaskItems } from "@/lib/data";
import { ciHalf, pct, seconds, seriesColor, usd } from "@/lib/format";
import { categoryLabel, SCORERS, taskInfo } from "@/lib/tasks";

export const dynamicParams = false;

export function generateStaticParams() {
  return (getLatestVersion()?.tasks ?? []).map((task) => ({ task }));
}

type Props = { params: Promise<{ task: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { task } = await params;
  return { title: taskInfo(task).name };
}

/** Background tint for a 0..1 score: one hue (accent green), light to dark. */
function heat(score: number): string {
  return `color-mix(in oklab, var(--accent) ${Math.round(score * 40)}%, var(--surface))`;
}

export default async function TaskPage({ params }: Props) {
  const { task } = await params;
  const version = getLatestVersion();
  if (!version?.tasks.includes(task)) notFound();
  const info = taskInfo(task);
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
  const extraKeys = [...new Set(rows.flatMap((r) => Object.keys(r.tasks[task]?.extra ?? {})))];

  return (
    <>
      <PageHeader
        kicker={
          <Link href="/tasks/" className="hover:underline">
            ← Tasks
          </Link>
        }
        title={info.name}
      >
        <p>{info.description}</p>
        <p className="mt-1 font-mono text-xs">
          {task} · benchmark {version.version} · {items.length} items ({devItems.length} public dev,{" "}
          {testCount} held-out test)
        </p>
      </PageHeader>

      <Section title="How it is scored">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-sm text-muted">
              {info.scoring || "No scoring notes for this task."}
            </p>
          </Card>
          <Card>
            <ul className="space-y-2 text-sm">
              {info.scorers.map((s) => (
                <li key={s}>
                  <span className="font-medium">{SCORERS[s].name}</span>{" "}
                  <span className="font-mono text-xs text-muted">{s}</span>
                  <p className="text-muted">{SCORERS[s].summary}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      <Section title="Ranking">
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="w-10 px-3 py-2 text-right font-medium">
                  #
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Model
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Score ± CI
                </th>
                {extraKeys.map((k) => (
                  <th key={k} scope="col" className="px-3 py-2 text-right font-medium">
                    {k === "accuracyGivenAttempted"
                      ? "Acc. if attempted"
                      : k === "notAttempted"
                        ? "Not attempted"
                        : k.charAt(0).toUpperCase() + k.slice(1)}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Cost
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
                        <Link href={`/models/${r.slug}/`} className="font-medium hover:underline">
                          {r.displayName}
                        </Link>
                        {r.openWeights ? <OpenWeightsBadge /> : null}
                      </span>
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
                          color={seriesColor(r.colorSlot)}
                        />
                      </div>
                    </td>
                    {extraKeys.map((k) => (
                      <td key={k} className="px-3 py-2 text-right tabular-nums">
                        {pct(cell.extra[k])}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right tabular-nums">{usd(cell.costUsd)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {seconds(cell.latencyP50Ms)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {cats.length > 0 ? (
        <Section
          title="By category"
          description="Score per category (0–100). Darker is higher. Hover a cell for its 95% CI."
        >
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Model
                  </th>
                  {cats.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 text-right font-medium">
                      {categoryLabel(c)}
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
                            m ? `95% CI ${pct(m.ciLow)}–${pct(m.ciHigh)}, n=${m.n}` : undefined
                          }
                        >
                          {m ? pct(m.score) : "–"}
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

      <Section
        title="Question explorer"
        description={`Public dev-split items with every model's answer and grading. ${testCount > 0 ? `${testCount} held-out test items are scored but not shown.` : ""}`}
      >
        <QuestionExplorer
          task={task}
          items={devItems.map((i) => ({
            itemId: i.itemId,
            category: i.category,
            categoryLabel: categoryLabel(i.category),
            question: questions.get(i.itemId)?.input ?? null,
            meanScore: i.meanScore,
          }))}
        />
      </Section>
    </>
  );
}
