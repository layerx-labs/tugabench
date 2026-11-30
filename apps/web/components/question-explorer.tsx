"use client";

import Link from "next/link";
import { useState } from "react";
import { useAnalytics } from "@/lib/analytics";
import { getMessages, HTML_LANG, type Locale, localePath } from "@/lib/i18n";

export type ExplorerItem = {
  itemId: string;
  category: string;
  categoryLabel: string;
  question: string | null;
  meanScore: number | null;
};

export function QuestionExplorer({
  locale,
  task,
  items,
}: {
  locale: Locale;
  task: string;
  items: ExplorerItem[];
}) {
  const t = getMessages(locale);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const track = useAnalytics();
  const cats = [...new Map(items.map((i) => [i.category, i.categoryLabel])).entries()];
  const needle = q.trim().toLowerCase();
  const shown = items.filter(
    (i) =>
      (cat === "all" || i.category === cat) &&
      (!needle || i.itemId.includes(needle) || (i.question ?? "").toLowerCase().includes(needle)),
  );
  const itemHref = (itemId: string) => localePath(locale, `/tasks/${task}/${itemId}/`);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted">
          {t.common.category}
          <select
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              track("QuestionsFiltered", { props: { task, category: e.target.value } });
            }}
            className="rounded border border-line bg-surface px-2 py-1 text-xs text-fg"
          >
            <option value="all">{t.explorer.all}</option>
            {cats.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onBlur={() => {
            if (q.trim()) track("QuestionsSearched", { props: { task } });
          }}
          placeholder={t.explorer.searchPlaceholder}
          aria-label={t.explorer.search}
          className="w-full max-w-xs rounded border border-line bg-surface px-2 py-1 text-sm"
        />
        <span className="text-xs text-muted">{t.explorer.shown(shown.length, items.length)}</span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {t.explorer.item}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {t.common.category}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {t.explorer.question}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right font-medium"
                title={t.explorer.avgScoreTitle}
              >
                {t.explorer.avgScore}
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.itemId} className="border-b border-line last:border-0 hover:bg-surface-2">
                <td className="px-3 py-2 font-mono text-xs">
                  <Link href={itemHref(i.itemId)} className="text-accent hover:underline">
                    {i.itemId}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted">{i.categoryLabel}</td>
                <td lang="pt-PT" className="px-3 py-2">
                  <Link href={itemHref(i.itemId)} className="line-clamp-2 hover:underline">
                    {i.question ?? (
                      <span lang={HTML_LANG[locale]} className="text-faint">
                        {t.explorer.noText}
                      </span>
                    )}
                  </Link>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {i.meanScore === null ? "–" : (i.meanScore * 100).toFixed(0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
