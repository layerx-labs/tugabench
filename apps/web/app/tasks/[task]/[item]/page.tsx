import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, ModelDot, PageHeader, Section } from "@/components/chrome";
import { ScorerDetails } from "@/components/scorer-details";
import { getLatestVersion, getQuestions, getRuns, getTaskItems } from "@/lib/data";
import { pct, seconds, seriesColor } from "@/lib/format";
import { t } from "@/lib/i18n";
import { categoryLabel, taskInfo } from "@/lib/tasks";

export const dynamicParams = false;

export function generateStaticParams() {
  const v = getLatestVersion();
  if (!v) return [];
  return v.tasks.flatMap((task) =>
    getTaskItems(v.version, task).map((i) => ({ task, item: i.itemId })),
  );
}

type Props = { params: Promise<{ task: string; item: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { task, item } = await params;
  return { title: `${item} · ${taskInfo(task).name}` };
}

function scoreClass(s: number | null): string {
  if (s === null) return "text-faint";
  if (s >= 0.75) return "text-good";
  if (s < 0.4) return "text-bad";
  return "text-fg";
}

export default async function ItemPage({ params }: Props) {
  const { task, item } = await params;
  const version = getLatestVersion();
  if (!version) notFound();
  const runs = getRuns(version.version);
  const results = runs.map((run) => ({
    run,
    row: version.rows.find((r) => r.id === run.model.id),
    epochs: run.items
      .filter((i) => i.task === task && i.itemId === item)
      .sort((a, b) => a.epoch - b.epoch),
  }));
  const any = results.find((r) => r.epochs.length > 0)?.epochs[0];
  if (!any) notFound();
  const isTest = any.split === "test";
  const question = getQuestions(task).get(item);
  const ordered = results
    .filter((r) => r.epochs.length > 0)
    .map((r) => {
      const scores = r.epochs.map((e) => e.score).filter((s): s is number => s !== null);
      return {
        ...r,
        mean: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
      };
    })
    .sort((a, b) => (b.mean ?? -1) - (a.mean ?? -1));
  const allItems = getTaskItems(version.version, task).filter((i) => i.split === "dev");
  const idx = allItems.findIndex((i) => i.itemId === item);
  const prev = idx > 0 ? allItems[idx - 1] : undefined;
  const next = idx >= 0 ? allItems[idx + 1] : undefined;

  return (
    <>
      <PageHeader
        kicker={
          <Link href={`/tasks/${task}/`} className="hover:underline">
            ← {taskInfo(task).name}
          </Link>
        }
        title={<span className="font-mono">{item}</span>}
      >
        <p>
          {categoryLabel(any.category)} · {isTest ? "held-out test split" : "public dev split"} ·
          benchmark <span className="font-mono">{version.version}</span>
        </p>
      </PageHeader>

      <Section title="Question">
        <Card>
          {question?.input ? (
            <p lang="pt-PT" className="whitespace-pre-line text-base">
              {question.input}
            </p>
          ) : (
            <p className="text-sm text-muted">
              {isTest
                ? "This item belongs to the private test split; its text is not published."
                : "Question text not found in datasets/ for this item."}
            </p>
          )}
          {question?.choices ? (
            <ol className="mt-3 space-y-1 text-sm" lang="pt-PT">
              {question.choices.map((c, i) => {
                const letter = String.fromCharCode(65 + i);
                const correct = question.answer === letter;
                return (
                  <li
                    key={letter}
                    className={`flex gap-2 rounded px-2 py-1 ${correct ? "bg-accent-soft" : ""}`}
                  >
                    <span className="font-mono text-muted">{letter})</span>
                    <span className={correct ? "font-medium" : ""}>{c}</span>
                    {correct ? <span className="ml-auto text-xs text-accent">answer</span> : null}
                  </li>
                );
              })}
            </ol>
          ) : question?.answer ? (
            <p className="mt-3 text-sm">
              <span className="text-muted">Reference answer: </span>
              <span lang="pt-PT" className="font-medium">
                {question.answer}
              </span>
              {question.acceptable?.length ? (
                <span className="text-muted">
                  {" "}
                  (also accepted: {question.acceptable.join(", ")})
                </span>
              ) : null}
            </p>
          ) : null}
          {question?.rubric ? (
            <div className="mt-3">
              <div className="mb-1 text-xs font-medium text-muted">Rubric</div>
              <ul className="space-y-0.5 text-sm" lang="pt-PT">
                {question.rubric.map((c) => (
                  <li key={c.criterion} className="flex gap-3">
                    <span
                      className={`w-8 shrink-0 text-right tabular-nums ${c.points < 0 ? "text-bad" : "text-muted"}`}
                    >
                      {c.points > 0 ? `+${c.points}` : c.points}
                    </span>
                    {c.criterion}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {question?.source ? (
            <p className="mt-3 text-xs text-faint">
              Source: {question.source} · {question.licence}
              {question.asOf ? ` · as of ${question.asOf}` : ""}
              {question.status === "draft" ? " · draft" : ""}
            </p>
          ) : null}
        </Card>
      </Section>

      <Section
        title="Model answers"
        description={`Each model ran this item ${version.rows[0]?.epochs ?? "several"} times (epochs). Sorted by mean score.`}
      >
        <div className="space-y-4">
          {ordered.map(({ run, row, epochs, mean }) => {
            const color = row ? seriesColor(row.colorSlot) : "var(--fg)";
            const [first, ...others] = epochs;
            return (
              <Card key={run.model.id}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <ModelDot color={color} />
                    <Link
                      href={`/models/${row?.slug ?? ""}/`}
                      className="font-medium hover:underline"
                    >
                      {run.model.displayName}
                    </Link>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-muted">
                    <span>
                      Epochs:{" "}
                      {epochs.map((e) => (
                        <span
                          key={e.epoch}
                          className={`ml-1 inline-block min-w-8 rounded border border-line px-1 text-center tabular-nums ${scoreClass(e.score)}`}
                          title={e.error ?? `Epoch ${e.epoch + 1}`}
                        >
                          {e.score === null ? "err" : pct(e.score, 0)}
                        </span>
                      ))}
                    </span>
                    <span>
                      Mean{" "}
                      <span className={`font-semibold tabular-nums ${scoreClass(mean)}`}>
                        {pct(mean, 0)}
                      </span>
                    </span>
                  </span>
                </div>
                {first ? <EpochBody e={first} /> : null}
                {others.length > 0 ? (
                  <details className="mt-3 border-t border-line pt-2">
                    <summary className="cursor-pointer text-xs text-muted hover:text-fg">
                      Other epochs ({others.length})
                    </summary>
                    <div className="mt-2 space-y-4">
                      {others.map((e) => (
                        <div key={e.epoch}>
                          <div className="mb-1 text-xs font-medium text-muted">
                            Epoch {e.epoch + 1}
                          </div>
                          <EpochBody e={e} />
                        </div>
                      ))}
                    </div>
                  </details>
                ) : null}
              </Card>
            );
          })}
        </div>
      </Section>

      {!isTest ? (
        <nav className="flex justify-between text-sm" aria-label="Item navigation">
          {prev ? (
            <Link href={`/tasks/${task}/${prev.itemId}/`} className="text-accent hover:underline">
              ← {prev.itemId}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/tasks/${task}/${next.itemId}/`} className="text-accent hover:underline">
              {next.itemId} →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

function EpochBody({
  e,
}: {
  e: {
    output: string | null;
    error: string | null;
    details: Record<string, unknown>;
    latencyMs: number | null;
    usage: { outputTokens: number };
  };
}) {
  if (e.error) {
    return <p className="text-sm text-bad">Request failed: {e.error}</p>;
  }
  if (e.output === null) {
    return <p className="text-sm italic text-muted">{t.common.hidden}</p>;
  }
  return (
    <div className="grid gap-3 md:grid-cols-[1fr_minmax(0,0.9fr)]">
      <div>
        <p
          lang="pt-PT"
          className="whitespace-pre-line rounded bg-surface-2 p-3 text-sm leading-relaxed"
        >
          {e.output}
        </p>
        <p className="mt-1 text-[11px] text-faint">
          {e.usage.outputTokens} output tokens · {seconds(e.latencyMs)}
        </p>
      </div>
      <ScorerDetails details={e.details} />
    </div>
  );
}
