import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  assignCompareSeries,
  COMPARE_MAX,
  COMPARE_SERIES,
  comparePatternId,
  compareSeries,
  defaultCompareSelection,
  FEATURED_COMPARE_MODEL,
} from "./compare-series.ts";
import { seriesColor } from "./format.ts";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

describe("compareSeries", () => {
  it("colours by position in the selection: blue, orange, pink, green", () => {
    expect([0, 1, 2, 3].map((i) => compareSeries(i).color)).toEqual([
      "var(--compare-1)",
      "var(--compare-2)",
      "var(--compare-3)",
      "var(--compare-4)",
    ]);
    const hex = (n: number) => css.match(new RegExp(`--compare-${n}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
    expect([1, 2, 3, 4].map(hex)).toEqual(["#5aa0f2", "#ef9a2c", "#e2669c", "#58c98a"]);
  });

  it("never gives two selected models the same colour or pattern", () => {
    expect(COMPARE_SERIES).toHaveLength(COMPARE_MAX);
    const picked = Array.from({ length: COMPARE_MAX }, (_, i) => compareSeries(i));
    expect(new Set(picked.map((s) => s.color)).size).toBe(COMPARE_MAX);
    expect(new Set(picked.map((s) => s.pattern)).size).toBe(COMPARE_MAX);
  });

  it("rejects positions outside the selection", () => {
    expect(() => compareSeries(-1)).toThrow(RangeError);
    expect(() => compareSeries(COMPARE_MAX)).toThrow(RangeError);
  });
});

describe("assignCompareSeries", () => {
  // Claude Fable 5.2 (slot 2) and GPT-6.2 Sol (slot 10): the per-model palette wraps them to
  // the same colour, which is the bug this replaces on the compare page.
  const fable = { id: "anthropic/claude-fable-5.2", colorSlot: 2 };
  const sol = { id: "openai/gpt-6.2-sol", colorSlot: 10 };
  const neon = { id: "google/gemini-4-neon", colorSlot: 5 };
  const mistral = { id: "mistralai/mistral-large-4-0", colorSlot: 11 };

  it("gives models whose colorSlots collide different colours", () => {
    expect(seriesColor(fable.colorSlot)).toBe(seriesColor(sol.colorSlot));
    const style = assignCompareSeries([sol.id, fable.id]);
    expect(style.get(sol.id)?.color).toBe("var(--compare-1)");
    expect(style.get(fable.id)?.color).toBe("var(--compare-2)");
  });

  it("follows the selection order, not the model", () => {
    const four = [sol, fable, neon, mistral].map((m) => m.id);
    const style = assignCompareSeries(four);
    expect(four.map((id) => style.get(id))).toEqual(COMPARE_SERIES);

    const reordered = assignCompareSeries([mistral.id, sol.id]);
    expect(reordered.get(mistral.id)).toEqual(compareSeries(0));
    expect(reordered.get(sol.id)).toEqual(compareSeries(1));
  });

  it("moves later models up when an earlier one is removed", () => {
    const style = assignCompareSeries([sol.id, neon.id, mistral.id]);
    expect(style.get(neon.id)).toEqual(compareSeries(1));
    expect(style.get(mistral.id)).toEqual(compareSeries(2));
  });

  it("does not let a repeated id take a slot", () => {
    const style = assignCompareSeries([sol.id, sol.id, fable.id]);
    expect(style.size).toBe(2);
    expect(style.get(sol.id)).toEqual(compareSeries(0));
    expect(style.get(fable.id)).toEqual(compareSeries(1));
  });

  it("refuses more than COMPARE_MAX models", () => {
    expect(() => assignCompareSeries(["a", "b", "c", "d", "e"])).toThrow(RangeError);
  });
});

describe("comparePatternId", () => {
  it("has no overlay for solid and a distinct id for each other pattern", () => {
    expect(comparePatternId("solid")).toBeUndefined();
    const ids = COMPARE_SERIES.slice(1).map((s) => comparePatternId(s.pattern));
    expect(new Set(ids).size).toBe(COMPARE_MAX - 1);
    expect(ids.every((id) => id?.startsWith("compare-pattern-"))).toBe(true);
  });
});

describe("defaultCompareSelection", () => {
  const rows = (...ids: string[]) => ids.map((id) => ({ id }));
  const A = FEATURED_COMPARE_MODEL;

  it("is the AMALIA model, the Portuguese one", () => {
    expect(A).toBe("layerx-labs/AMALIA-9B-0626-DPO-GGUF");
  });

  it("picks the top three plus the featured model", () => {
    expect(defaultCompareSelection(rows("a", "b", "c", "d", "e", A, "f"))).toEqual([
      "a",
      "b",
      "c",
      A,
    ]);
  });

  it("fills with the next model when the featured one is already in the top three", () => {
    expect(defaultCompareSelection(rows("a", A, "b", "c", "d"))).toEqual(["a", A, "b", "c"]);
  });

  it("falls back to the top three when the featured model has no result", () => {
    expect(defaultCompareSelection(rows("a", "b", "c", "d"))).toEqual(["a", "b", "c"]);
  });

  it("never picks more than COMPARE_MAX or more models than there are", () => {
    expect(defaultCompareSelection(rows("a", A))).toEqual(["a", A]);
    expect(defaultCompareSelection(rows())).toEqual([]);
    expect(defaultCompareSelection(rows("a", "b", "c", "d", "e", A)).length).toBe(COMPARE_MAX);
  });
});
