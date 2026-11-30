import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/chrome";
import { getLatestVersion } from "@/lib/data";
import { pct } from "@/lib/format";
import { SCORERS, TASKS, taskInfo } from "@/lib/tasks";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  const latest = getLatestVersion();
  const ids = latest?.tasks.length ? latest.tasks : TASKS.map((t) => t.id);
  return (
    <>
      <PageHeader title="Tasks">
        Each task targets a different side of European Portuguese competence. Open a task for its
        ranking, category breakdown and the public questions with every model&apos;s answer.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {ids.map((id) => {
          const info = taskInfo(id);
          const best = latest?.rows
            .filter((r) => r.tasks[id])
            .sort((a, b) => (b.tasks[id]?.metric.score ?? 0) - (a.tasks[id]?.metric.score ?? 0))[0];
          return (
            <Link key={id} href={`/tasks/${id}/`} className="group">
              <Card className="h-full transition-colors group-hover:border-line-strong">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold group-hover:underline">{info.name}</h2>
                  <span className="font-mono text-xs text-muted">{id}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{info.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span>Scorer: {info.scorers.map((s) => SCORERS[s].name).join(", ") || "–"}</span>
                  {best ? (
                    <span>
                      Top: <span className="text-fg">{best.displayName}</span>{" "}
                      {pct(best.tasks[id]?.metric.score)}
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
