import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, ModelDot, PageHeader, Section } from "@/components/chrome";
import { ScorerDetails } from "@/components/scorer-details";
import { ModelLink } from "@/components/tracking";
import { getLatestVersion, getQuestions, getRuns, getTaskItems } from "@/lib/data";
import { fmt, seriesColor } from "@/lib/format";
import { getMessages, HTML_LANG, type Locale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { categoryLabel, taskInfo } from "@/lib/tasks";

export function itemStaticParams() {
  const v = getLatestVersion();
  if (!v) return [];
  return v.tasks.flatMap((task) =>
    getTaskItems(v.version, task).map((i) => ({ task, item: i.itemId })),
  );
}

export function itemMetadata(locale: Locale, task: string, item: string): Metadata {
  const t = getMessages(locale);
  const name = taskInfo(task, locale).name;
  return pageMetadata(locale, `/tasks/${task}/${item}/`, {
    title: t.item.metaTitle(item, name),
    description: t.item.metaDescription(item, name),
  });
}

function scoreClass(s: number | null): string {
  if (s === null) return "text-faint";
  if (s >= 0.75) return "text-good";
  if (s < 0.4) return "text-bad";
  return "text-fg";
}

export function ItemPage({ locale, task, item }: { locale: Locale; task: string; item: string }) {
  const t = getMessages(locale);
  const f = fmt(locale);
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
  const itemHref = (id: string) => localePath(locale, `/tasks/${task}/${id}/`);

  return (
    <>
      <PageHeader
        kicker={
          <Link href={localePath(locale, `/tasks/${task}/`)} className="hover:underline">
            ← {taskInfo(task, locale).name}
          </Link>
        }
        title={<span className="font-mono">{item}</span>}
      >
        <p>
          {categoryLabel(any.category, locale)} · {isTest ? t.item.testSplit : t.item.devSplit} ·
          benchmark <span className="font-mono">{version.version}</span>
        </p>
      </PageHeader>

      <Section title={t.item.question}>
        <Card>
          {question?.input ? (
            <p lang="pt-PT" className="whitespace-pre-line text-base">
              {question.input}
            </p>
          ) : (
            <p className="text-sm text-muted">{isTest ? t.item.testHidden : t.item.notFound}</p>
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
                    {correct ? (
                      <span lang={HTML_LANG[locale]} className="ml-auto text-xs text-accent">
                        {t.item.answer}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          ) : question?.answer ? (
            <p className="mt-3 text-sm">
              <span className="text-muted">{t.item.reference} </span>
              <span lang="pt-PT" className="font-medium">
                {question.answer}
              </span>
              {question.acceptable?.length ? (
                <span className="text-muted">
                  {" "}
                  {t.item.alsoAccepted(question.acceptable.join(", "))}
                </span>
              ) : null}
            </p>
          ) : null}
          {question?.rubric ? (
            <div className="mt-3">
              <div className="mb-1 text-xs font-medium text-muted">{t.item.rubric}</div>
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
              {t.item.source}: {question.source} · {question.licence}
              {question.asOf ? ` · ${t.item.asOf(question.asOf)}` : ""}
              {question.status === "draft" ? ` · ${t.item.draft}` : ""}
            </p>
          ) : null}
          {question?.notes && /terceiros/i.test(question.licence ?? "") ? (
            <p className="mt-1 text-xs text-faint">
              {t.item.excerpts}: {question.notes}
            </p>
          ) : null}
        </Card>
      </Section>

      <Section
        title={t.item.answers}
        description={t.item.answersNote(String(version.rows[0]?.epochs ?? t.item.severalEpochs))}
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
                    <ModelLink
                      model={run.model.id}
                      from="question"
                      href={localePath(locale, `/models/${row?.slug ?? ""}/`)}
                      className="font-medium hover:underline"
                    >
                      {run.model.displayName}
                    </ModelLink>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-muted">
                    <span>
                      {t.item.epochs}{" "}
                      {epochs.map((e) => (
                        <span
                          key={e.epoch}
                          className={`ml-1 inline-block min-w-8 rounded border border-line px-1 text-center tabular-nums ${scoreClass(e.score)}`}
                          title={e.error ?? t.item.epoch(e.epoch + 1)}
                        >
                          {e.score === null ? t.item.error : f.pct(e.score, 0)}
                        </span>
                      ))}
                    </span>
                    <span>
                      {t.item.mean}{" "}
                      <span className={`font-medium tabular-nums ${scoreClass(mean)}`}>
                        {f.pct(mean, 0)}
                      </span>
                    </span>
                  </span>
                </div>
                {first ? <EpochBody locale={locale} e={first} /> : null}
                {others.length > 0 ? (
                  <details className="mt-3 border-t border-line pt-2">
                    <summary className="cursor-pointer text-xs text-muted hover:text-fg">
                      {t.item.otherEpochs(others.length)}
                    </summary>
                    <div className="mt-2 space-y-4">
                      {others.map((e) => (
                        <div key={e.epoch}>
                          <div className="mb-1 text-xs font-medium text-muted">
                            {t.item.epoch(e.epoch + 1)}
                          </div>
                          <EpochBody locale={locale} e={e} />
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
        <nav className="flex justify-between text-sm" aria-label={t.item.nav}>
          {prev ? (
            <Link href={itemHref(prev.itemId)} className="text-accent hover:underline">
              ← {prev.itemId}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={itemHref(next.itemId)} className="text-accent hover:underline">
              {next.itemId} →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

function EpochBody({
  locale,
  e,
}: {
  locale: Locale;
  e: {
    output: string | null;
    error: string | null;
    details: Record<string, unknown>;
    latencyMs: number | null;
    usage: { outputTokens: number };
  };
}) {
  const t = getMessages(locale);
  const f = fmt(locale);
  if (e.error) {
    return (
      <p className="text-sm text-bad">
        {t.item.requestFailed} {e.error}
      </p>
    );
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
          {t.item.outputTokens(f.int(e.usage.outputTokens))} · {f.seconds(e.latencyMs)}
        </p>
      </div>
      <ScorerDetails locale={locale} details={e.details} />
    </div>
  );
}
