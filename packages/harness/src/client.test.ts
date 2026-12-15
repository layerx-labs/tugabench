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

  it.each(["", " ", "0", "-5", "abc", "Infinity"])("rejects %j", (v) => {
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
