import { readFileSync } from "node:fs";
import { type Marker, makePtBrDetector, type PtBrDetector, PtBrMarkersFile } from "@tugabench/core";
import { judgeRubric } from "./rubric.ts";
import type { Scorer } from "./types.ts";

/** The PT-BR marker list lives in the dataset so native reviewers can edit it. */
export const PTBR_MARKERS_PATH = new URL(
  "../../../../datasets/pt-language/ptbr-markers.json",
  import.meta.url,
);

let detector: PtBrDetector | undefined;
export function ptbrDetector(): PtBrDetector {
  detector ??= makePtBrDetector(
    PtBrMarkersFile.parse(JSON.parse(readFileSync(PTBR_MARKERS_PATH, "utf8"))),
  );
  return detector;
}

export function detectPtBrMarkers(text: string): Marker[] {
  return ptbrDetector().detect(text);
}

/** 1 with no markers, minus 0.25 per marker, floored at 0. */
export function lexiconScore(markers: Marker[]): number {
  return Math.max(0, 1 - 0.25 * markers.length);
}

/** Weight of the code-based marker check in `ptpt-writing`; the rest is the judge rubric. */
export const MARKER_WEIGHT = 0.3;

export const ptptWriting: Scorer = async ({ item, output, judge }) => {
  const markers = detectPtBrMarkers(output);
  const lex = lexiconScore(markers);
  const r = await judgeRubric(judge, item.input, output, item.rubric ?? []);
  return {
    score: MARKER_WEIGHT * lex + (1 - MARKER_WEIGHT) * r.score,
    details: {
      markers,
      markersVersion: ptbrDetector().version,
      lexiconScore: lex,
      rubricScore: r.score,
      criteria: r.criteria,
    },
    judgeUsage: r.usage,
  };
};
