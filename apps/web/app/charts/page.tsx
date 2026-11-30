import type { Metadata } from "next";
import { ChartsView } from "@/components/charts-view";
import { PageHeader } from "@/components/chrome";
import { getVersions } from "@/lib/data";

export const metadata: Metadata = { title: "Charts" };

export default function ChartsPage() {
  return (
    <>
      <PageHeader title="Charts">
        Score against cost and latency, and per-task rankings. Whiskers are 95% confidence
        intervals.
      </PageHeader>
      <ChartsView versions={getVersions()} />
    </>
  );
}
