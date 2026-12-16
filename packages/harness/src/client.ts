export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type CompletionRequest = {
  model: string;
  messages: ChatMessage[];
  temperature: number;
  maxTokens: number;
};

export type CompletionResponse = {
  text: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  /** Cost reported by the endpoint (`usage.cost`, OpenRouter-style), when it reports one. */
  costUsd?: number | null;
  /** "stop", "length" (hit max tokens), … */
  finishReason?: string | null;
  reasoningTokens?: number;
};

type ChatCompletionBody = {
  choices?: { message?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    cost?: number;
    completion_tokens_details?: { reasoning_tokens?: number };
  };
};

/**
 * Some self-hosted models put raw control characters inside JSON strings, which strict
 * JSON.parse rejects. Retry with every control character escaped.
 */
export function parseLenientJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return JSON.parse(
      raw
        .trim()
        // biome-ignore lint/suspicious/noControlCharactersInRegex: escaping them is the point
        .replace(/[\u0000-\u001f]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`),
    );
  }
}

export interface ChatClient {
  complete(req: CompletionRequest): Promise<CompletionResponse>;
}

export class HttpError extends Error {
  readonly status: number;
  /** Seconds from a `Retry-After` header, when the server sent one. */
  readonly retryAfterS: number | null;
  constructor(status: number, body: string, retryAfterS: number | null = null) {
    super(`HTTP ${status}: ${body.slice(0, 500)}`);
    this.status = status;
    this.retryAfterS = retryAfterS;
  }
}

/**
 * Sliding-window limiter shared by every client that uses the same API key
 * (the LayerX AI Gateway allows 60 requests per minute per key).
 */
export class RateLimiter {
  readonly #rpm: number;
  readonly #sent: number[] = [];
  #queue: Promise<void> = Promise.resolve();

  constructor(rpm: number) {
    this.#rpm = rpm;
  }

  /** Resolves when a request may be sent. Calls are served in order. */
  acquire(): Promise<void> {
    const turn = this.#queue.then(async () => {
      for (;;) {
        const now = Date.now();
        while (this.#sent.length && now - (this.#sent[0] as number) >= 60_000) this.#sent.shift();
        if (this.#sent.length < this.#rpm) {
          this.#sent.push(now);
          return;
        }
        await new Promise((r) => setTimeout(r, 60_000 - (now - (this.#sent[0] as number)) + 10));
      }
    });
    this.#queue = turn;
    return turn;
  }

  /** The server said to wait: block everyone until then. */
  pause(ms: number): void {
    this.#queue = this.#queue.then(() => new Promise((r) => setTimeout(r, ms)));
  }
}

const RETRYABLE = new Set([408, 409, 425, 429, 500, 502, 503, 504]);

/** Default per-request timeout. Slow self-hosted models that think at length may need more. */
export const DEFAULT_TIMEOUT_S = 300;

/** Longest delay Node's timers accept; above it they fire at once (TimeoutOverflowWarning). */
const MAX_TIMER_MS = 2_147_483_647;

/** Parses a `--timeout` value (seconds, may be fractional) into milliseconds. */
export function parseTimeoutMs(seconds: string): number {
  const ms = Math.round(Number(seconds) * 1000);
  if (!seconds.trim() || !Number.isFinite(ms) || ms < 1 || ms > MAX_TIMER_MS) {
    throw new Error(
      `--timeout must be a positive number of seconds up to ${Math.floor(MAX_TIMER_MS / 1000)}, got "${seconds}"`,
    );
  }
  return ms;
}

/** Client for any OpenAI-compatible `/chat/completions` endpoint (LayerX AI Gateway, OpenRouter, …). */
export class OpenAICompatibleClient implements ChatClient {
  readonly #baseUrl: string;
  readonly #apiKey: string;
  readonly #maxRetries: number;
  readonly #timeoutMs: number;
  readonly #limiter: RateLimiter | null;
  readonly #stream: boolean;

  constructor(opts: {
    baseUrl: string;
    apiKey: string;
    maxRetries?: number;
    timeoutMs?: number;
    limiter?: RateLimiter | null;
    /**
     * Stream the response. Proxies such as Cloudflare drop a request that sends nothing for
     * about 100–120 s, which a slow model that thinks at length easily exceeds; a stream keeps
     * the connection busy. The result is the same as without streaming.
     */
    stream?: boolean;
  }) {
    this.#baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.#apiKey = opts.apiKey;
    this.#maxRetries = opts.maxRetries ?? 8;
    this.#timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_S * 1000;
    this.#limiter = opts.limiter ?? null;
    this.#stream = opts.stream ?? false;
  }

  async complete(req: CompletionRequest): Promise<CompletionResponse> {
    let attempt = 0;
    for (;;) {
      await this.#limiter?.acquire();
      try {
        return await this.#once(req);
      } catch (err) {
        const retryable =
          !(err instanceof HttpError) || RETRYABLE.has(err.status) || err.status >= 500;
        if (!retryable || attempt >= this.#maxRetries) throw err;
        const retryAfterMs =
          err instanceof HttpError && err.retryAfterS !== null ? err.retryAfterS * 1000 : null;
        if (retryAfterMs !== null && this.#limiter) {
          this.#limiter.pause(retryAfterMs);
        } else {
          const delay =
            retryAfterMs ?? Math.min(60_000, 1000 * 2 ** attempt) * (0.5 + Math.random());
          await new Promise((r) => setTimeout(r, delay));
        }
        attempt++;
      }
    }
  }

  async #once(req: CompletionRequest): Promise<CompletionResponse> {
    const started = performance.now();
    const res = await fetch(`${this.#baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.#apiKey}`,
      },
      body: JSON.stringify({
        model: req.model,
        messages: req.messages,
        temperature: req.temperature,
        max_tokens: req.maxTokens,
        ...(this.#stream ? { stream: true, stream_options: { include_usage: true } } : {}),
      }),
      signal: AbortSignal.timeout(this.#timeoutMs),
    });
    if (!res.ok) {
      const ra = Number(res.headers.get("retry-after"));
      throw new HttpError(res.status, await res.text(), Number.isFinite(ra) && ra > 0 ? ra : null);
    }
    // An endpoint may ignore `stream: true` and answer with plain JSON, so go by content type.
    const streamed =
      this.#stream && /text\/event-stream/i.test(res.headers.get("content-type") ?? "");
    const body = streamed
      ? await readStream(res)
      : (parseLenientJson(await res.text()) as ChatCompletionBody);
    const latencyMs = performance.now() - started;
    const choice = body.choices?.[0];
    const finishReason = choice?.finish_reason ?? null;
    const text = choice?.message?.content ?? (finishReason === "length" ? "" : undefined);
    if (typeof text !== "string") throw new Error("Response has no choices[0].message.content");
    return {
      text,
      inputTokens: body.usage?.prompt_tokens ?? 0,
      outputTokens: body.usage?.completion_tokens ?? 0,
      latencyMs,
      costUsd: typeof body.usage?.cost === "number" ? body.usage.cost : null,
      finishReason,
      reasoningTokens: body.usage?.completion_tokens_details?.reasoning_tokens ?? 0,
    };
  }
}

type StreamEvent = {
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: ChatCompletionBody["usage"];
  error?: { message?: string };
};

/**
 * Reads a `/chat/completions` server-sent event stream and returns it in the shape of a
 * non-streamed response. Only `content` counts as the answer; `reasoning_content` is thinking.
 */
async function readStream(res: Response): Promise<ChatCompletionBody> {
  if (!res.body) throw new Error("Stream has no body");
  const decoder = new TextDecoder();
  let buffer = "";
  let content: string | null = null;
  let finishReason: string | null = null;
  let usage: ChatCompletionBody["usage"];
  let done = false;

  const handle = (line: string) => {
    if (!line.startsWith("data:")) return; // comments (keep-alives), event names, blank lines
    const data = line.slice(5).trim();
    if (data === "[DONE]") {
      done = true;
      return;
    }
    const ev = parseLenientJson(data) as StreamEvent;
    if (ev.error) throw new Error(`Stream error: ${ev.error.message ?? JSON.stringify(ev.error)}`);
    if (ev.usage) usage = ev.usage;
    const choice = ev.choices?.[0];
    if (typeof choice?.delta?.content === "string")
      content = (content ?? "") + choice.delta.content;
    if (choice?.finish_reason) finishReason = choice.finish_reason;
  };

  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let nl = buffer.indexOf("\n");
    while (nl >= 0) {
      handle(buffer.slice(0, nl).replace(/\r$/, ""));
      buffer = buffer.slice(nl + 1);
      nl = buffer.indexOf("\n");
    }
    if (done) break;
  }
  buffer += decoder.decode();
  if (buffer) handle(buffer.replace(/\r$/, ""));

  // Every complete answer ends with a finish_reason. Without one the stream was cut short, and
  // returning the partial text would score it and cache it for every later run, so fail (and retry).
  if (finishReason === null) throw new Error("Stream ended before the answer finished");
  return {
    choices: [{ message: { content }, finish_reason: finishReason }],
    usage,
  };
}

/**
 * Offline client for tests and `--mock` dry runs. Answers deterministically from the prompt,
 * and acts as a judge when the prompt asks for JSON grading.
 */
export class MockClient implements ChatClient {
  async complete(req: CompletionRequest): Promise<CompletionResponse> {
    const prompt = req.messages.map((m) => m.content).join("\n");
    const h = [...prompt].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    let text: string;
    if (prompt.includes('"grade"')) {
      text = JSON.stringify({ grade: ["A", "B", "C"][h % 3] });
    } else if (prompt.includes('"criteria"')) {
      const n = (prompt.match(/^\d+\. \[/gm) ?? []).length;
      text = JSON.stringify({
        criteria: Array.from({ length: n }, (_, i) => ({
          index: i + 1,
          met: (h >> i) % 2 === 0,
          reason: "mock",
        })),
      });
    } else if (prompt.includes("A) ")) {
      text = `Resposta: ${"ABCD"[h % 4]}`;
    } else {
      text = "Não tenho a certeza, mas estou a pensar que a resposta é Lisboa.";
    }
    return {
      text,
      inputTokens: Math.ceil(prompt.length / 4),
      outputTokens: Math.ceil(text.length / 4),
      latencyMs: 5 + (h % 50),
    };
  }
}
