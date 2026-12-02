/**
 * Back up and restore the response cache (`.cache/`) to an S3-compatible bucket (the Railway
 * bucket `tugabench-backups` in the LayerX Apps project).
 *
 *   npm run cache:backup              # tar.gz of .cache/ → cache/<timestamp>.tar.gz; keeps the newest 10
 *   npm run cache:restore             # newest backup → merged into .cache/ (existing files are kept)
 *   npm run cache:restore -- <key>    # a specific backup
 *   npm run cache:backup -- --list    # list backups
 *
 * The committed results already hold every answer and score; the cache only saves money on reruns
 * (rebuilding it costs about $200 in API calls). Credentials come from .env (BACKUP_S3_*).
 */
import { execFileSync } from "node:child_process";
import {
  cpSync,
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const ROOT = resolve(import.meta.dirname, "..");
const CACHE = join(ROOT, ".cache");
const PREFIX = "cache/";
const KEEP = 10;

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set (see .env.example)`);
  return v;
}

const bucket = env("BACKUP_S3_BUCKET");
const s3 = new S3Client({
  endpoint: env("BACKUP_S3_ENDPOINT"),
  region: process.env.BACKUP_S3_REGION || "auto",
  forcePathStyle: process.env.BACKUP_S3_URL_STYLE === "path",
  credentials: {
    accessKeyId: env("BACKUP_S3_ACCESS_KEY_ID"),
    secretAccessKey: env("BACKUP_S3_SECRET_ACCESS_KEY"),
  },
});

async function list() {
  const out: { key: string; size: number; modified: Date }[] = [];
  let token: string | undefined;
  do {
    const r = await s3.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: PREFIX, ContinuationToken: token }),
    );
    for (const o of r.Contents ?? [])
      if (o.Key)
        out.push({ key: o.Key, size: o.Size ?? 0, modified: o.LastModified ?? new Date(0) });
    token = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (token);
  // Keys carry an ISO timestamp, so lexical order is chronological.
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;

async function backup() {
  if (!existsSync(CACHE)) throw new Error(".cache/ does not exist; nothing to back up");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const file = join(tmpdir(), `tugabench-cache-${stamp}.tar.gz`);
  execFileSync("tar", ["-czf", file, "-C", ROOT, ".cache"]);
  const size = statSync(file).size;
  const key = `${PREFIX}${stamp}.tar.gz`;
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: createReadStream(file),
      ContentLength: size,
      ContentType: "application/gzip",
    }),
  );
  rmSync(file);
  console.log(`uploaded ${key} (${mb(size)})`);

  const all = await list();
  const old = all.slice(0, Math.max(0, all.length - KEEP));
  if (old.length) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: old.map((o) => ({ Key: o.key })) },
      }),
    );
    console.log(`removed ${old.length} older backup(s); keeping the newest ${KEEP}`);
  }
}

async function restore(key?: string) {
  const target = key ?? (await list()).at(-1)?.key;
  if (!target) throw new Error("no backups in the bucket");
  const r = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: target }));
  if (!r.Body) throw new Error(`empty object ${target}`);
  const file = join(tmpdir(), `tugabench-restore-${Date.now()}.tar.gz`);
  await pipeline(r.Body as Readable, createWriteStream(file));
  // Extract aside, then merge without overwriting: entries are content-addressed, so a file
  // already in .cache/ is the same response.
  const dir = join(tmpdir(), `tugabench-restore-${Date.now()}`);
  mkdirSync(dir, { recursive: true });
  execFileSync("tar", ["-xzf", file, "-C", dir]);
  cpSync(join(dir, ".cache"), CACHE, { recursive: true, force: false });
  rmSync(file);
  rmSync(dir, { recursive: true, force: true });
  console.log(`restored ${target} into .cache/`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "backup" && arg === "--list") {
  for (const o of await list()) console.log(`${o.key}  ${mb(o.size)}  ${o.modified.toISOString()}`);
} else if (cmd === "backup") await backup();
else if (cmd === "restore") await restore(arg);
else {
  console.error("usage: cache-backup.ts backup [--list] | restore [key]");
  process.exit(1);
}
