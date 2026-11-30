import { fmt } from "@/lib/format";
import { getMessages, type Locale } from "@/lib/i18n";

/**
 * Renders `ItemResult.details`, which is scorer-specific and loosely typed in the schema.
 * Known shapes get a proper view; anything else falls back to a JSON block.
 */

type Criterion = { criterion: string; points: number; met: boolean };

function isCriteria(x: unknown): x is Criterion[] {
  return (
    Array.isArray(x) &&
    x.every(
      (c) =>
        typeof c === "object" &&
        c !== null &&
        typeof (c as Criterion).criterion === "string" &&
        typeof (c as Criterion).met === "boolean",
    )
  );
}

function markerText(m: unknown): { kind?: string; text: string; hint?: string } {
  if (typeof m === "string") return { text: m };
  if (m && typeof m === "object") {
    const o = m as Record<string, unknown>;
    const text = String(o.text ?? o.match ?? o.marker ?? JSON.stringify(o));
    return {
      kind: typeof o.kind === "string" ? o.kind : undefined,
      text,
      hint: typeof o.hint === "string" ? o.hint : undefined,
    };
  }
  return { text: String(m) };
}

const GRADE_STYLE: Record<string, string> = {
  correct: "border-good/40 text-good",
  incorrect: "border-bad/40 text-bad",
  not_attempted: "border-line-strong text-muted",
};

const KNOWN = new Set([
  "grade",
  "extracted",
  "expected",
  "criteria",
  "rationale",
  "markers",
  "lexiconScore",
  "rubricScore",
  "truncated",
  "reasoningTokens",
]);

export function ScorerDetails({
  locale,
  details,
}: {
  locale: Locale;
  details: Record<string, unknown>;
}) {
  const t = getMessages(locale).scorer;
  const f = fmt(locale);
  const rest = Object.fromEntries(Object.entries(details).filter(([k]) => !KNOWN.has(k)));
  const grade = typeof details.grade === "string" ? details.grade : undefined;
  const markers = Array.isArray(details.markers) ? details.markers.map(markerText) : undefined;
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        {grade ? (
          <span
            className={`rounded border px-1.5 py-px text-xs font-medium ${GRADE_STYLE[grade] ?? "border-line text-muted"}`}
          >
            {(t.grades as Record<string, string | undefined>)[grade] ?? grade.replace(/_/g, " ")}
          </span>
        ) : null}
        {details.extracted !== undefined || details.expected !== undefined ? (
          <span className="text-xs text-muted">
            {t.extracted}{" "}
            <span className="font-mono text-fg">{String(details.extracted ?? "–")}</span> ·{" "}
            {t.expected}{" "}
            <span className="font-mono text-fg">{String(details.expected ?? "–")}</span>
          </span>
        ) : null}
        {typeof details.lexiconScore === "number" ? (
          <span className="text-xs text-muted">
            {t.lexicon}{" "}
            <span className="tabular-nums text-fg">{(details.lexiconScore * 100).toFixed(0)}</span>
          </span>
        ) : null}
        {details.truncated === true ? (
          <span
            className="rounded border border-bad/40 px-1.5 py-px text-xs font-medium text-bad"
            title={t.truncatedTitle}
          >
            {t.truncated}
          </span>
        ) : null}
        {typeof details.reasoningTokens === "number" ? (
          <span className="text-xs text-muted">
            {t.reasoning}{" "}
            <span className="tabular-nums text-fg">{f.int(details.reasoningTokens)}</span>{" "}
            {t.tokens}
          </span>
        ) : null}
        {typeof details.rubricScore === "number" ? (
          <span className="text-xs text-muted">
            {t.rubric}{" "}
            <span className="tabular-nums text-fg">{(details.rubricScore * 100).toFixed(0)}</span>
          </span>
        ) : null}
      </div>

      {markers ? (
        <div className="text-xs">
          <span className="text-muted">{t.markers} </span>
          {markers.length === 0 ? (
            <span className="text-good">{t.noMarkers}</span>
          ) : (
            <span className="inline-flex flex-wrap gap-1 align-middle">
              {markers.map((m, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: static list; the same marker can repeat
                  key={i}
                  className="rounded border border-bad/30 px-1.5 py-px text-bad"
                  title={m.kind}
                >
                  {m.kind ? <span className="text-muted">{m.kind}: </span> : null}
                  <span lang="pt-BR">{m.text}</span>
                  {m.hint ? <span className="text-muted"> → {m.hint}</span> : null}
                </span>
              ))}
            </span>
          )}
        </div>
      ) : null}

      {isCriteria(details.criteria) ? (
        <ul className="space-y-1">
          {details.criteria.map((c) => {
            const good = c.points > 0 ? c.met : !c.met;
            return (
              <li key={c.criterion} className="flex items-start gap-2 text-xs">
                <span
                  className={`mt-px w-4 shrink-0 text-center font-semibold ${good ? "text-good" : "text-bad"}`}
                >
                  <span aria-hidden="true">{c.met ? "✓" : "✗"}</span>
                  <span className="sr-only">{c.met ? t.met : t.notMet}</span>
                </span>
                <span lang="pt-PT" className={c.met ? "text-fg" : "text-muted"}>
                  {c.criterion}
                </span>
                <span
                  className={`ml-auto shrink-0 tabular-nums ${c.points < 0 ? "text-bad" : "text-muted"}`}
                >
                  {c.points > 0 ? `+${c.points}` : c.points}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}

      {typeof details.rationale === "string" ? (
        <p lang="pt-PT" className="text-xs italic text-muted">
          “{details.rationale}”
        </p>
      ) : null}

      {Object.keys(rest).length > 0 ? (
        <pre className="overflow-x-auto rounded bg-surface-2 p-2 font-mono text-[11px] text-muted">
          {JSON.stringify(rest, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
