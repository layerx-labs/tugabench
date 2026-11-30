/**
 * pt-knowledge multiple-choice candidates from INE, Censos 2021 (resident population by concelho).
 *
 *   node scripts/sources/ine-censos2021.ts
 *
 * Each question lists four concelhos of the same distrito (or autonomous region) with similar
 * populations and asks which had the most (or fewest) residents. Writes
 * datasets/pt-knowledge/candidates/ine-censos2021.jsonl.
 */
import {
  deConcelho,
  INE_INDICATOR,
  INE_PAGE,
  INE_URL,
  loadCaop,
  loadCensos2021,
  type Municipio,
  rng,
  shuffle,
  weightedSample,
  writeCandidates,
} from "./lib.ts";

const SEED = 2021;
const N_QUESTIONS = 70;
/** Options must be within this ratio of each other (largest / smallest), so the question is hard… */
const MAX_RATIO = 1.45;
/** …but every pair must differ by at least this much, so the answer is not a rounding artefact. */
const MIN_GAP = 0.03;
const MAX_USES = 3;

const { municipios } = await loadCaop();
const pop = await loadCensos2021();
const rand = rng(SEED);

type M = Municipio & { pop: number };
const groups = new Map<string, M[]>();
for (const m of municipios) {
  const p = pop.get(m.dtmn);
  if (p === undefined) throw new Error(`No Censos 2021 population for ${m.nome} (${m.dtmn})`);
  const key = m.regiao === "continente" ? m.distritoIlha : m.regiao;
  groups.set(key, [...(groups.get(key) ?? []), { ...m, pop: p }]);
}
const groupLabel = (key: string) =>
  key === "raa"
    ? "da Região Autónoma dos Açores"
    : key === "ram"
      ? "da Região Autónoma da Madeira"
      : `do distrito ${deConcelho(key)}`;

// Every set of four concelhos of the same group that satisfies the ratio and gap.
type Cand = { group: string; opts: M[] };
const cands: Cand[] = [];
for (const [group, ms] of groups) {
  const s = [...ms].sort((a, b) => a.pop - b.pop);
  const ok = (a: M, b: M) => b.pop / a.pop - 1 >= MIN_GAP;
  for (let a = 0; a < s.length; a++) {
    for (let b = a + 1; b < s.length; b++) {
      for (let c = b + 1; c < s.length; c++) {
        for (let d = c + 1; d < s.length; d++) {
          const opts = [s[a], s[b], s[c], s[d]] as M[];
          if ((opts[3] as M).pop / (opts[0] as M).pop > MAX_RATIO) break;
          if (opts.every((o, j) => j === 0 || ok(opts[j - 1] as M, o))) cands.push({ group, opts });
        }
      }
    }
  }
}

// Favour small concelhos, use each concelho at most MAX_USES times.
const ordered = weightedSample(
  cands,
  (c) => 1 / Math.sqrt(c.opts[0]?.pop ?? 1),
  cands.length,
  rand,
);
const uses = new Map<string, number>();
const picked: Cand[] = [];
for (const c of ordered) {
  if (picked.length >= N_QUESTIONS) break;
  if (c.opts.some((o) => (uses.get(o.dtmn) ?? 0) >= MAX_USES)) continue;
  for (const o of c.opts) uses.set(o.dtmn, (uses.get(o.dtmn) ?? 0) + 1);
  picked.push(c);
}

const fmt = (n: number) => n.toLocaleString("pt-PT");
const items = picked.map((c, n) => {
  const most = n % 2 === 0;
  const target = most ? (c.opts[3] as M) : (c.opts[0] as M);
  // Rotate the correct letter A, B, C, D, …; shuffle the distractors around it.
  const others = shuffle(
    c.opts.filter((o) => o !== target),
    rand,
  );
  const pos = Math.floor(n / 2) % 4;
  const choices = [...others.slice(0, pos), target, ...others.slice(pos)];
  return {
    id: `ine-pop-${String(n + 1).padStart(3, "0")}`,
    category: "demografia",
    input: `Segundo os Censos 2021, qual destes concelhos ${groupLabel(c.group)} tinha ${most ? "mais" : "menos"} residentes?`,
    scorer: "mcq",
    choices: choices.map((o) => o.nome),
    answer: String.fromCharCode(65 + pos),
    source: `INE, Censos 2021: População residente (N.º) por local de residência, indicador ${INE_INDICATOR} (${INE_URL}; ${INE_PAGE})`,
    licence: "CC-BY-4.0 (INE, Instituto Nacional de Estatística)",
    status: "draft",
    notes: `População residente em 2021: ${choices.map((o) => `${o.nome} ${fmt(o.pop)}`).join("; ")}.`,
  };
});

writeCandidates("ine-censos2021", items);
console.log(`candidate option sets: ${cands.length}; picked ${items.length}`);
