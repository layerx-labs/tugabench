import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_TIMEOUT_S, OpenAICompatibleClient, parseTimeoutMs } from "./client.ts";

describe("parseTimeoutMs", () => {
  it("turns seconds into milliseconds", () => {
    expect(parseTimeoutMs("1800")).toBe(1_800_000);
    expect(parseTimeoutMs("0.25")).toBe(250);
    expect(parseTimeoutMs(String(DEFAULT_TIMEOUT_S))).toBe(300_000);
  });

  // 0.0001 s rounds to 0 ms, and 3,000,000 s overflows Node's timer: both would abort at once.
  it.each(["", " ", "0", "-5", "abc", "Infinity", "0.0001", "3000000"])("rejects %j", (v) => {
    expect(() => parseTimeoutMs(v)).toThrow(/--timeout must be a positive number of seconds/);
  });
});

describe("OpenAICompatibleClient timeout", () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    // Answers after 200 ms, like a slow self-hosted model.
    server = createServer((_req, res) => {
      setTimeout(() => {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ choices: [{ message: { content: "olá" } }], usage: {} }));
      }, 200);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  const req = { model: "m", messages: [], temperature: 0, maxTokens: 10 };

  it("gives up on a request slower than the timeout", async () => {
    const client = new OpenAICompatibleClient({
      baseUrl,
      apiKey: "k",
      timeoutMs: 50,
      maxRetries: 0,
    });
    await expect(client.complete(req)).rejects.toThrow(/timeout|aborted/i);
  });

  it("waits for a slow answer when the timeout allows it", async () => {
    const client = new OpenAICompatibleClient({
      baseUrl,
      apiKey: "k",
      timeoutMs: 2000,
      maxRetries: 0,
    });
    await expect(client.complete(req)).resolves.toMatchObject({ text: "olá" });
  });
});

describe("OpenAICompatibleClient streaming", () => {
  let server: Server;
  let baseUrl: string;
  /** What the next request is answered with: SSE pieces, written with a short pause between. */
  let pieces: (string | Buffer)[] = [];
  let lastBody: Record<string, unknown> = {};
  let contentType = "text/event-stream";

  const event = (data: unknown) => `data: ${JSON.stringify(data)}\n\n`;

  beforeAll(async () => {
    server = createServer((req, res) => {
      let raw = "";
      req.on("data", (c) => {
        raw += c;
      });
      req.on("end", async () => {
        lastBody = JSON.parse(raw);
        res.setHeader("content-type", contentType);
        for (const p of pieces) {
          res.write(p);
          await new Promise((r) => setTimeout(r, 5));
        }
        res.end();
      });
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  const req = { model: "m", messages: [], temperature: 0, maxTokens: 10 };
  const client = () =>
    new OpenAICompatibleClient({ baseUrl, apiKey: "k", maxRetries: 0, stream: true });

  it("asks for a stream with usage, and puts the answer back together", async () => {
    const usage = {
      prompt_tokens: 12,
      completion_tokens: 40,
      cost: 0.5,
      completion_tokens_details: { reasoning_tokens: 30 },
    };
    const all = [
      ": keep-alive comment\n\n",
      event({ choices: [{ delta: { role: "assistant", reasoning_content: "hmm…" } }] }),
      event({ choices: [{ delta: { content: "Olá, " } }] }),
      event({ choices: [{ delta: { content: "Lisboa!" }, finish_reason: "stop" }] }),
      event({ choices: [], usage }),
      "data: [DONE]\n\n",
    ].join("");
    // Cut the stream at awkward places: inside an event, and between the two bytes of "á".
    const bytes = Buffer.from(all);
    const insideA = bytes.indexOf(Buffer.from("Olá")) + 3;
    const cuts = [7, insideA, bytes.length - 20, bytes.length];
    pieces = cuts.map((at, i) => bytes.subarray(i ? (cuts[i - 1] as number) : 0, at));

    const res = await client().complete(req);
    expect(lastBody).toMatchObject({ stream: true, stream_options: { include_usage: true } });
    expect(res).toMatchObject({
      text: "Olá, Lisboa!",
      inputTokens: 12,
      outputTokens: 40,
      costUsd: 0.5,
      finishReason: "stop",
      reasoningTokens: 30,
    });
  });

  it("returns an empty answer when the limit is hit while still thinking", async () => {
    pieces = [
      event({ choices: [{ delta: { reasoning_content: "a pensar…" } }] }),
      event({ choices: [{ delta: {}, finish_reason: "length" }] }),
      "data: [DONE]\n\n",
    ];
    await expect(client().complete(req)).resolves.toMatchObject({
      text: "",
      finishReason: "length",
      costUsd: null,
    });
  });

  it("fails on an error event in the stream", async () => {
    pieces = [
      event({ choices: [{ delta: { content: "Olá" } }] }),
      event({ error: { message: "upstream went away" } }),
    ];
    await expect(client().complete(req)).rejects.toThrow(/upstream went away/);
  });

  it("fails when the stream ends without an answer", async () => {
    pieces = [": keep-alive\n\n"];
    await expect(client().complete(req)).rejects.toThrow(/ended before the answer finished/);
  });

  it("fails when the stream is cut off mid-answer, so half an answer is never cached", async () => {
    pieces = [event({ choices: [{ delta: { content: "Lisboa é a capital de" } }] })];
    await expect(client().complete(req)).rejects.toThrow(/ended before the answer finished/);
  });

  it("reads a plain JSON answer when the endpoint does not stream", async () => {
    contentType = "application/json";
    try {
      pieces = [
        JSON.stringify({
          choices: [{ message: { content: "olá" }, finish_reason: "stop" }],
          usage: { prompt_tokens: 3, completion_tokens: 1 },
        }),
      ];
      await expect(client().complete(req)).resolves.toMatchObject({
        text: "olá",
        inputTokens: 3,
        finishReason: "stop",
      });
    } finally {
      contentType = "text/event-stream";
    }
  });

  it("does not stream unless asked", async () => {
    pieces = [JSON.stringify({ choices: [{ message: { content: "olá" } }], usage: {} })];
    const plain = new OpenAICompatibleClient({ baseUrl, apiKey: "k", maxRetries: 0 });
    await expect(plain.complete(req)).resolves.toMatchObject({ text: "olá" });
    expect(lastBody).not.toHaveProperty("stream");
  });
});
