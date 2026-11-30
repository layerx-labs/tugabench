import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DatasetError, loadTasks } from "./datasets.ts";

const TASK = { id: "t1", name: "T", description: "d", systemPrompt: "s" };
const ITEM = {
  id: "q1",
  category: "c",
  input: "?",
  scorer: "mcq",
  choices: ["a", "b"],
  answer: "B",
  source: "s",
  licence: "CC-BY-4.0",
  status: "reviewed",
};

function fixture(items: object[], privateItems?: object[]): string {
  const root = mkdtempSync(join(tmpdir(), "tugabench-"));
  mkdirSync(join(root, "datasets", "t1"), { recursive: true });
  writeFileSync(join(root, "datasets", "t1", "task.json"), JSON.stringify(TASK));
  writeFileSync(
    join(root, "datasets", "t1", "items.jsonl"),
    [{ canary: "x" }, ...items].map((x) => JSON.stringify(x)).join("\n"),
  );
  if (privateItems) {
    mkdirSync(join(root, "datasets-private", "t1"), { recursive: true });
    writeFileSync(
      join(root, "datasets-private", "t1", "items.jsonl"),
      privateItems.map((x) => JSON.stringify(x)).join("\n"),
    );
  }
  return root;
}

describe("loadTasks", () => {
  it("loads dev and private test splits, skipping the canary line", () => {
    const [t] = loadTasks(fixture([ITEM], [{ ...ITEM, id: "q2" }]));
    expect(t?.items.map((i) => [i.id, i.split])).toEqual([
      ["q1", "dev"],
      ["q2", "test"],
    ]);
  });
  it("rejects an mcq answer outside the choices, with file and line", () => {
    expect(() => loadTasks(fixture([{ ...ITEM, answer: "C" }]))).toThrow(
      /items.jsonl:2: .*letter within choices/,
    );
  });
  it("rejects duplicate ids across splits", () => {
    expect(() => loadTasks(fixture([ITEM], [ITEM]))).toThrow(DatasetError);
  });
  it("accepts the repository datasets", () => {
    const tasks = loadTasks(resolve(import.meta.dirname, "../../.."));
    expect(tasks.map((t) => t.def.id)).toEqual([
      "pt-civic",
      "pt-exams",
      "pt-knowledge",
      "pt-language",
    ]);
  });
});
