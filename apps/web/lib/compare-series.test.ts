import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPARE_MAX, COMPARE_SERIES, compareSeries } from "./compare-series.ts";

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

  it("ignores the model's colorSlot: the pair that collided before now differs", () => {
    // Claude Fable 5.2 (slot 2) and GPT-6.2 Sol (slot 10) both wrapped to --series-2.
    const selection = ["anthropic/claude-fable-5.2", "openai/gpt-6.2-sol"];
    const [a, b] = selection.map((_, i) => compareSeries(i));
    expect(a?.color).not.toBe(b?.color);
  });

  it("rejects positions outside the selection", () => {
    expect(() => compareSeries(-1)).toThrow(RangeError);
    expect(() => compareSeries(COMPARE_MAX)).toThrow(RangeError);
  });
});
