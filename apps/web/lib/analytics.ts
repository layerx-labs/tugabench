"use client";

import { usePlausible } from "next-plausible";

/**
 * Typed custom events for Plausible (self-hosted, same setup as the other LayerX sites).
 * Prop values must be strings. Page views (with `locale` and `version` properties), outbound
 * links and file downloads are tracked automatically by the script.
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
  /** PT | EN switcher used. */
  LanguageSwitched: { from: string; to: string };
  /** A model page opened from a list; `from` is where the link was. */
  ModelOpened: { model: string; from: string };
  /** Navbar link used; `item` is the page key (or "layerx"), `location` is "navbar" or "mobile_menu". */
  NavClicked: { item: string; location: string };
  /** Navbar logo's right-click menu: "opened", "copied_white", "copied_dark", "brand_kit", "layerx". */
  LogoMenu: { action: string };
  /** Footer column link used; `item` is the page key or the LayerX link ("website", "about", ...). */
  FooterLinkClicked: { item: string };
  /** Footer social icon used: "x", "linkedin", "github" or "discord". */
  SocialClicked: { platform: string };
  /** Page not found; Plausible's recommended name for 404 tracking. */
  "404": { path: string };
};

export function useAnalytics() {
  return usePlausible<PlausibleEvents>();
}
