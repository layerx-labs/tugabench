import { readFileSync } from "node:fs";
import { PtBrMarkersFile } from "@tugabench/core";
import { describe, expect, it, vi } from "vitest";
import type { LoadedItem } from "../datasets.ts";
import { exact, extractLetter, finalAnswer, mcq, normalize } from "./match.ts";
import { detectPtBrMarkers, lexiconScore, PTBR_MARKERS_PATH, ptbrDetector } from "./ptpt.ts";
import { judgeRubric, rubricScore } from "./rubric.ts";
import { simpleqa } from "./simpleqa.ts";
import type { JudgeFn } from "./types.ts";

const item = (over: Partial<LoadedItem>): LoadedItem => ({
  id: "x",
  category: "c",
  input: "Pergunta?",
  scorer: "exact",
  source: "test",
  licence: "CC-BY-4.0",
  status: "reviewed",
  task: "t",
  split: "dev",
  ...over,
});

const fixedJudge =
  (text: string): JudgeFn =>
  async () => ({ text, usage: { inputTokens: 10, outputTokens: 5, costUsd: 0 } });

describe("normalize / finalAnswer", () => {
  it("strips accents, case, articles and punctuation", () => {
    expect(normalize("O Mondego.")).toBe("mondego");
    expect(normalize("  José   Saramago! ")).toBe("jose saramago");
  });
  it("keeps decimals and treats the PT decimal comma as a point", () => {
    expect(normalize("3,5")).toBe("3.5");
    expect(normalize("3.5")).toBe("3.5");
  });
  it("takes the last Resposta: line", () => {
    expect(finalAnswer("Resposta: 3\n...afinal\nResposta: **4**")).toBe("4");
    expect(finalAnswer("só texto")).toBe("só texto");
  });
});

describe("mcq", () => {
  it("extracts the letter from the final line", () => {
    expect(extractLetter("Penso que é a B.\nResposta: C", 4)).toBe("C");
    expect(extractLetter("Resposta: (b)", 4)).toBe("B");
    expect(extractLetter("Resposta: **D)** Tordesilhas", 4)).toBe("D");
    expect(extractLetter("A", 4)).toBe("A");
  });
  it("rejects letters outside the choices and unparseable output", () => {
    expect(extractLetter("Resposta: E", 4)).toBeNull();
    expect(extractLetter("Não sei", 4)).toBeNull();
  });
  it("scores 1 only for the expected letter", async () => {
    const it2 = item({ scorer: "mcq", choices: ["a", "b", "c"], answer: "B" });
    expect((await mcq({ item: it2, output: "Resposta: B", judge: null })).score).toBe(1);
    expect((await mcq({ item: it2, output: "Resposta: A", judge: null })).score).toBe(0);
  });
});

describe("exact", () => {
  it("accepts answer and acceptable variants after normalisation", async () => {
    const it2 = item({ answer: "4", acceptable: ["x = 4"] });
    expect((await exact({ item: it2, output: "Cálculo...\nResposta: 4", judge: null })).score).toBe(
      1,
    );
    expect((await exact({ item: it2, output: "Resposta: x = 4", judge: null })).score).toBe(1);
    expect((await exact({ item: it2, output: "Resposta: 5", judge: null })).score).toBe(0);
  });
});

describe("simpleqa", () => {
  it("maps judge grades to scores and keeps the grade in details", async () => {
    const it2 = item({ scorer: "simpleqa", answer: "Mondego" });
    const c = await simpleqa({ item: it2, output: "Mondego", judge: fixedJudge('{"grade":"A"}') });
    expect(c).toMatchObject({ score: 1, details: { grade: "correct" } });
    const n = await simpleqa({
      item: it2,
      output: "Não sei",
      judge: fixedJudge('```json\n{"grade": "C"}\n```'),
    });
    expect(n).toMatchObject({ score: 0, details: { grade: "not_attempted" } });
  });
  it("fails loudly on an unknown grade or without a judge", async () => {
    const it2 = item({ scorer: "simpleqa", answer: "x" });
    await expect(
      simpleqa({ item: it2, output: "x", judge: fixedJudge('{"grade":"Z"}') }),
    ).rejects.toThrow();
    await expect(simpleqa({ item: it2, output: "x", judge: null })).rejects.toThrow(/judge/);
  });
});

describe("rubric", () => {
  const rubric = [
    { criterion: "a", points: 3 },
    { criterion: "b", points: 1 },
    { criterion: "erro", points: -3 },
  ];
  it("earned / max positive, negatives subtract, clamped to 0..1", () => {
    expect(rubricScore(rubric, [true, true, false])).toBe(1);
    expect(rubricScore(rubric, [true, false, false])).toBe(0.75);
    expect(rubricScore(rubric, [true, false, true])).toBe(0);
    expect(rubricScore(rubric, [false, false, true])).toBe(0);
  });
  it("rejects judge replies that skip criteria", async () => {
    const judge = fixedJudge('{"criteria":[{"index":1,"met":true,"reason":"ok"}]}');
    await expect(judgeRubric(judge, "q", "a", rubric)).rejects.toThrow(/skipped criteria 2, 3/);
  });
});

describe("PT-BR markers", () => {
  it("flags Brazilian vocabulary, gerund progressive, proclisis and spelling", () => {
    const m = detectPtBrMarkers(
      "Me liga quando entrar no ônibus. Estou mandando o arquivo pelo celular. O plano econômico.",
    );
    const kinds = m.map((x) => `${x.kind}:${x.match.toLowerCase()}`);
    expect(kinds).toContain("lexicon:ônibus");
    expect(kinds).toContain("lexicon:pelo celular");
    expect(kinds).toContain("gerund:estou mandando");
    expect(kinds).toContain("proclisis-start:me liga");
    expect(kinds).toContain("circumflex:econômico");
    expect(kinds.filter((k) => k.includes("ônibus"))).toHaveLength(1);
  });
  it("does not flag natural PT-PT", () => {
    const text =
      "Diz-me quando entrares no autocarro. Estou a enviar o ficheiro pelo telemóvel. Nos últimos anos o plano económico mudou. Tenho dores de estômago. Eles têm razão.";
    expect(detectPtBrMarkers(text)).toEqual([]);
  });
  it("does not match inside longer words", () => {
    expect(detectPtBrMarkers("O treme-treme e a tremoçada.")).toEqual([]);
  });
  it("the marker file is valid and every pattern behaves as its own examples say", () => {
    const file = PtBrMarkersFile.parse(JSON.parse(readFileSync(PTBR_MARKERS_PATH, "utf8")));
    for (const p of file.patterns) {
      for (const ex of p.examples.flag)
        expect(
          detectPtBrMarkers(ex).some((m) => m.kind === p.id),
          `${p.id}: ${ex}`,
        ).toBe(true);
      for (const ex of p.examples.ok) expect(detectPtBrMarkers(ex), `${p.id}: ${ex}`).toEqual([]);
    }
  });
  it("respects term exceptions, subordinate-clause proclisis and quoted input", () => {
    expect(detectPtBrMarkers("O trem de aterragem do avião.")).toEqual([]);
    expect(detectPtBrMarkers("Disse que ele me ligava. Não te esqueças.")).toEqual([]);
    expect(detectPtBrMarkers("Ele me ligou ontem.").map((m) => m.kind)).toEqual([
      "proclisis-subject",
    ]);
    expect(detectPtBrMarkers("Tu vai ver.").map((m) => m.kind)).toEqual(["tu-third-person"]);
    expect(detectPtBrMarkers("O RGPD e o NIF.")).toEqual([]);
    const q = "Em PT-PT, como se diz «celular»?";
    expect(ptbrDetector().detect("«Celular» diz-se telemóvel.", { ignoreIn: q })).toEqual([]);
  });
  it("lexicon score loses 0.25 per marker, floored at 0", () => {
    expect(lexiconScore([])).toBe(1);
    expect(lexiconScore(new Array(2).fill({ kind: "x", match: "y" }))).toBe(0.5);
    expect(lexiconScore(new Array(9).fill({ kind: "x", match: "y" }))).toBe(0);
  });
});

describe("client", () => {
  it("parses responses with raw control characters inside strings", async () => {
    const { parseLenientJson } = await import("../client.ts");
    const raw = '{"choices":[{"message":{"content":"linha 1\nlinha\t2"}}]}';
    expect(parseLenientJson(raw)).toEqual({
      choices: [{ message: { content: "linha 1\nlinha\t2" } }],
    });
  });
});

describe("rate limiter", () => {
  it("lets rpm requests through immediately, then waits for the window", async () => {
    vi.useFakeTimers();
    try {
      const { RateLimiter } = await import("../client.ts");
      const l = new RateLimiter(2);
      const order: number[] = [];
      const p = [0, 1, 2].map((i) => l.acquire().then(() => order.push(i)));
      await vi.advanceTimersByTimeAsync(10);
      expect(order).toEqual([0, 1]);
      await vi.advanceTimersByTimeAsync(60_100);
      await Promise.all(p);
      expect(order).toEqual([0, 1, 2]);
    } finally {
      vi.useRealTimers();
    }
  });
});
