import { z } from "zod";

/**
 * Brazilian Portuguese (PT-BR) markers in text that should be European Portuguese (PT-PT).
 * The list itself is data (`datasets/pt-language/ptbr-markers.json`) so reviewers can edit it
 * without touching code; this module only validates and applies it.
 */
export const PtBrMarkersFile = z.object({
  version: z.number(),
  status: z.string().optional(),
  terms: z.array(
    z.object({
      ptbr: z.string().min(1),
      ptpt: z.string().min(1),
      kind: z.enum(["vocabulary", "spelling", "institution", "informal"]),
      note: z.string().optional(),
      /** Phrases where the term is valid PT-PT (e.g. "trem de aterragem"). */
      except: z.array(z.string()).optional(),
    }),
  ),
  patterns: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      hint: z.string(),
      description: z.string(),
      /** JavaScript regex; capture group 1 is the reported match. */
      regex: z.string(),
      flags: z.string(),
      /** Lower-case matches that are valid PT-PT. */
      except: z.array(z.string()).optional(),
      examples: z.object({ flag: z.array(z.string()), ok: z.array(z.string()) }),
    }),
  ),
  excluded: z.array(z.object({ word: z.string(), reason: z.string() })),
});
export type PtBrMarkersFile = z.infer<typeof PtBrMarkersFile>;

export type Marker = { kind: string; match: string; hint?: string };

export type PtBrDetector = {
  version: number;
  detect(text: string, opts?: { ignoreIn?: string }): Marker[];
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function makePtBrDetector(file: PtBrMarkersFile): PtBrDetector {
  const terms = file.terms.map((t) => ({
    ...t,
    // All-caps terms (CPF, INSS) are acronyms: match case-sensitively.
    re:
      t.ptbr === t.ptbr.toUpperCase()
        ? new RegExp(`(?<![\\p{L}])${escapeRe(t.ptbr)}(?![\\p{L}])`, "gu")
        : new RegExp(`(?<![\\p{L}])${escapeRe(t.ptbr)}(?![\\p{L}])`, "giu"),
    exceptRes: (t.except ?? []).map((p) => new RegExp(escapeRe(p), "giu")),
  }));
  const patterns = file.patterns.map((p) => ({
    ...p,
    re: new RegExp(p.regex, p.flags.includes("g") ? p.flags : `${p.flags}g`),
    exceptSet: new Set((p.except ?? []).map((e) => e.toLowerCase())),
  }));

  return {
    version: file.version,
    detect(text, opts) {
      const found: Marker[] = [];
      for (const t of terms) {
        let masked = text;
        for (const re of t.exceptRes) masked = masked.replace(re, (m) => " ".repeat(m.length));
        for (const m of masked.matchAll(t.re))
          found.push({
            kind: t.kind === "spelling" ? "spelling" : "lexicon",
            match: m[0],
            hint: t.ptpt,
          });
      }
      const lexiconHits = new Set(found.map((f) => f.match.toLowerCase()));
      for (const p of patterns) {
        for (const m of text.matchAll(p.re)) {
          const match = (m[1] ?? m[0]).trim();
          const lower = match.toLowerCase();
          if (p.exceptSet.has(lower) || lexiconHits.has(lower)) continue;
          found.push({ kind: p.id, match, hint: p.hint });
        }
      }
      if (!opts?.ignoreIn) return found;
      // A model quoting the question (e.g. "«celular» é brasileiro") is not drifting.
      const source = opts.ignoreIn.toLowerCase();
      return found.filter((f) => !source.includes(f.match.toLowerCase()));
    },
  };
}

export function countWords(text: string): number {
  return text.match(/\p{L}+/gu)?.length ?? 0;
}
