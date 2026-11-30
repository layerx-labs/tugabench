import type { Metadata } from "next";
import { PageHeader } from "@/components/chrome";
import { Compare } from "@/components/compare";
import { getVersions } from "@/lib/data";

export const metadata: Metadata = { title: "Compare" };

export default function ComparePage() {
  return (
    <>
      <PageHeader title="Compare models">
        Side by side per task and per category, with deltas against the first model you pick.
      </PageHeader>
      <Compare versions={getVersions()} />
    </>
  );
}
