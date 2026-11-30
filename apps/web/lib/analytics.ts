"use client";

import { usePlausible } from "next-plausible";

/**
 * Typed custom events for Plausible (self-hosted, same setup as the other LayerX sites).
 * Prop values must be strings. Page views, outbound links and file downloads are tracked
 * automatically by the script.
 *
 *   const track = useAnalytics();
 *   track("CompareModels", { props: { models: "a,b" } });
 */
export type PlausibleEvents = {
  /** Compare page selection changed; `models` is the sorted, comma-separated model ids. */
  CompareModels: { models: string; count: string };
  /** Leaderboard ranked by a task (or "overall"). */
  LeaderboardRankBy: { task: string };
  LeaderboardOpenWeightsOnly: { enabled: string };
  /** Leaderboard column sort. */
  LeaderboardSort: { column: string };
  /** Benchmark version switched on any page. */
  VersionChanged: { version: string };
  /** Question explorer filtered by category, or searched (the query text is not sent). */
  QuestionsFiltered: { task: string; category: string };
  QuestionsSearched: { task: string };
};

export function useAnalytics() {
  return usePlausible<PlausibleEvents>();
}
