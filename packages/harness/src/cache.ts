import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ChatClient, CompletionRequest, CompletionResponse } from "./client.ts";

/**
 * File cache keyed on the full request plus a `slot` (the epoch), so reruns resume where they
 * stopped and repeated epochs still get independent samples.
 */
export class CachedClient implements ChatClient {
  readonly #inner: ChatClient;
  readonly #dir: string | null;
  readonly #namespace: string;

  constructor(inner: ChatClient, dir: string | null, namespace: string) {
    this.#inner = inner;
    this.#dir = dir;
    this.#namespace = namespace;
    if (dir) mkdirSync(dir, { recursive: true });
  }

  async complete(req: CompletionRequest, slot = 0): Promise<CompletionResponse> {
    if (!this.#dir) return this.#inner.complete(req);
    const key = createHash("sha256")
      .update(JSON.stringify({ ns: this.#namespace, req, slot }))
      .digest("hex");
    const path = join(this.#dir, `${key}.json`);
    if (existsSync(path)) {
      return { ...(JSON.parse(readFileSync(path, "utf8")) as CompletionResponse) };
    }
    const res = await this.#inner.complete(req);
    const tmp = `${path}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(res));
    renameSync(tmp, path);
    return res;
  }
}
