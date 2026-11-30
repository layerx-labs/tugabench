/**
 * pt-knowledge candidates from CAOP 2025 (DGT): freguesia -> concelho and concelho -> distrito/ilha.
 *
 *   node scripts/sources/caop2025.ts
 *
 * Writes datasets/pt-knowledge/candidates/caop2025.jsonl. Reference answers come straight from
 * the CAOP attribute tables; places with small populations are favoured.
 */
import {
  CAOP_LICENCE,
  CAOP_SOURCE,
  deConcelho,
  type Freguesia,
  loadCaop,
  loadCensos2021,
  type Municipio,
  norm,
  rng,
  weightedSample,
  writeCandidates,
} from "./lib.ts";

const SEED = 20251;
const N_FREGUESIAS = 170;
const N_MUNICIPIOS = 60;
/** The date the answers were checked against CAOP 2025 (which includes the 2025 parish re-creation). */
const AS_OF = "2026-11-30";

const { freguesias, municipios } = await loadCaop();
const pop = await loadCensos2021();
const rand = rng(SEED);
const isUnion = (f: Freguesia) => /^uni[aã]o das freguesias/i.test(f.nome);

// Every name a place could be known by: single parishes, and the components of union parishes
// (which were separate parishes before 2013 and are often still called by those names).
const nameCount = new Map<string, number>();
const bump = (n: string) => nameCount.set(norm(n), (nameCount.get(norm(n)) ?? 0) + 1);
for (const f of freguesias) {
  const parts = f.simples.split(/,\s*|\s+e\s+/);
  for (const part of parts) bump(part);
  if (parts.length > 1) bump(f.simples);
}
const municipioNames = new Set(municipios.map((m) => norm(m.nome)));
const munPop = (dtmn: string) => pop.get(dtmn) ?? 10_000;

const freguesiaPool = freguesias.filter((f) => {
  if (isUnion(f) || /,|\s+e\s+/.test(f.simples)) return false; // composite names
  const n = norm(f.simples);
  if (nameCount.get(n) !== 1) return false; // ambiguous nationally
  if (municipioNames.has(n)) return false; // also the name of a concelho
  if (n.includes(norm(f.municipio)) || norm(f.municipio).includes(n)) return false; // gives it away
  return true;
});
// Parishes re-created in 2025 have no 2021 census code; they are the newest facts, so boost them.
const isNew = (f: Freguesia) => !pop.has(f.dicofre);
const pickedFreg = weightedSample(
  freguesiaPool,
  (f) => (isNew(f) ? 1.5 : 1) / Math.sqrt(munPop(f.dtmn)),
  N_FREGUESIAS,
  rand,
).sort((a, b) => a.dicofre.localeCompare(b.dicofre));

const fregItems = pickedFreg.map((f) => ({
  id: `caop-freg-${f.dicofre}`,
  category: "geografia",
  input: `Em que concelho fica a freguesia de ${f.simples}?`,
  scorer: "simpleqa",
  answer: f.municipio,
  acceptable: [`Município ${deConcelho(f.municipio)}`, `Concelho ${deConcelho(f.municipio)}`],
  source: CAOP_SOURCE(f.regiao),
  licence: CAOP_LICENCE,
  asOf: AS_OF,
  status: "draft",
  notes: `CAOP 2025: freguesia "${f.nome}" (DICOFRE ${f.dicofre}), município ${f.municipio}, ${f.distritoIlha}.${isNew(f) ? " Freguesia sem código nos Censos 2021 (criada/reposta depois)." : ""} Nome único a nível nacional após normalização.`,
}));

/** "Ilha do Pico" -> "Pico". */
const islandName = (s: string) => s.replace(/^Ilha (da|de|do|das|dos) /, "");
const municipioPool = municipios.filter((m) => {
  const target = m.regiao === "continente" ? m.distritoIlha : islandName(m.distritoIlha);
  // Skip when the answer is in the question (district capitals, "Santa Cruz da Graciosa", …).
  return !norm(m.nome).includes(norm(target)) && !norm(target).includes(norm(m.nome));
});
const pickedMun = weightedSample(
  municipioPool,
  (m) => 1 / Math.sqrt(munPop(m.dtmn)),
  N_MUNICIPIOS,
  rand,
).sort((a, b) => a.dtmn.localeCompare(b.dtmn));
const munItem = (m: Municipio) => {
  const continent = m.regiao === "continente";
  const island = islandName(m.distritoIlha);
  const region = m.regiao === "raa" ? "Açores" : "Madeira";
  return {
    id: `caop-mun-${m.dtmn}`,
    category: "geografia",
    input: continent
      ? `Em que distrito fica o concelho ${deConcelho(m.nome)}?`
      : `Em que ilha fica o concelho ${deConcelho(m.nome)}?`,
    scorer: "simpleqa",
    answer: continent ? m.distritoIlha : island,
    acceptable: continent
      ? [`Distrito de ${m.distritoIlha}`]
      : [m.distritoIlha, `${m.distritoIlha} (${region})`],
    source: CAOP_SOURCE(m.regiao),
    licence: CAOP_LICENCE,
    status: "draft",
    notes: `CAOP 2025: município ${m.nome} (DTMN ${m.dtmn}), ${m.distritoIlha}.`,
  };
};

writeCandidates("caop2025", [...fregItems, ...pickedMun.map(munItem)]);
console.log(
  `freguesia->concelho: ${fregItems.length} (pool ${freguesiaPool.length} of ${freguesias.length}, ${pickedFreg.filter(isNew).length} re-created in 2025); concelho->distrito/ilha: ${pickedMun.length} (pool ${municipioPool.length})`,
);
