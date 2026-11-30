import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/chrome";
import { getLatestVersion } from "@/lib/data";
import { fmt } from "@/lib/format";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { scorerInfo, TASKS, taskInfo } from "@/lib/tasks";

export function tasksMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return pageMetadata(locale, "/tasks/", {
    title: t.tasksPage.title,
    description: t.tasksPage.metaDescription,
  });
}

export function TasksPage({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const f = fmt(locale);
  const latest = getLatestVersion();
  const ids = latest?.tasks.length ? latest.tasks : TASKS.map((x) => x.id);
  return (
    <>
      <PageHeader title={t.tasksPage.title}>{t.tasksPage.intro}</PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {ids.map((id) => {
          const info = taskInfo(id, locale);
          const best = latest?.rows
            .filter((r) => r.tasks[id])
            .sort((a, b) => (b.tasks[id]?.metric.score ?? 0) - (a.tasks[id]?.metric.score ?? 0))[0];
          return (
            <Link key={id} href={localePath(locale, `/tasks/${id}/`)} className="group">
              <Card className="h-full transition-colors group-hover:border-line-strong">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold group-hover:underline">{info.name}</h2>
                  <span className="font-mono text-xs text-muted">{id}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{info.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span>
                    {t.tasksPage.scorer}:{" "}
                    {info.scorers.map((s) => scorerInfo(s, locale).name).join(", ") || "–"}
                  </span>
                  {best ? (
                    <span>
                      {t.tasksPage.top}: <span className="text-fg">{best.displayName}</span>{" "}
                      {f.pct(best.tasks[id]?.metric.score)}
                    </span>
                  ) : null}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
