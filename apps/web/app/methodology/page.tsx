import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { getLatestVersion } from "@/lib/data";
import { SCORERS, TASKS } from "@/lib/tasks";

export const metadata: Metadata = { title: "Methodology" };

export default function MethodologyPage() {
  const latest = getLatestVersion();
  const sample = latest?.rows[0];
  return (
    <>
      <PageHeader title="Methodology">
        How TugaBench is built and scored. The benchmark measures how well AI models handle{" "}
        <strong className="text-fg">European Portuguese (PT-PT)</strong> and{" "}
        <strong className="text-fg">Portugal-specific knowledge and tasks</strong>.
      </PageHeader>

      <div className="prose-tb max-w-3xl">
        <h2>Tasks</h2>
        <p>
          Version 1 has four tasks. Each item belongs to a category inside its task, used for the
          breakdowns on model and task pages.
        </p>
        <ul>
          {TASKS.map((t) => (
            <li key={t.id}>
              <Link href={`/tasks/${t.id}/`} className="text-accent hover:underline">
                <strong>{t.name}</strong>
              </Link>{" "}
              (<code>{t.id}</code>): {t.description}
            </li>
          ))}
        </ul>
        <p>
          A fifth task, <code>pt-support</code> (multi-turn customer-support conversations in the
          style of tau-bench), is planned for v2.
        </p>

        <h2>Scorers</h2>
        <p>
          Wherever possible items are scored by code. A judge model is only used where the answer is
          open-ended.
        </p>
        <ul>
          {Object.entries(SCORERS).map(([id, s]) => (
            <li key={id}>
              <strong>{s.name}</strong> (<code>{id}</code>): {s.summary}
            </li>
          ))}
        </ul>
        <p>
          Every item score is between 0 and 1. A task score is the mean of its item scores; the
          overall score is the mean of the task scores, so every task weighs the same regardless of
          how many items it has.
        </p>

        <h2>Judge</h2>
        <p>
          The judge model, judge prompt version, temperature and max tokens are fixed per benchmark
          version and written into every results file
          {sample?.judge ? (
            <>
              {" "}
              (currently <code>{sample.judge.model}</code>, prompt{" "}
              <code>{sample.judge.promptVersion}</code>)
            </>
          ) : null}
          . The judge also appears on the leaderboard and so grades its own answers on judged tasks;
          LLM judges can favour their own style, so read its scores on those tasks with that in
          mind. Agreement between the judge and human graders is measured on a sample and published.
        </p>

        <h2>Epochs and confidence intervals</h2>
        <p>
          Every item runs several times (<strong>epochs</strong>, 3 by default) to absorb sampling
          noise. Epoch scores are averaged per item first, so repeats do not make intervals look
          narrower than they are.
        </p>
        <p>
          Intervals are 95% <strong>percentile bootstrap</strong> intervals over items (2,000
          resamples with a fixed seed, so they are reproducible). When two models&apos; intervals
          overlap, the ranking between them is not conclusive. Small categories have wide intervals;
          read category breakdowns as indicative.
        </p>

        <h2>Public dev split and private test split</h2>
        <p>
          Each task has a public <strong>dev</strong> split, published with the questions, every
          model&apos;s answers and the grading, for transparency and reproduction. The official
          score also includes a private <strong>test</strong> split that is not in the public
          repository, to limit contamination. Test items keep their scores in published results, but
          their inputs and outputs are removed; the site shows them as “hidden (held-out split)”.
          Dataset files carry a canary string so they can be filtered from training data.
        </p>

        <h2>Versioning</h2>
        <p>
          Each results file records the benchmark version and a SHA-256 hash of the dataset items
          that were run. Scores from different benchmark versions are never mixed in one table; the
          site defaults to the newest version and offers a selector when older versions exist. When
          a model was run more than once on the same version, the most recent run is shown. Runs
          that include draft (not yet reviewed) items are marked as not official.
        </p>
        <p>
          Time-sensitive items (tax rates, deadlines, office holders) carry an “as of” date showing
          when the answer was checked.
        </p>

        <h2>Cost and latency</h2>
        <p>
          Cost is the model&apos;s token cost for one complete run (all tasks and epochs), as
          reported by the endpoint (or the list price per million tokens when it reports none);
          judge cost is reported separately. Self-hosted models have no per-token price and show
          n/a. Latency is the median time per request and depends on the endpoint used as much as on
          the model.
        </p>

        <h2>Licensing</h2>
        <p>
          Code is Apache-2.0. Data is CC-BY-4.0 where we own it; third-party sources are listed per
          item with their licence. Exames Nacionais items stay private until IAVE confirms reuse
          terms.
        </p>
      </div>
    </>
  );
}
