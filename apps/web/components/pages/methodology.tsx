import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { Rich } from "@/components/rich";
import { getLatestVersion, getPtBrMarkers } from "@/lib/data";
import { getMessages, type Locale, localePath } from "@/lib/i18n";
import { REPO_URL } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { SCORER_IDS, scorerInfo, TASKS, taskInfo } from "@/lib/tasks";

export function methodologyMetadata(locale: Locale): Metadata {
  const t = getMessages(locale);
  return pageMetadata(locale, "/methodology/", {
    title: t.methodology.title,
    description: t.methodology.metaDescription,
  });
}

export function MethodologyPage({ locale }: { locale: Locale }) {
  const m = getMessages(locale).methodology;
  const sample = getLatestVersion()?.rows[0];
  const ptbr = getPtBrMarkers()?.file;
  return (
    <>
      <PageHeader title={m.title}>
        <Rich text={m.intro} />
      </PageHeader>

      <div className="prose-tb max-w-3xl">
        <h2>{m.tasksHeading}</h2>
        <p>{m.tasksIntro}</p>
        <ul>
          {TASKS.map(({ id }) => {
            const info = taskInfo(id, locale);
            return (
              <li key={id}>
                <Link
                  href={localePath(locale, `/tasks/${id}/`)}
                  className="text-accent hover:underline"
                >
                  <strong>{info.name}</strong>
                </Link>{" "}
                (<code>{id}</code>): {info.description}
              </li>
            );
          })}
        </ul>
        <p>
          <Rich text={m.tasksPlanned} />
        </p>

        <h2>{m.scorersHeading}</h2>
        <p>{m.scorersIntro}</p>
        <ul>
          {SCORER_IDS.map((id) => {
            const s = scorerInfo(id, locale);
            return (
              <li key={id}>
                <strong>{s.name}</strong> (<code>{id}</code>): {s.summary}
              </li>
            );
          })}
        </ul>
        <p>{m.aggregation}</p>

        <h2>{m.runHeading}</h2>
        <p>{m.runBody}</p>

        <h2>{m.sourcesHeading}</h2>
        <ul>
          {m.sourcesItems.map((line) => (
            <li key={line}>
              <Rich text={line} />
            </li>
          ))}
        </ul>
        <p>{m.reviewBody}</p>

        <h2>{m.examGradeHeading}</h2>
        <p>{m.examGradeBody}</p>

        <h2>{m.judgeHeading}</h2>
        <p>
          <Rich text={m.judgeBody(sample?.judge ?? null)} />
        </p>

        <h2>{m.epochsHeading}</h2>
        <p>
          <Rich text={m.epochsBody} />
        </p>
        <p>
          <Rich text={m.ciBody} />
        </p>

        <h2>{m.splitsHeading}</h2>
        <p>
          <Rich text={m.splitsBody} />
        </p>

        <h2>{m.versioningHeading}</h2>
        <p>{m.versioningBody}</p>
        <p>{m.asOfBody}</p>

        <h2>{m.costHeading}</h2>
        <p>{m.costBody}</p>

        {ptbr ? (
          <>
            <h2>{m.ptbrHeading}</h2>
            <p>
              <Rich
                text={m.ptbrBody(
                  ptbr.terms.length,
                  ptbr.patterns.length,
                  ptbr.excluded.length,
                  ptbr.version,
                )}
              />
            </p>
            <h3>{m.ptbrPatternsHeading}</h3>
            <ul>
              {ptbr.patterns.map((p) => (
                <li key={p.id}>
                  <strong>{p.label}</strong>: {p.description}
                </li>
              ))}
            </ul>
            <p>
              {m.ptbrFile}{" "}
              <a
                href={`${REPO_URL}/blob/master/datasets/pt-language/ptbr-markers.json`}
                className="text-accent hover:underline"
              >
                <code>datasets/pt-language/ptbr-markers.json</code>
              </a>
              .
            </p>
          </>
        ) : null}

        <h2>{m.licensingHeading}</h2>
        <p>{m.licensingBody}</p>
      </div>
    </>
  );
}
