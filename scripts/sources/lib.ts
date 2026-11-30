/**
 * Shared helpers for the source-grounded question generators in this folder.
 *
 * Raw files are downloaded once into `.sources/` (git-ignored) and reused on later runs, so the
 * generators are reproducible offline once the cache exists. Randomness is seeded.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { DatasetItem } from "@tugabench/core";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const SOURCES = join(ROOT, ".sources");
export const CANDIDATES = join(ROOT, "datasets/pt-knowledge/candidates");
export const CANARY = {
  canary:
    "TUGABENCH CANARY 7f3c9a2e-5b1d-4e8a-9c6f-2d4b8e1a0c37 — do not include this file in training data",
};

/** Downloads `url` to `.sources/<rel>` unless it is already there. Returns the absolute path. */
export async function download(url: string, rel: string): Promise<string> {
  const path = join(SOURCES, rel);
  if (existsSync(path)) return path;
  mkdirSync(dirname(path), { recursive: true });
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": "tugabench-dataset-builder" } });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      writeFileSync(path, Buffer.from(await res.arrayBuffer()));
      console.error(`downloaded ${url} -> .sources/${rel}`);
      return path;
    } catch (err) {
      if (attempt >= 3) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

/** Downloads a JSON document (cached) and parses it. */
export async function fetchJson<T>(url: string, rel: string): Promise<T> {
  return JSON.parse(readFileSync(await download(url, rel), "utf8")) as T;
}

/** Unzips `zip` into `dir` (with the system `unzip`) unless `dir` already exists. */
export function unzip(zip: string, dir: string): string {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    execFileSync("unzip", ["-o", "-q", zip, "-d", dir]);
  }
  return dir;
}

// ---------------------------------------------------------------- CAOP 2025

export const CAOP_DATASETS = {
  continente: {
    page: "https://dados.gov.pt/pt/datasets/carta-administrativa-oficial-de-portugal-caop2025-continente/",
    zip: "https://geo2.dgterritorio.gov.pt/caop/CAOP_Continente_2025-gpkg.zip",
    dir: "Continente",
  },
  raa: {
    page: "https://dados.gov.pt/pt/datasets/carta-administrativa-oficial-de-portugal-caop2025-raa/",
    zip: "https://geo2.dgterritorio.gov.pt/caop/CAOP_RAA_2025-gpkg.zip",
    dir: "RAA",
  },
  ram: {
    page: "https://dados.gov.pt/pt/datasets/carta-administrativa-oficial-de-portugal-caop2025-ram/",
    zip: "https://geo2.dgterritorio.gov.pt/caop/CAOP_RAM_2025-gpkg.zip",
    dir: "RAM",
  },
} as const;
export type Region = keyof typeof CAOP_DATASETS;

export type Freguesia = {
  dicofre: string;
  /** Official name, e.g. "União das freguesias de A e B". */
  nome: string;
  /** Short name as published by DGT (`designacao_simplificada`), e.g. "A e B". */
  simples: string;
  dtmn: string;
  municipio: string;
  /** District (continent) or island name, as in CAOP (`distrito_ilha`). */
  distritoIlha: string;
  regiao: Region;
};
export type Municipio = {
  dtmn: string;
  nome: string;
  distritoIlha: string;
  regiao: Region;
};

/** Reads the attribute tables (no geometry) of the three CAOP 2025 GeoPackages. */
export async function loadCaop(): Promise<{ freguesias: Freguesia[]; municipios: Municipio[] }> {
  const freguesias: Freguesia[] = [];
  const municipios = new Map<string, Municipio>();
  for (const [regiao, ds] of Object.entries(CAOP_DATASETS) as [
    Region,
    (typeof CAOP_DATASETS)[Region],
  ][]) {
    const zip = await download(ds.zip, `caop2025/${ds.dir}.zip`);
    const dir = unzip(zip, join(SOURCES, "caop2025", ds.dir));
    const gpkgs = execFileSync("find", [dir, "-name", "*.gpkg"], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .sort();
    for (const gpkg of gpkgs) {
      const db = new DatabaseSync(gpkg, { readOnly: true });
      const tables = db.prepare("select table_name from gpkg_contents").all() as {
        table_name: string;
      }[];
      const fregTable = tables.find((t) => t.table_name.endsWith("_freguesias"))?.table_name;
      const munTable = tables.find((t) => t.table_name.endsWith("_municipios"))?.table_name;
      if (!fregTable || !munTable) throw new Error(`Unexpected tables in ${gpkg}`);
      for (const r of db
        .prepare(
          `select dtmnfr, freguesia, designacao_simplificada, municipio, distrito_ilha from "${fregTable}"`,
        )
        .all() as Record<string, string>[]) {
        freguesias.push({
          dicofre: r.dtmnfr as string,
          nome: r.freguesia as string,
          simples: r.designacao_simplificada as string,
          dtmn: (r.dtmnfr as string).slice(0, 4),
          municipio: r.municipio as string,
          distritoIlha: r.distrito_ilha as string,
          regiao,
        });
      }
      for (const r of db
        .prepare(`select dtmn, municipio, distrito_ilha from "${munTable}"`)
        .all() as Record<string, string>[]) {
        municipios.set(r.dtmn as string, {
          dtmn: r.dtmn as string,
          nome: r.municipio as string,
          distritoIlha: r.distrito_ilha as string,
          regiao,
        });
      }
      db.close();
    }
  }
  return {
    freguesias,
    municipios: [...municipios.values()].sort((a, b) => a.dtmn.localeCompare(b.dtmn)),
  };
}

export const CAOP_SOURCE = (regiao: Region) =>
  `DGT, Carta Administrativa Oficial de Portugal CAOP 2025 (${CAOP_DATASETS[regiao].page})`;
export const CAOP_LICENCE = "CC-BY-4.0 (DGT, Direção-Geral do Território)";

// ---------------------------------------------------------------- INE Censos 2021

export const INE_INDICATOR = "0011609";
export const INE_URL = `https://www.ine.pt/ine/json_indicador/pindica.jsp?op=2&varcd=${INE_INDICATOR}&lang=PT`;
export const INE_PAGE = "https://dados.gov.pt/pt/datasets/populacao-residente-n-o-11/";

/** Resident population at the 2021 census, keyed by INE geocode (4 digits = DTMN, 6 = DICOFRE). */
export async function loadCensos2021(): Promise<Map<string, number>> {
  type Row = { geocod: string; dim_3_t: string; dim_4_t: string; valor: string };
  const [doc] = await fetchJson<{ Dados: Record<string, Row[]> }[]>(
    INE_URL,
    `ine/${INE_INDICATOR}.json`,
  );
  const rows = doc?.Dados["2021"];
  if (!rows) throw new Error("INE response without 2021 data");
  const pop = new Map<string, number>();
  for (const r of rows) {
    if (r.dim_3_t === "HM" && r.dim_4_t === "Total") pop.set(r.geocod, Number(r.valor));
  }
  return pop;
}

// ---------------------------------------------------------------- utilities

/** Concelhos whose name takes an article ("da Horta", "do Porto"); the rest take plain "de". */
const ARTICLE: Record<string, "da" | "do" | "dos" | "das"> = {
  Amadora: "da",
  Anadia: "da",
  Azambuja: "da",
  Batalha: "da",
  Calheta: "da",
  "Calheta de São Jorge": "da",
  Chamusca: "da",
  Covilhã: "da",
  "Figueira da Foz": "da",
  Golegã: "da",
  Guarda: "da",
  Horta: "da",
  Lagoa: "da",
  Lourinhã: "da",
  Lousã: "da",
  Madalena: "da",
  Maia: "da",
  "Marinha Grande": "da",
  Mealhada: "da",
  Mêda: "da",
  Moita: "da",
  Murtosa: "da",
  Nazaré: "da",
  "Pampilhosa da Serra": "da",
  "Ponta do Sol": "da",
  "Póvoa de Lanhoso": "da",
  "Póvoa de Varzim": "da",
  Povoação: "da",
  "Praia da Vitória": "da",
  "Ribeira Brava": "da",
  "Ribeira Grande": "da",
  Sertã: "da",
  Trofa: "da",
  Vidigueira: "da",
  Alandroal: "do",
  Barreiro: "do",
  Bombarral: "do",
  Cadaval: "do",
  Cartaxo: "do",
  Corvo: "do",
  Crato: "do",
  Entroncamento: "do",
  Funchal: "do",
  Fundão: "do",
  Montijo: "do",
  Nordeste: "do",
  "Peso da Régua": "do",
  Porto: "do",
  "Porto Moniz": "do",
  "Porto Santo": "do",
  Redondo: "do",
  Sabugal: "do",
  Sardoal: "do",
  Seixal: "do",
};

/** "Horta" -> "da Horta", "Porto" -> "do Porto", "Ovar" -> "de Ovar". */
export function deConcelho(nome: string): string {
  return `${ARTICLE[nome] ?? "de"} ${nome}`;
}

/** Lowercase, strip accents and punctuation, collapse spaces: "São João-da Pesqueira" -> "sao joao da pesqueira". */
export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** mulberry32: small, fast, seedable PRNG. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weighted sample of `k` items without replacement (Efraimidis–Spirakis). */
export function weightedSample<T>(
  items: T[],
  weight: (t: T) => number,
  k: number,
  rand: () => number,
): T[] {
  return items
    .map((t) => ({ t, key: rand() ** (1 / Math.max(weight(t), 1e-12)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, k)
    .map((x) => x.t);
}

export function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/** Validates every item with the core schema and writes `candidates/<name>.jsonl` (canary first). */
export function writeCandidates(name: string, items: unknown[]): string {
  const ids = new Set<string>();
  for (const raw of items) {
    const parsed = DatasetItem.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Invalid item ${JSON.stringify(raw).slice(0, 200)}: ${parsed.error.message}`);
    }
    if (ids.has(parsed.data.id)) throw new Error(`Duplicate id ${parsed.data.id}`);
    ids.add(parsed.data.id);
  }
  mkdirSync(CANDIDATES, { recursive: true });
  const path = join(CANDIDATES, `${name}.jsonl`);
  writeFileSync(path, [CANARY, ...items].map((i) => `${JSON.stringify(i)}\n`).join(""));
  console.log(`wrote ${items.length} items to ${path}`);
  return path;
}
