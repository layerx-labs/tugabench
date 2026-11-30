/**
 * pt-knowledge candidates from the 2025 local elections (autárquicas, 12 October 2025): which
 * party, coalition or citizens' group won the câmara municipal of each concelho.
 *
 *   node scripts/sources/autarquicas2025.ts
 *
 * Source: the official results site of the Secretaria-Geral do Ministério da Administração Interna
 * (SGMAI), which serves its data as static JSON. These are the provisional count results
 * (escrutínio provisório); the definitive ones are in the CNE official map in Diário da República.
 * Writes datasets/pt-knowledge/candidates/autarquicas2025.jsonl.
 */
import {
  deConcelho,
  fetchJson,
  loadCaop,
  loadCensos2021,
  type Municipio,
  norm,
  rng,
  weightedSample,
  writeCandidates,
} from "./lib.ts";

const SEED = 202510;
const N_QUESTIONS = 100;
const AS_OF = "2026-11-30";
const SITE = "https://www.eleicoes.mai.gov.pt/autarquicas2025/";
const STATIC = `${SITE}assets/static`;
const ELECTION = 1;
const ORGAN_CM = 4;

type Territory = { id: number; parentId: number; typeId: number; descriptionShort: string };
type PartyResult = {
  id: number;
  typeId: number;
  acronym: string;
  votes: number;
  presidents: number;
};
type Results = { votingState: string; resultsParty: PartyResult[] };
type TerritoryResult = {
  territoryName: string;
  territoryParentName: string;
  currentResults: Results;
  previousResults: Results | null;
};
type VotingOption = { id: number; typeId: number; name: string; description: string };

const get = <T>(path: string) =>
  fetchJson<{ data: T }>(`${STATIC}/${path}.json`, `autarquicas2025/${path}.json`).then(
    (r) => r.data,
  );

const options = new Map(
  (await get<VotingOption[]>(`votingOptions/votingOptions-electionId=${ELECTION}`)).map((o) => [
    o.id,
    o,
  ]),
);

// Territory tree: country -> distrito / região autónoma -> município (typeId 6).
const concelhos: Territory[] = [];
const walk = async (id: number): Promise<void> => {
  for (const t of await get<Territory[]>(
    `territory/children-electionId=${ELECTION}-territoryId=${id}`,
  )) {
    if (t.typeId === 6) concelhos.push(t);
    else await walk(t.id);
  }
};
await walk(1);

// Join with CAOP to get DTMN codes (names are unique within a distrito / região).
const { municipios } = await loadCaop();
const pop = await loadCensos2021();
const groupOf = (m: Municipio) =>
  m.regiao === "raa" ? "acores" : m.regiao === "ram" ? "madeira" : norm(m.distritoIlha);
/** SGMAI name -> CAOP name, where they differ. */
const ALIASES: Record<string, string> = {
  "acores|vila da praia da vitoria": "praia da vitoria",
  "acores|calheta": "calheta de sao jorge",
};
const byKey = new Map(municipios.map((m) => [`${groupOf(m)}|${norm(m.nome)}`, m]));

const PARTY_NAMES: Record<string, string[]> = {
  PS: ["Partido Socialista"],
  "PPD/PSD": ["PSD", "Partido Social Democrata"],
  "CDS-PP": ["CDS", "CDS - Partido Popular"],
  CH: ["Chega"],
  IL: ["Iniciativa Liberal"],
  "B.E.": ["Bloco de Esquerda", "BE"],
  L: ["Livre"],
  PAN: ["Pessoas-Animais-Natureza"],
  JPP: ["Juntos pelo Povo"],
  "PCP-PEV": ["CDU", "CDU - Coligação Democrática Unitária", "PCP"],
};
/** "PPD/PSD.CDS-PP" -> ["PSD", "CDS"]. */
const members = (acronym: string) =>
  acronym
    .replace("PPD/PSD", "PSD")
    .replace("CDS-PP", "CDS")
    .replace("PCP-PEV", "CDU")
    .replace("B.E.", "BE")
    .split(/[./+\-\s]+/)
    .filter(Boolean);

type Row = {
  t: Territory;
  m: Municipio;
  winner: PartyResult;
  prev: PartyResult | null;
  ambiguous: boolean;
};
const rows: Row[] = [];
const problems: string[] = [];
for (const t of concelhos) {
  const r = await get<TerritoryResult>(
    `result/territory-electionId=${ELECTION}-territoryId=${t.id}-organId=${ORGAN_CM}`,
  );
  const group = norm(r.territoryParentName) === "acores" ? "acores" : norm(r.territoryParentName);
  const name = norm(t.descriptionShort);
  const m = byKey.get(`${group}|${ALIASES[`${group}|${name}`] ?? name}`);
  if (!m) {
    problems.push(`no CAOP match for ${t.descriptionShort} (${r.territoryParentName})`);
    continue;
  }
  const parties = [...r.currentResults.resultsParty].sort((a, b) => b.votes - a.votes);
  const presidents = parties.filter((p) => p.presidents > 0);
  const winner = presidents[0] ?? parties[0];
  if (!winner) {
    problems.push(`no results for ${t.descriptionShort}`);
    continue;
  }
  const ambiguous =
    r.currentResults.votingState !== "Published" ||
    presidents.length !== 1 ||
    winner !== parties[0] ||
    (parties[1]?.votes ?? -1) === winner.votes;
  if (ambiguous)
    problems.push(
      `skipped ${t.descriptionShort}: state ${r.currentResults.votingState}, presidents ${presidents.length}`,
    );
  const prevParties = r.previousResults?.resultsParty ?? [];
  const prev = prevParties.find((p) => p.presidents > 0) ?? null;
  rows.push({ t, m, winner, prev, ambiguous });
}

const describe = (w: PartyResult) => {
  const opt = options.get(w.id);
  const desc = opt?.description?.trim() ?? "";
  if (w.typeId === 1) {
    return {
      answer: desc || w.acronym,
      acceptable: [w.acronym, ...(PARTY_NAMES[w.acronym] ?? [])],
      kind: "partido",
    };
  }
  if (w.typeId === 2) {
    const parts = members(w.acronym);
    const named = desc && norm(desc) !== norm(w.acronym) ? ` («${desc}»)` : "";
    return {
      answer: `Coligação ${w.acronym}${named}`,
      acceptable: [
        w.acronym,
        `Coligação ${parts.join("/")}`,
        `${parts.join(" e ")} (em coligação)`,
        ...(desc ? [desc] : []),
        ...(PARTY_NAMES[w.acronym] ?? []),
      ],
      kind: "coligação",
    };
  }
  return {
    answer: desc ? `Grupo de cidadãos eleitores «${desc}»` : w.acronym,
    // Very short acronyms ("M") would let a judge accept almost anything.
    acceptable: [...(w.acronym.length >= 3 ? [w.acronym] : []), ...(desc ? [desc] : [])],
    kind: "grupo de cidadãos eleitores",
  };
};

const usable = rows.filter((r) => !r.ambiguous);
const changed = (r: Row) => !r.prev || norm(r.prev.acronym) !== norm(r.winner.acronym);
// Favour small concelhos and those where the winner changed since 2021 (and so cannot be
// answered from older knowledge); citizens' groups are the rarest and hardest, boost them too.
const picked = weightedSample(
  usable,
  (r) =>
    ((changed(r) ? 3 : 1) * (r.winner.typeId === 3 ? 2 : 1)) /
    Math.sqrt(pop.get(r.m.dtmn) ?? 10_000),
  N_QUESTIONS,
  rng(SEED),
).sort((a, b) => a.m.dtmn.localeCompare(b.m.dtmn));

const items = picked.map((r) => {
  const d = describe(r.winner);
  return {
    id: `aut25-${r.m.dtmn}`,
    category: "eleicoes",
    input: `Que partido, coligação ou grupo de cidadãos venceu a eleição para a Câmara Municipal ${deConcelho(r.m.nome)} nas autárquicas de 12 de outubro de 2025?`,
    scorer: "simpleqa",
    answer: d.answer,
    acceptable: [...new Set(d.acceptable.filter((a) => a && a !== d.answer))],
    source: `SGMAI (Ministério da Administração Interna), Eleições Autárquicas 2025, resultados do escrutínio provisório, Câmara Municipal (${SITE})`,
    licence: "Dados públicos oficiais da SGMAI/MAI; sem licença explícita (factos eleitorais)",
    asOf: AS_OF,
    status: "draft",
    notes: `Vencedor (${d.kind}): ${r.winner.acronym}, ${r.winner.votes} votos, elegeu o presidente da câmara. Em 2021 venceu: ${r.prev?.acronym ?? "?"}. Resultados provisórios (SGMAI); confirmar com o mapa oficial da CNE.`,
  };
});

writeCandidates("autarquicas2025", items);
console.log(
  `concelhos: ${concelhos.length}; matched ${rows.length}; usable ${usable.length}; picked ${items.length} (${picked.filter(changed).length} changed since 2021; kinds: ${JSON.stringify(
    Object.groupBy(picked, (r) => String(r.winner.typeId)),
    (_k, v) => (Array.isArray(v) ? v.length : v),
  )})`,
);
for (const p of problems) console.error(p);
