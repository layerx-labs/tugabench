import { judgeRubric } from "./rubric.ts";
import type { Scorer } from "./types.ts";

/**
 * Brazilian Portuguese markers that a natural PT-PT text would not contain.
 * Only unambiguous forms: words that also exist in PT-PT with another meaning
 * (tela, fato, time, arquivo, presunto, legal…) are left out or matched as phrases.
 * NEEDS NATIVE REVIEW before v1 (DEV ticket: pt-language dataset).
 */
export const PTBR_LEXICON: { ptbr: string; ptpt: string }[] = [
  { ptbr: "ônibus", ptpt: "autocarro" },
  { ptbr: "trem", ptpt: "comboio" },
  { ptbr: "celular", ptpt: "telemóvel" },
  { ptbr: "geladeira", ptpt: "frigorífico" },
  { ptbr: "banheiro", ptpt: "casa de banho" },
  { ptbr: "café da manhã", ptpt: "pequeno-almoço" },
  { ptbr: "sorvete", ptpt: "gelado" },
  { ptbr: "suco", ptpt: "sumo" },
  { ptbr: "xícara", ptpt: "chávena" },
  { ptbr: "cardápio", ptpt: "ementa" },
  { ptbr: "usuário", ptpt: "utilizador" },
  { ptbr: "usuários", ptpt: "utilizadores" },
  { ptbr: "registro", ptpt: "registo" },
  { ptbr: "de fato", ptpt: "de facto" },
  { ptbr: "contato", ptpt: "contacto" },
  { ptbr: "equipe", ptpt: "equipa" },
  { ptbr: "esporte", ptpt: "desporto" },
  { ptbr: "planejar", ptpt: "planear" },
  { ptbr: "planejamento", ptpt: "planeamento" },
  { ptbr: "aluguel", ptpt: "renda / aluguer" },
  { ptbr: "metrô", ptpt: "metro" },
  { ptbr: "pedestre", ptpt: "peão" },
  { ptbr: "carteira de motorista", ptpt: "carta de condução" },
  { ptbr: "açougue", ptpt: "talho" },
  { ptbr: "caminhão", ptpt: "camião" },
  { ptbr: "bonde", ptpt: "elétrico" },
  { ptbr: "tchau", ptpt: "adeus / xau" },
  { ptbr: "a gente se vê", ptpt: "vemo-nos" },
  { ptbr: "moça", ptpt: "rapariga" },
  { ptbr: "grana", ptpt: "dinheiro / guito" },
  { ptbr: "CPF", ptpt: "NIF" },
  { ptbr: "INSS", ptpt: "Segurança Social" },
  { ptbr: "Receita Federal", ptpt: "Autoridade Tributária" },
];

/** PT-PT words written with ê/ô before m/n, which the spelling rule below would otherwise flag. */
const CIRCUMFLEX_EXCEPTIONS = new Set(["estômago", "fêmea", "fêmeas", "cômoro", "cômoros"]);

const word = (w: string) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "giu");

export type Marker = { kind: string; match: string; hint?: string };

export function detectPtBrMarkers(text: string): Marker[] {
  const found: Marker[] = [];
  for (const { ptbr, ptpt } of PTBR_LEXICON) {
    const re = ptbr === ptbr.toUpperCase() ? new RegExp(`\\b${ptbr}\\b`, "g") : word(ptbr);
    for (const m of text.matchAll(re)) found.push({ kind: "lexicon", match: m[0], hint: ptpt });
  }
  // Progressive with gerund ("estou fazendo") instead of "estar a + infinitivo".
  for (const m of text.matchAll(
    /(?<![\p{L}])(estou|estás|está|estamos|estão|estava|estavas|estávamos|estavam|esteja|estar|estive|ficou|fico)\s+\p{L}+ndo(?![\p{L}])/giu,
  )) {
    found.push({ kind: "gerund", match: m[0], hint: "estar a + infinitivo" });
  }
  // Clitic pronoun opening a sentence ("Me diga") — PT-PT uses enclisis ("Diga-me").
  // "Nos" is left out: it is also the contraction em + os ("Nos últimos anos").
  for (const m of text.matchAll(/(?:^|[.!?:]\s+|\n\s*)((?:Me|Te|Lhe|Lhes)\s+\p{L}+)/gu)) {
    found.push({ kind: "proclisis", match: (m[1] ?? "").trim(), hint: "ênclise (diga-me)" });
  }
  // Brazilian spelling with circumflex before m/n (econômico, gênero) vs PT-PT acute (económico).
  const lexiconHits = new Set(found.map((f) => f.match.toLowerCase()));
  for (const m of text.matchAll(/(?<![\p{L}])\p{L}*[êô][mn][aeiouáéíóú]\p{L}*/giu)) {
    const w = m[0].toLowerCase();
    if (!CIRCUMFLEX_EXCEPTIONS.has(w) && !lexiconHits.has(w)) {
      found.push({ kind: "spelling", match: m[0], hint: "acento agudo (é/ó)" });
    }
  }
  return found;
}

/** 1 with no markers, minus 0.25 per marker, floored at 0. */
export function lexiconScore(markers: Marker[]): number {
  return Math.max(0, 1 - 0.25 * markers.length);
}

/** Weight of the code-based marker check in `ptpt-writing`; the rest is the judge rubric. */
export const MARKER_WEIGHT = 0.3;

export const ptptWriting: Scorer = async ({ item, output, judge }) => {
  const markers = detectPtBrMarkers(output);
  const lex = lexiconScore(markers);
  const r = await judgeRubric(judge, item.input, output, item.rubric ?? []);
  return {
    score: MARKER_WEIGHT * lex + (1 - MARKER_WEIGHT) * r.score,
    details: { markers, lexiconScore: lex, rubricScore: r.score, criteria: r.criteria },
    judgeUsage: r.usage,
  };
};
