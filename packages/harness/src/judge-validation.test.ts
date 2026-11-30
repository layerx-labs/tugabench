import { describe, expect, it } from "vitest";
import { agreement, cohensKappa, parseCsv, toCsv } from "./judge-validation.ts";

describe("judge validation", () => {
  it("round-trips CSV with commas, quotes and newlines", () => {
    const rows = [
      { a: 'diz "olá", adeus', b: "linha 1\nlinha 2" },
      { a: "", b: "x" },
    ];
    expect(parseCsv(toCsv(["a", "b"], rows))).toEqual(rows);
  });

  it("computes Cohen's kappa", () => {
    expect(
      cohensKappa([
        ["a", "a"],
        ["b", "b"],
      ]),
    ).toBe(1);
    // Agreement exactly at chance level.
    expect(
      cohensKappa([
        ["a", "a"],
        ["a", "b"],
        ["b", "a"],
        ["b", "b"],
      ]),
    ).toBe(0);
  });

  it("reports agreement per kind and ignores ungraded rows", () => {
    const key = [
      { rowId: "r1", ref: "", model: "m", judge: "met" },
      { rowId: "r2", ref: "", model: "m", judge: "not_met" },
      { rowId: "r3", ref: "", model: "m", judge: "correct" },
    ];
    const report = agreement(
      [
        { rowId: "r1", kind: "criterion", human: "met" },
        { rowId: "r2", kind: "criterion", human: "Met" },
        { rowId: "r3", kind: "simpleqa", human: "" },
      ],
      key,
    );
    expect(report).toHaveLength(1);
    expect(report[0]).toMatchObject({ kind: "criterion", n: 2, agreement: 0.5 });
    expect(report[0]?.disagreements).toEqual([{ rowId: "r2", human: "met", judge: "not_met" }]);
  });
});
