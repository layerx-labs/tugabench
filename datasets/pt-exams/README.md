# pt-exams

Whole papers from the Portuguese national secondary exams (Exames Finais Nacionais, IAVE) of
2025 and 2026, with the official grading criteria (critérios de classificação) as answer key.
Items are transcribed from IAVE's own files in their original European Portuguese wording, so a
model sits the same paper as students and its result can be read as an exam grade.

All items are `status: "draft"` until a second person has checked each transcription and rubric
against the PDF.

## Legal basis

Parecer n.º 31/2016 of the Conselho Consultivo da Procuradoria-Geral da República (published in the
Diário da República, 2.ª série, Parte D, 4 August 2017) concludes that:

- the texts of the national exams are administrative decisions and therefore excluded from copyright
  protection under article 8.º, n.º 1 of the Código do Direito de Autor e dos Direitos Conexos
  (CDADC) (conclusions 7 and 8);
- article 8.º, n.º 2 CDADC excludes any right that would condition their reproduction (conclusion 10);
- their reuse falls under Lei n.º 26/2016 (access to and reuse of administrative documents)
  (conclusions 11 and 12);
- compilations of exams can still be protected (conclusion 9). For that reason this dataset uses only
  IAVE's own files, never third-party compilations, explanations or solutions.

Caveat: literary and other third-party excerpts quoted inside an exam (poems and prose in Português,
philosophers in Filosofia, historians, newspapers and statistics in História A and Economia A) may
carry their own copyright. The Parecer covers the exam as an administrative act, not necessarily
every work it quotes. Every item that quotes a third-party text has the licence
`Texto oficial do IAVE (CDADC art. 8.º; Parecer PGR 31/2016); inclui excerto de obra de terceiros (ver notes)`
and names the work in `notes`. The per-exam notes below list them, and flag the ones still under
copyright (e.g. José Tolentino Mendonça and Pedro Mexia in Português; Sandel, Levinson, Singer,
Al-Khalili, Hawking & Mlodinow and recent translations in Filosofia; Haffner, Ferro and SEDES in
História A).

The 2026 papers are published by EduQA, I.P., the public body that took over IAVE's external-assessment remit
(see Sources); they are the same kind of administrative act. The Economia A 2026 papers label the exam's own
invented data with «Fonte: © EduQA 2026»; it is transcribed as printed.

## Sources

iave.pt is unreachable (connection refused, last checked on 2026-11-30), so the 2025 papers and the four
2026 papers built first (Filosofia 1.ª and 2.ª fase, Biologia e Geologia 1.ª fase, História da Cultura e das
Artes 1.ª fase) were fetched from the Internet Archive's copies of IAVE's own URLs
(`https://web.archive.org/web/<timestamp>id_/<url>`, raw bytes). Those items' `source` gives the official
iave.pt URLs of the paper and of the critérios, plus the archive timestamps. PDFs are kept out of git
(`.sources/iave/`, ignored).

All other 2026 papers, and the final (VD) critérios of every 2026 paper, come from eduqa.pt, the site of the
Instituto de Educação, Qualidade e Avaliação, I.P. (EduQA), created by Decreto-Lei n.º 105/2025, which now
designs and publishes the national exams. eduqa.pt hosts IAVE's original files: the four 2026 papers above have
the same text on eduqa.pt as in IAVE's archived files. Each paper was checked before use (exam header with
prova, fase and year, «Prova NNN.V1/n.ª F.» footer, «VERSÃO 1» marker, cotações page). The critérios have the
same header and no «VERSÃO DE TRABALHO» watermark. 2026 items cite EduQA, I.P. (IAVE's successor, which published them) as author, with the eduqa.pt file URLs and
the two eduqa.pt listing pages per phase. Downloads are kept in `.sources/eduqa/2026/` (ignored).

- Only version 1 (V1) of each paper. V2 has the same items reordered; adapted versions (`Adp`, `vadp`) are
  skipped. Matemática A and História da Cultura e das Artes have a single version.
- Critérios: the final version (VD) for every 2026 paper (eduqa.pt) and for the 2025 papers where archived.
- The four 2026 papers first built from the working version (VT) were checked against eduqa.pt's final
  critérios: the text is identical apart from the «VERSÃO DE TRABALHO» watermark, and every page has the same
  number of images and vector drawings. No answer key or rubric changed. The 65 items keep their ids, inputs and
  rubrics; only `source` now cites the final critérios.

## How items are built

- Every item of each paper is either included or listed below as excluded, with its points and the
  reason. Items are excluded when answering needs a figure, map, graph, photo or drawing whose
  content the text can't convey. Tables are transcribed as text. Where an image is not reproduced
  but its official caption or legend is (and the critérios only use what the caption says), the item
  is kept and the input says so; these calls are listed under "Interpretações".
- `input` repeats every text or document an item depends on, with its citation line and, where items
  cite lines, the line numbers. Maths and science use LaTeX-like notation between `$…$`.
- Multiple choice → `mcq` with the V1 key. Items with a single all-or-nothing key (orderings,
  "select the three true statements", matching graded as a whole) → `exact` with variant forms in
  `acceptable`; these inputs end with one added sentence telling the model to put the answer on the
  «Resposta:» line (recorded in `notes`).
- Everything graded by levels, parameters or steps → `rubric`, built only from the official critérios:
  - criterion 1 carries the official reference content ("A resposta integra os aspetos seguintes…",
    scenarios, keys, the official resolution);
  - performance levels become a cumulative ladder: "Nível k ou superior" is worth the difference
    between the official points of level k and level k−1, so the rubric's maximum is the item's
    cotação and partial credit lands on the official level points;
  - parameters (e.g. Argumentação / Adequação conceptual / Comunicação, or Conteúdo / Correção
    linguística) get one ladder each, with official conditions (e.g. Comunicação scores zero when no
    other parameter reaches level 1) written into the criterion;
  - Matemática A, Física e Química A and Economia A calculation items get one criterion per official
    step (sub-steps where the critérios score them), using the first official process; other
    processes are described in criterion 1 and accepted as equivalent;
  - official zeroing notes ("mera transcrição do texto → zero pontos") become a negative criterion
    worth minus the cotação.
- `exam` records code, subject, year, phase, item number as printed, official points and
  `optional: true` for items in the paper's optional pool.
- Charts and diagrams are transcribed (as tables or lists, flagged in `notes`) only when every value the
  critérios use is printed in the figure or sits exactly on labelled gridlines (e.g. the marked points of
  straight supply and demand lines). Curves or bars whose values must be estimated make the item excluded.
- Items offered as alternatives (Matemática A 2026: «AE2018» vs «AE2023» Aprendizagens Essenciais) are
  transcribed in the AE2023 version only; the AE2018 alternative is described in `notes`.
- A multiple-choice item for which the critérios accept two keys (Física e Química A 2.ª fase 2026, 5.2:
  «(D) ou (B)») is scored with `exact` (answer plus `acceptable`) and a one-sentence answer-format instruction.

## Turning results into an exam grade

Each paper has compulsory items and an optional pool where only the best M answers count ("Dos
restantes N itens, apenas contribuem para a classificação final os M itens cujas respostas obtenham
melhor pontuação"). The exam grade on the 0–200 scale is

`Σ (score × points) over compulsory items + the M largest (score × points) among optional items`.

The harness reports the plain mean of item scores per task and category; computing the 0–200 grade
from the `exam` fields is not implemented yet. Because some items are excluded, a perfect run reaches
the "counted" column below, not 200.

Rubric scores are a judge's reading of the official descriptors, not a certified grade: general
deductions in the critérios gerais (e.g. Matemática A rounding and notation, Física e Química A error
types, Português word-count penalties beyond what is described in the item) are quoted as reference
text but only modelled as criteria where the per-item notes say so.

## Coverage

"Counted" = compulsory points included + the optional points that can count (best M of the included
optional items). "Listed" = the sum of cotações of all included items (optional pool counted in full).

| Exam                                | Paper         | Items included | Listed pts | Counted pts / 200 | Excluded (pts)                                                                                  |
| ----------------------------------- | ------------- | -------------- | ---------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| Português 639                       | 1.ª fase 2025 | 15 / 15        | 226        | 200               | none                                                                                            |
| Português 639                       | 2.ª fase 2025 | 14 / 15        | 182        | 156               | Grupo III (44): critical review of a cartoon                                                    |
| Português 639                       | 1.ª fase 2026 | 14 / 15        | 182        | 156               | Grupo III (44): critical review of a cartoon                                                    |
| Português 639                       | 2.ª fase 2026 | 15 / 15        | 226        | 200               | none                                                                                            |
| Filosofia 714                       | 1.ª fase 2025 | 18 / 18        | 222        | 200               | none                                                                                            |
| Filosofia 714                       | 2.ª fase 2025 | 18 / 18        | 222        | 200               | none                                                                                            |
| Filosofia 714                       | 1.ª fase 2026 | 18 / 18        | 222        | 200               | none                                                                                            |
| Filosofia 714                       | 2.ª fase 2026 | 18 / 18        | 222        | 200               | none                                                                                            |
| História A 623                      | 1.ª fase 2025 | 11 / 14        | 174        | 161               | I.1 (13), I.2 (13, opt.): painting; IV.1 (26): unlabelled line chart                            |
| História A 623                      | 2.ª fase 2025 | 12 / 14        | 193        | 180               | I.1 (13, opt.): frontispiece image; IV.4 (20): text inside an image                             |
| História A 623                      | 1.ª fase 2026 | 10 / 14        | 174        | 174               | I.1 (13), I.2 (13, opt.): illumination; II.3 (13): engraving style; IV.5 (13, opt.): caricature |
| História A 623                      | 2.ª fase 2026 | 13 / 14        | 200        | 174               | III.3 (26): map with values placed by country                                                   |
| Economia A 712                      | 1.ª fase 2025 | 22 / 22        | 220        | 200               | none (all charts have printed values, transcribed as tables)                                    |
| Economia A 712                      | 2.ª fase 2025 | 19 / 22        | 190        | 180               | 5.1 (10), 5.2 (10), 16 (10, opt.): unlabelled curves                                            |
| Economia A 712                      | 1.ª fase 2026 | 20 / 22        | 200        | 190               | 12 (10): shifting curves; 17 (10, opt.): scatter plot                                           |
| Economia A 712                      | 2.ª fase 2026 | 21 / 22        | 210        | 190               | 18 (10): Lorenz curves                                                                          |
| Matemática A 635                    | 1.ª fase 2025 | 17 / 18        | 228        | 186               | 10.2 (14): needs Figure 3                                                                       |
| Matemática A 635                    | 2.ª fase 2025 | 18 / 18        | 242        | 200               | none                                                                                            |
| Matemática A 635                    | 1.ª fase 2026 | 16 / 18        | 216        | 174               | 4.2 (14): vertex layout in Figure 2; 10 (12): points in Figure 5                                |
| Matemática A 635                    | 2.ª fase 2026 | 15 / 18        | 204        | 162               | 8.1 (12), 8.2 (14): cube layout; 11 (12): points in Figure 3                                    |
| Biologia e Geologia 702             | 1.ª fase 2025 | 23 / 28        | 187        | 179               | 5 items (45): map, graph, photo                                                                 |
| Biologia e Geologia 702             | 1.ª fase 2026 | 21 / 28        | 175        | 167               | 7 items (57): figures and graphs                                                                |
| Biologia e Geologia 702             | 2.ª fase 2026 | 24 / 28        | 196        | 172               | 4 items (36): fault sketches, aquifer figure, bar chart, graph                                  |
| Geografia A 719                     | 1.ª fase 2025 | 14 / 28        | 120        | 120               | 14 items (112): graphs, photos, maps                                                            |
| Geografia A 719                     | 1.ª fase 2026 | 15 / 26        | 128        | 128               | 11 items (88): unlabelled charts, maps                                                          |
| Geografia A 719                     | 2.ª fase 2026 | 15 / 26        | 128        | 120               | 11 items (88): maps, weather chart, photos, unlabelled bars                                     |
| Física e Química A 715              | 1.ª fase 2025 | 15 / 23        | 156        | 156               | 8 items (84): figures, graphs, image options, a sketch                                          |
| Física e Química A 715              | 1.ª fase 2026 | 17 / 23        | 180        | 170               | 6 items (60): spectrum, pH-meter display, image options, figure                                 |
| Física e Química A 715              | 2.ª fase 2026 | 19 / 23        | 198        | 178               | 4 items (42): molecular diagram, graph options, circuit and curve                               |
| História da Cultura e das Artes 724 | 1.ª fase 2026 | 8 / 15         | 120        | 120               | 7 items (116 listed; 80 counted): analysis of pictured works                                    |
| História da Cultura e das Artes 724 | 2.ª fase 2026 | 10 / 15        | 154        | 154               | 5 items (82; 46 counted): analysis of pictured works                                            |

Total: 505 items from 35 papers (2025: 18 papers; 2026: both phases of all nine subjects). Text-centred papers
(Português, Filosofia, História A, Economia A, Matemática A) are covered whole or nearly whole; the science,
Geografia and HCA papers only through their figure-free items, so their grades are not comparable with
students'.

### Missing for 2026

Nothing, for the nine subjects of this dataset. eduqa.pt has the version-1 paper and the final
critérios of both 2026 phases for all of them (checked on 2026-11-30), and all eighteen 2026 papers are
included. Not included: other subjects, the V2 and adapted versions (`Adp`, `vadp`) that eduqa.pt also
publishes, and the items excluded per paper (listed below).

## Per-exam notes

Written in Portuguese, as the papers are. Item numbers are as printed in version 1.

### Português (639), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-Port639-F1-2025-V1_net.pdf (archive 20250617223829); critérios: https://iave.pt/wp-content/uploads/2025/06/EX-Port639-F1-2025-CC-VD_net.pdf (archive 20250731181322, VD)
- Estrutura: 10 itens obrigatórios (I.1, I.2, I.4, I.5, I.7, II.1, II.3, II.4, II.7 — 13 pontos cada; III — 44 pontos) = 161; pool opcional: 3 melhores de 5 (I.3, I.6, II.2, II.5, II.6; 13 pontos cada) = 39; total 200
- Incluídos: 15 itens (todos), 226 pontos de cotação listados (obrigatórios 161, pool opcional 5 × 13 = 65, dos quais contam 39) → cobertura 200/200
- Excluídos: nenhum
- Interpretações:
  - Itens de resposta restrita (13 pts): C-ED (níveis 2/4/6/8/10) em escada cumulativa + CL (3 pts) em escada a partir da tabela oficial de erros tipo A/B; zero em C-ED implica zero em CL.
  - I.7 (exposição): C (8) + ED (3) + CL (2, tabela oficial).
  - III (texto de opinião, 44 pts): parâmetros A, B, C (10 cada) + CL (14, tabela oficial completa no critério). Desvio aos limites de extensão modelado como −5 só para desvios de 5 ou mais palavras (oficial: −1 por palavra, máx. 5); menos de 80 palavras → −44 (zero).
  - I.3 e I.6 como `exact` tudo-ou-nada (os critérios só dão a chave); acrescentada uma frase sobre o formato da linha «Resposta:».
  - Textos com numeração de linha/verso completa (o enunciado só numera de 5 em 5).
- Textos de terceiros citados:
  - I.1–I.3, I.7 → Luís de Camões, Os Lusíadas, IV, 51-53 (ed. A. J. da Costa Pimpão, MNE/IC, 2003) — domínio público, edição citada
  - I.4–I.7 → Fernando Pessoa, «D. Fernando, Infante de Portugal», Mensagem (ed. Cabral Martins/Zenith, Assírio & Alvim, 2014) — domínio público, edição citada
  - II.1–II.7 → José Tolentino Mendonça, O Que É Amar Um País (Quetzal) — protegido por direito de autor

### Português (639), 2.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/07/EX-Port639-F2-2025-V1_net.pdf (archive 20250731184000); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-Port639-F2-2025-CC-VD_net.pdf (archive 20251110044009, VD)
- Estrutura: 10 itens obrigatórios (I.1, I.2, I.4, I.5, I.7, II.1, II.2, II.5, II.6 — 13 pontos cada; III — 44 pontos) = 161; pool opcional: 3 melhores de 5 (I.3, I.6, II.3, II.4, II.7; 13 pontos cada) = 39; total 200
- Incluídos: 14 itens, 182 pontos de cotação listados (obrigatórios 117, pool opcional 5 × 13 = 65, dos quais contam 39) → cobertura 156/200
- Excluídos:
  - Grupo III — 44 pontos — apreciação crítica do cartoon «Reflorestação» (Victor Solís, World Press Cartoon 2022): exige ver a imagem
- Interpretações:
  - Mesma modelação de rubricas que na 1.ª fase (C-ED + CL em escada; I.7 com C + ED + CL).
  - I.2 e I.4: grelhas oficiais com nível 1 próprio («refere … mas sem explicitar/relacionar») e sem a alternativa «apenas um tópico»; respeitado.
  - I.3 e I.6 como `exact` tudo-ou-nada; frase de formato acrescentada.
  - II.4: o sublinhado do enunciado («o», «grandeza») é assinalado com _traços baixos_ e uma frase explicativa.
  - I.7 inclui também o poema da Parte A (contexto que o examinando tem).
- Textos de terceiros citados:
  - I.1–I.3, I.7 → Fernando Pessoa / Alberto Caeiro, poema XXXIX (Poesia de Alberto Caeiro, Assírio & Alvim, 2014) — domínio público, edição citada
  - I.4–I.6 → Padre António Vieira, Sermão de Santo António (aos Peixes) (ed. Margarida Vieira Mendes, Seara Nova, 1978) — domínio público, edição citada
  - I.7 → Martim Codax, «Ai ondas, que eu vim veer» (A Lírica Galego-Portuguesa, Editorial Comunicação, 1985) — domínio público, edição citada
  - II.1–II.7 → Pedro Mexia, «Camões em Macau», Lá Fora (Tinta-da-china, 2018) — protegido por direito de autor
  - III (excluído) → cartoon de Victor Solís

### Português (639), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/portugues_prova_639_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/portugues_prova_639_cc.pdf (eduqa.pt, VD)
- Estrutura: 10 itens obrigatórios (I.1, I.2, I.4, I.5, I.7, II.1, II.2, II.6, II.7 — 13 pontos cada; III — 44 pontos) = 161; pool opcional: 3 melhores de 5 (I.3, I.6, II.3, II.4, II.5; 13 pontos cada) = 39; total 200
- Incluídos: 14 itens, 182 pontos de cotação listados (obrigatórios 117, pool opcional 65, dos quais contam 39) → cobertura 156/200
- Excluídos:
  - Grupo III — 44 pontos — apreciação crítica de um cartoon de Javad Takjoo: exige ver a imagem
- Interpretações:
  - Mesma modelação de rubricas que em 2025 (C-ED 2/4/6/8/10 + CL 3; I.7 com C 2/4/6/8 + ED 1/2/3 + CL 2).
  - I.3 e I.6 como `exact` tudo-ou-nada; frase de formato acrescentada.
  - Os dois excertos da Parte A têm numeração contínua (1–19 e 20–38), verificada com os números de margem do enunciado.
- Textos de terceiros citados:
  - I.1–I.3 → José Saramago, Memorial do Convento (Caminho, 1998) e O Ano da Morte de Ricardo Reis (Caminho, 2007) — protegidos por direito de autor
  - I.4–I.6 → Cesário Verde, «O Sentimento dum Ocidental» (INCM, 2015) — domínio público, edição citada
  - II.1–II.7 → Miguel Marcelino, «Paisagem sonora», Público – P2, 2025 — protegido
  - III (excluído) → cartoon de Javad Takjoo

### Português (639), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-Port639-F2-2026-V1_net.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-Port639-F2-2026-CC-VD_net.pdf (eduqa.pt, VD)
- Estrutura: 10 itens obrigatórios (I.1, I.2, I.4, I.5, I.7, II.1, II.3, II.4, II.7 — 13 pontos cada; III — 44 pontos) = 161; pool opcional: 3 melhores de 5 (I.3, I.6, II.2, II.5, II.6) = 39; total 200
- Incluídos: 15 itens (todos), 226 pontos de cotação listados → cobertura 200/200
- Excluídos: nenhum
- Interpretações:
  - Grupo III (texto de opinião): descritores e tabela de CL idênticos aos da 1.ª fase de 2025; a rubrica desse item foi reutilizada sem alterações (incluindo a modelação do desvio de extensão como −5 e do texto com menos de 80 palavras como −44).
  - I.7: os níveis 2 e 3 do parâmetro C reproduzem a redação oficial (que repete «adequadamente»).
  - Parte B (Frei Luís de Sousa): os nomes das personagens ocupam linhas próprias, contadas na numeração (confirmado pelas referências de linha dos critérios: «Tu chamas-te…» l. 16; «É verdade.» l. 18).
- Textos de terceiros citados:
  - I.1–I.3 → Eugénio de Andrade, «Agora as palavras», O Sal da Língua (1996) — protegido; Fernando Pessoa / Alberto Caeiro (Assírio & Alvim, 2009) — domínio público, edição citada
  - I.4–I.6 → Almeida Garrett, Frei Luís de Sousa (ed. João Dionísio, INCM, 2022) — domínio público, edição citada
  - II.1–II.7 → Elsa de Barros, «As virtudes do pensamento lento», Público – P2, 2024 — protegido (inclui citação de Byung-Chul Han)

### Filosofia (714), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-Fil714-F1-2025_V1_net.pdf (archive 20250717152131); critérios: https://iave.pt/wp-content/uploads/2025/06/EX-Fil714-F1-2025-CC-VD_net.pdf (archive 20250717152131, VD)
- Estrutura: 12 itens obrigatórios (1., 5.2., 6., 7. a 11 pts; 9.1., 9.2., 10.–15. a 14 pts) = 156 pts; pool opcional: melhores 4 de 6 (2., 3., 4., 5.1., 8.1., 8.2.; 11 pts cada) = 44 pts; total 200
- Incluídos: 18 itens (todos), 222 pontos de cotação listados (obrigatórios 156, pool opcional 66 dos quais contam 44) → cobertura de 200/200
- Excluídos: nenhum (a prova não tem figuras)
- Interpretações:
  - Itens por níveis convertidos em escadas cumulativas (ex.: 4/8/11/14 → +4/+4/+3/+3); itens com parâmetros (Argumentação, Adequação conceptual, Clarificação/Problematização, Comunicação) com uma escada por parâmetro.
  - Nota «mera transcrição do texto → zero pontos» (9.2., 10.) como critério negativo de −14.
  - Regra da Comunicação (zero se nenhum outro parâmetro atingir o nível 1) incluída no texto dos critérios de Comunicação.
  - Cenários de resposta oficiais (11., 12., 15.) transcritos integralmente nos aspetos de referência, com a nota oficial de que são apenas ilustrativos.
- Textos de terceiros citados:
  - 5.1., 5.2. → S. Hawking e L. Mlodinow, O Grande Desígnio, Gradiva, 2011
  - 8.1., 8.2. → Jim Al-Khalili, O Prazer da Ciência, Temas e Debates, 2024
  - 9.1., 9.2. → M. Sandel, O Descontentamento da Democracia, Presença, 2023
  - 10. → I. Kant, Fundamentação da Metafísica dos Costumes, trad. Edições 70, 2009 (original em domínio público; tradução protegida)
  - 12. → J. Levinson, Investigações Estéticas, Ed. Afrontamento, 2020

### Filosofia (714), 2.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/07/EX-Fil714-F2-2025_V1_net.pdf (archive 20250731184732); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-Fil714-F2-2025-CC-VD_net.pdf (archive 20251107153805, VD)
- Estrutura: 12 itens obrigatórios (1., 4., 5., 9. a 11 pts; 11.–18. a 14 pts) = 156 pts; pool opcional: melhores 4 de 6 (2., 3., 6., 7., 8., 10.; 11 pts cada) = 44 pts; total 200
- Incluídos: 18 itens (todos), 222 pontos de cotação listados (obrigatórios 156, pool opcional 66 dos quais contam 44) → cobertura de 200/200
- Excluídos: nenhum (a prova não tem figuras)
- Interpretações:
  - Escadas cumulativas por nível (ex.: 4/9/14 → +4/+5/+5) e por parâmetro (item 16: Problematização 2/3, Clarificação 1/3/4, Argumentação 3/5, Comunicação 1/2).
  - 11.: a nota oficial que impede o nível 3 (indicar incorretamente que as partes não conhecem os bens sociais primários ou as diferentes conceções do bem) foi colocada no critério do nível 3.
  - 16.: os dois percursos (A e B) e respetivos cenários foram transcritos como aspetos de referência alternativos.
  - Regra da Comunicação incluída no texto dos critérios de Comunicação.
- Textos de terceiros citados:
  - 7. → T. Kuhn, A Estrutura das Revoluções Científicas, Guerra & Paz, 2009
  - 10. → R. Nozick, Anarquia, Estado e Utopia, Edições 70, 2009
  - 16. → G. W. Leibniz, Diálogo sobre a Liberdade Humana e a Origem do Mal (tradução do IAVE a partir de Philosophical Essays, Hackett, 1989; original em domínio público)
  - 18. → P. Singer, Ética no Mundo Real, Edições 70, 2024

### Filosofia (714), 1.ª fase 2026

- Enunciado: https://iave.pt/wp-content/uploads/2026/06/EX-Fil714-F1-2026_V1_net.pdf (archive 20261007065405); critérios: https://iave.pt/wp-content/uploads/2026/06/EX-Fil714-F1-2026-CC-VT-net.pdf (archive 20261007065405, VT)
- Critérios na versão definitiva (VD), obtidos em eduqa.pt: https://eduqa.pt/wp-content/uploads/2026/07/filosofia_714_cc.pdf. Texto idêntico ao da VT (só sem a marca «VERSÃO DE TRABALHO»; mesmo número de imagens e de desenhos por página), pelo que nenhuma chave ou rubrica mudou; só o campo `source` dos itens passou a citar a VD. Enunciado também publicado em https://eduqa.pt/wp-content/uploads/2026/06/filosofia_prova_714_enunciado.pdf (texto idêntico ao do arquivo).
- Estrutura: 12 itens obrigatórios (2, 6, 8, 9 a 11 pontos; 11–18 a 14 pontos) = 156; pool opcional: melhores 4 de 6 (1, 3, 4, 5, 7, 10; 11 pontos cada) = 44; total 200
- Incluídos: 18 itens (todos), 222 pontos de cotação listados (obrigatórios 156, pool opcional 66, dos quais contam 44) → cobertura 200/200
- Excluídos: nenhum
- Interpretações:
  - Itens de resposta por níveis → escada cumulativa (nível 1 = 4; +5; +5 → 14). Itens por parâmetros → uma escada por parâmetro; nota oficial sobre Comunicação = 0 incluída no texto do critério.
  - Item 13: nota oficial «mera transcrição do texto → zero pontos» como critério negativo (−14).
  - Item 3: fórmulas das opções transcritas da imagem da página (texto do PDF ilegível); notação ¬ ∧ ∨ → ∴.
  - Itens construídos com a versão de trabalho (VT); confirmados com a VD (sem alterações).
- Textos de terceiros citados:
  - 7 → S. Blackburn, As Grandes Questões da Filosofia (Gradiva, 2018)
  - 10 → J. Rawls, Uma Teoria da Justiça (Presença, 2001)
  - 12 → D. Hume, Investigação sobre o Entendimento Humano (Edições 70, 1985)
  - 13, 14 → T. Kuhn, A Estrutura das Revoluções Científicas (Guerra e Paz, 2009)
  - 16 → N. Warburton, Elementos Básicos de Filosofia (Gradiva, 2007)
  - 18 → Parlamento Europeu, «Bem-estar e proteção dos animais: a legislação da UE» (europarl.europa.eu)

### Filosofia (714), 2.ª fase 2026

- Enunciado: https://iave.pt/wp-content/uploads/2026/07/EX-Fil714-F2-2026_V1_net.pdf (archive 20261007065405); critérios: https://iave.pt/wp-content/uploads/2026/07/EX-Fil714-F2-2026-CC-VT_net.pdf (archive 20261007065405, VT)
- Critérios na versão definitiva (VD), obtidos em eduqa.pt: https://eduqa.pt/wp-content/uploads/2026/07/EX-Fil714-F2-2026-CC-VD_net.pdf. Texto idêntico ao da VT (só sem a marca «VERSÃO DE TRABALHO»; mesmo número de imagens e de desenhos por página), pelo que nenhuma chave ou rubrica mudou; só o campo `source` dos itens passou a citar a VD. Enunciado também publicado em https://eduqa.pt/wp-content/uploads/2026/07/EX-Fil714-F2-2026_V1_net.pdf (texto idêntico ao do arquivo).
- Estrutura: 12 itens obrigatórios (1, 2, 6, 7 a 11 pontos; 11–18 a 14 pontos) = 156; pool opcional: melhores 4 de 6 (3, 4, 5, 8, 9, 10; 11 pontos cada) = 44; total 200
- Incluídos: 18 itens (todos), 222 pontos de cotação listados (obrigatórios 156, pool opcional 66, dos quais contam 44) → cobertura 200/200
- Excluídos: nenhum
- Interpretações:
  - Mesma conversão níveis/parâmetros → escadas cumulativas; nota oficial sobre Comunicação = 0 incluída no texto do critério.
  - Item 2: fórmulas das opções transcritas da imagem da página (texto do PDF ilegível).
  - Item 9: «H2O» transcrito como «H₂O» (índice no original). Item 10: itálicos de «a priori»/«a posteriori» perdidos (nota no item).
  - Itens construídos com a versão de trabalho (VT); confirmados com a VD (sem alterações).
- Textos de terceiros citados:
  - 3 → N. Warburton, Pensar de A a Z (Bizâncio, 2012)
  - 7 → R. Descartes, Meditações sobre a Filosofia Primeira (Edições 70, 2024; tradução)
  - 10 → D. Hume, Investigação sobre o Entendimento Humano (Edições 70, 2020; tradução)
  - 14 → K. Popper, Conjeturas e Refutações (Almedina, 2003; tradução)
  - 17 → C. Darwin, Autobiografia (Relógio D'Água, 2004; tradução)
  - 18 → M. Sandel, Justiça – Fazemos o Que Devemos? (Presença, 2011; tradução)

### História A (623), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-HistA623-F1-2025-V1_net.pdf (archive 20250731181138); critérios: https://iave.pt/wp-content/uploads/2025/06/EX-HistA623-F1-2025-CC-VD_net.pdf (archive 20250717152131, VD)
- Estrutura: 10 itens obrigatórios (I.1, II.1–II.4, III.1, III.3, III.4, IV.1, IV.3) = 174 pontos; pool opcional: melhores 2 de 4 (I.2, III.2, III.5, IV.2; 13 pontos cada) = 26; total 200
- Incluídos: 11 itens, 174 pontos de cotação (obrigatórios 135 de 174; pool opcional 3 de 4 itens, 39 pontos, dos quais contam 26)
- Excluídos:
  - I.1 — 13 — escolha múltipla sobre a pintura reproduzida (Bartolomeo di Giovanni Corradini, O nascimento da Virgem); requer a imagem.
  - I.2 (opcional) — 13 — escolha múltipla sobre a construção do espaço pictórico da mesma pintura; requer a imagem.
  - IV.1 — 26 — resposta extensa que exige integrar os documentos 1, 2 e 3; o documento 2 é um gráfico de linhas (alunos no ensino superior, leitores, recetores de rádio, 1953-1973) sem valores impressos, pelo que o nível máximo do parâmetro D é inatingível sem a imagem.
- Interpretações:
  - Níveis de desempenho e parâmetros (A Conteúdos/Identificação e Comparação, B Documentos, C Comunicação) convertidos em escadas cumulativas por parâmetro; a nota oficial «resposta sem nível 1 em A tem zero nos restantes parâmetros» repetida nos critérios de B e C.
  - II.1 (ordenação) e II.4 (imagem B): imagens não reproduzidas; as legendas oficiais identificam os acontecimentos/mensagem e bastam para responder. II.1 e III.2 como `exact` (chaves dicotómicas), com frase acrescentada a pedir a resposta na linha «Resposta:».
  - II.2: caricatura (doc. 2) não reproduzida; incluída porque a legenda numerada e a fala de Lorde Salisbury (texto oficial) cobrem as leituras aceites pelos critérios.
  - II.3: imagem D não reproduzida; alguns tópicos do doc. 1 nos critérios são visuais (comício, «Elixir Republicano»), mas a legenda permite fundamentar com o bilhete-postal / diretor do jornal O Mundo. Inclusão discutível; rever.
  - III.4 (completamento, 7/11/15): o descritor do nível 1 («apenas (a) e (b) OU apenas (c) e (d)») reformulado como «pelo menos» para a escada cumulativa.
  - Textos com linhas numeradas como no enunciado (itens III.5 e IV.2 citam linhas).
- Textos de terceiros citados:
  - II.2 → caricatura «A partilha d’África», Pontos nos ii (Rafael Bordalo Pinheiro), 1890 (domínio público; só legenda/fala).
  - II.3 → João Pais Pinto, jornal A República, 7/4/1891 (domínio público).
  - III.1, III.2, III.5 → António Ferro, A Idade do jazz-band, Portugália, 1924 (autor m. 1956: protegido até 31/12/2026).
  - III.1, III.3 → «Anunciação», Ordem Nova, 1 (1926).
  - IV.2 → E. Rui Vilar e A. Sousa Gomes, SEDES: dossier 70/72, Moraes Editores, 1973 (protegido).

### História A (623), 2.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/07/EX-HistA623-F2-2025-V1_net.pdf (archive 20250731183637); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-HistA623-F2-2025-CC-VD_net.pdf (archive 20251110050401, VD)
- Estrutura: 10 itens obrigatórios (II.2, II.3, II.4, III.1, III.2, III.4, IV.1–IV.4) = 174 pontos; pool opcional: melhores 2 de 4 (I.1, I.2, II.1, III.3; 13 pontos cada) = 26; total 200
- Incluídos: 12 itens, 193 pontos de cotação (obrigatórios 154 de 174; pool opcional 3 de 4 itens, 39 pontos, dos quais contam 26)
- Excluídos:
  - I.1 (opcional) — 13 — identificar as duas afirmações comprovadas pelo frontispício de Os Lusíadas (chave II e IV): depende de elementos visuais da imagem (decoração clássica, impressão).
  - IV.4 — 20 — fundamentar uma consequência com a imagem A do doc. 1: os critérios citam texto impresso dentro da imagem (notícia sobre a audiência papal, «movimentos terroristas que atacam as fronteiras portuguesas»), que a legenda não contém.
- Interpretações:
  - Níveis/parâmetros convertidos em escadas cumulativas; nota oficial sobre o parâmetro A repetida nos restantes parâmetros.
  - I.2, IV.1, IV.2: imagens não reproduzidas; as legendas oficiais bastam. IV.1 como `exact` (chave dicotómica B, D, C, A) com frase acrescentada sobre a linha «Resposta:».
  - II.3 (resposta extensa, 26): doc. 2 é caricatura não reproduzida; incluído porque a legenda numerada e a frase-legenda oficiais transcrevem a informação usada pelas leituras dos critérios (défice, impostos, imposto do selo, Fontes Pereira de Melo, ministro da Fazenda). Inclusão discutível; rever. Doc. 1 transcrito como tabela.
  - III.4 (completamento, 7/11/15): descritor do nível 1 lido como «pelo menos (a) e (b) OU (c) e (d)».
  - Textos com linhas numeradas como no enunciado (II.1, II.2, III.3 citam linhas).
- Textos de terceiros citados:
  - I.2 → frontispício de Os Lusíadas, 1572 (domínio público; só legendas).
  - II.1, II.2, II.3 → Mariano Pina, O espectro, n.º 1, 1890 (domínio público); II.3 → caricatura «A Paixão Popular», O António Maria (Rafael Bordalo Pinheiro), 1880 (domínio público).
  - III.2 → Philipp Bouhler, Kampf um Deutschland, 1939 (autor m. 1945; tradução do IAVE).
  - III.1, III.2, III.3 → Sebastian Haffner, História de um alemão, trad. Dom Quixote, 2005 (protegido).
  - IV.3 → discurso de Amílcar Cabral na ONU, 1972, arquivo Casa Comum (autor m. 1973: protegido).

### História A (623), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/historia_a_prova_623_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/historia_a_prova_623_cc.pdf (eduqa.pt, VD)
- Estrutura: 10 itens obrigatórios (I.1, II.1, II.2, II.3, III.1, III.2, III.4, IV.1, IV.2, IV.3) = 174; pool opcional: melhores 2 de 4 (I.2, III.3, IV.4, IV.5; 13 pontos cada) = 26; total 200
- Incluídos: 10 itens, 174 pontos (obrigatórios 148 de 174; pool opcional 2 de 4, ambos contam) → cobertura 174/200
- Excluídos:
  - I.1 — 13 — consequência da abertura de rotas evidenciada na iluminura de António de Holanda (Adoração dos Magos); requer a imagem
  - I.2 (opcional) — 13 — contributo português evidenciado na mesma iluminura; requer a imagem
  - II.3 — 13 — movimento artístico de uma gravura (Walter Crane), reconhecível só pelo estilo da imagem
  - IV.5 (opcional) — 13 — afirmações comprovadas pela caricatura C do documento 1
- Interpretações:
  - II.1: completamento (7/11/15) com o descritor do nível 1 lido como «pelo menos (a) e (b) OU (c) e (d)», como em 2025.
  - II.2 (resposta extensa, 26): gravura do documento 3 não reproduzida; transcrita a legenda oficial (12 inscrições), que cobre quase todas as leituras dos critérios (o barrete frígio é visual). A numeração 2–6 da legenda foi inferida da ordem da coluna. Tabela do documento 1 linearizada.
  - IV.1 (ordenação) e IV.2: imagens não reproduzidas; as legendas oficiais situam os acontecimentos. IV.1 como `exact` (chave B, D, A, C).
  - Numeração das linhas dos documentos verificada com as referências do enunciado (III.3 → doc. 2, ll. 3-5; IV.4 → doc. 2, ll. 10-11).
- Textos de terceiros citados:
  - II.2 → Eça de Queirós, Textos de Imprensa III (Imprensa Nacional, 2024) — domínio público, edição citada; legenda de Walter Crane (1896) — domínio público; dados de Robert C. Allen (2019)
  - III.1–III.3 → intervenções no Senado (Diário das sessões, 1923) — texto parlamentar oficial
  - IV.3, IV.4 → Thomas Friedman, The New York Times, 2003 (tradução do IAVE) — protegido

### História A (623), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-HistA623-F2-2026-V1_net.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-HistA623-F2-2026-CC-VD.pdf (eduqa.pt, VD)
- Estrutura: 10 itens obrigatórios (I.1, II.1, II.2, III.1, III.3, III.4, III.5, IV.1, IV.3, IV.4) = 174; pool opcional: melhores 2 de 4 (I.2, II.3, III.2, IV.2; 13 pontos cada) = 26; total 200
- Incluídos: 13 itens, 200 pontos de cotação listados (obrigatórios 148 de 174; pool opcional completo, 52, dos quais contam 26) → cobertura 174/200
- Excluídos:
  - III.3 — 26 — resposta extensa que exige integrar o documento 2, um mapa da Europa nos anos 30 com regimes, greves e percentagens de desemprego e de quebra da produção colocadas sobre os países (não transcritível sem interpretar o mapa)
- Interpretações:
  - I.1 e I.2: pintura (André Reinoso, Pregação de S. Francisco Xavier em Goa) não reproduzida; a legenda basta para as chaves (missionação; culto dos santos e das imagens) — a rever.
  - III.1 (ordenação), III.2 e III.5: imagens do documento 1 não reproduzidas; as legendas oficiais (anúncio «Todos têm um automóvel, exceto nós», cartaz «Mais metal, mais armas!») sustentam as chaves. III.1 e III.2 como `exact` (B, D, C, A; II e IV) — III.2 a rever.
  - IV.4 (completamento 7/11/15): descritor do nível 1 lido como «pelo menos».
  - II.2: um excerto citado nos critérios («este foi tratado […] com todo o desprezo») não consta do documento 2 da versão 1; mantido como nos critérios.
- Textos de terceiros citados:
  - II.1–II.3 → Duas palavras sobre os serviços e o mérito do sr. José Bernardo da Silva Cabral (1845) e José Liberato Freire de Carvalho, A Carta e os seus vinte e dois annos de idade (1848) — domínio público
  - IV.1–IV.3 → Francisco Sá Carneiro, Textos, 3.º vol. (Alêtheia, 2010) — protegido
  - (Excluído III.3 cita Geórgi Dimitrov, 1935)

### Economia A (712), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-EconA712-F1-2025-V1_net.pdf (archive 20250717152131); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-EconA712-F1-2025-CC-VD_net.pdf (archive 20250731181703, VD)
- Estrutura: 16 itens obrigatórios × 10 = 160 (1, 2, 3.1, 4.1, 5, 7, 8, 9.1, 10, 11.1, 12.1, 12.2, 13, 14, 15, 16); pool opcional: melhores 4 de 6 (3.2, 4.2, 6.1, 6.2, 9.2, 11.2), 10 pontos cada = 40; total 200
- Incluídos: 22 itens (todos), 220 pontos de cotação listados (obrigatórios 160, pool opcional 60, dos quais contam 40) — cobertura de 200/200
- Excluídos: nenhum
- Interpretações:
  - Gráficos 1, 2, 3, 4, 5 e 6 têm todos os valores rotulados no enunciado; os valores foram transcritos em tabela (os gráficos não são reproduzidos). No Gráfico 2 (círculos), as taxas de variação vêm da tabela que faz parte do próprio gráfico e as taxas de cobertura dos rótulos dos círculos.
  - 4.1 (selecionar três afirmações; 10 ou 0 pontos): `exact` com resposta «I, III, V» e permutações/separadores; acrescentada uma frase sobre o formato da linha «Resposta:».
  - 5 e 15 («complete o texto», níveis por n.º de opções corretas: 2→3, 3→7, 4→10): `rubric` em escada (3 + 4 + 3).
  - 11.1 (etapas): um critério por passo oficial (5 × 2 pontos); desvalorizações de 1–2 pontos por erros de transcrição/cálculo ficam como texto de referência; omissão da unidade → critério negativo −1.
  - 12.1 (parâmetros A 2, B 6, C 2): escada por parâmetro.
- Textos de terceiros citados:
  - 3.1, 3.2 → N. Gregory Mankiw, Introdução à Economia (Elsevier, 2001) — «Baseado em»
  - 7 → Tatiana Costa, Jornal i, «Densidade Populacional…» — «Baseado em»
  - 8 → ATTAC, Uma Economia ao Serviço do Homem (Fim de Século, 2002) — «Baseado em»
  - 10 → David A. Moss, Economia para Todos (Texto Editores, 2016) — «Baseado em»
  - 12.1, 12.2 → Conselho das Finanças Públicas, Evolução Orçamental das AP em 2022 e em 2023 (texto institucional) — «Baseado em»
  - Tabelas/gráficos com dados estatísticos do INE, Pordata/Eurostat e Banco de Portugal (dados, não texto literário).

### Economia A (712), 2.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/07/EX-EconA712-F2-2025-V1_net.pdf (archive 20250731184611); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-EconA712-F2-2025-CC-VD_net.pdf (archive 20251112090757, VD)
- Estrutura: 16 itens obrigatórios × 10 = 160 (1, 2, 3, 4, 5.1, 5.2, 5.3, 6.2, 7.1, 7.2, 8.3, 10, 11, 12, 13, 15); pool opcional: melhores 4 de 6 (6.1, 8.1, 8.2, 9, 14, 16), 10 pontos cada = 40; total 200
- Incluídos: 19 itens, 190 pontos de cotação listados (obrigatórios 140 de 160; pool opcional 5 de 6 itens = 50, dos quais contam 40) — cobertura efetiva 180/200
- Excluídos:
  - 5.1 — 10 (obrigatório) — exige ler as coordenadas dos pontos do Gráfico 2 (fronteiras de produção das empresas E e F), que não estão rotulados nem constam do texto
  - 5.2 — 10 (obrigatório) — idem (combinações de W e Z lidas no Gráfico 2)
  - 16 — 10 (pool opcional) — exige ler as curvas da procura e da oferta do Gráfico 3 (pontos não rotulados)
- Interpretações:
  - 5.3 incluído sem o Gráfico 2 (não é necessário para este item); nota no input.
  - 5.3 (10 ou 0 pontos, chave «a) – 2; b) – 3») e 13 (selecionar três afirmações, chave «II, III e V»): `exact` com variantes; acrescentada uma frase sobre o formato da linha «Resposta:».
  - Gráfico 1 (item 4): valores todos rotulados, transcritos em tabela.
  - 2 («complete o texto», 2→3, 3→7, 4→10): `rubric` em escada.
  - 8.3 (etapas): um critério por passo oficial (5 × 2 pontos); desvalorizações de 1–2 pontos como texto de referência; omissão da unidade → critério negativo −1.
  - 15 (parâmetros A 2, B 6 com níveis 2/4/6, C 2): escada por parâmetro.
- Textos de terceiros citados:
  - 3 → ATTAC, Uma Economia ao Serviço do Homem (Fim de Século, 2002) — «Baseado em»
  - 7.1, 7.2 → efacont.pt (InvestEU) e pessoas2030.gov.pt — «Baseado em»
  - 11 → David A. Moss, Economia Para Todos (Texto Editores, 2016) — «Baseado em»
  - 13 → portal da União Europeia (european-union.europa.eu), página do BCE (texto institucional)
  - 4, 15 → textos do INE (institucionais); tabelas com dados do INE e Eurostat.

### Economia A (712), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/economia_prova_712_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/economia_prova_712_cc.pdf (eduqa.pt, VD)
- Estrutura: 16 itens obrigatórios × 10 = 160 (1, 2, 3, 4.1, 5, 6.1, 6.2, 7.2, 8, 10, 12, 13.1, 13.2, 14, 15, 16); pool opcional: melhores 4 de 6 (4.2, 7.1, 9, 11.1, 11.2, 17) = 40; total 200
- Incluídos: 20 itens, 200 pontos de cotação listados (obrigatórios 150 de 160; pool opcional 5 de 6 itens, dos quais contam 40) → cobertura 190/200
- Excluídos:
  - 12 — 10 (obrigatório) — afirmações sobre as deslocações das curvas da procura e da oferta nos Gráficos 3 e 4 (curvas sem valores rotulados)
  - 17 — 10 (opcional) — leitura do diagrama de dispersão do Gráfico 5 (regiões sem valores)
- Interpretações:
  - 3: Gráfico 1 transcrito como tabela de procura/oferta — as duas retas são definidas por pontos marcados sobre as interseções da grelha (a chave oficial, 50 → 60 milhares de unidades, confirma a leitura).
  - 4.1 e 4.2: os pontos P, G, K, F, T, S, H do Gráfico 2 estão sobre a grelha (P e G com 108 e 105 rotulados no eixo); coordenadas transcritas em tabela.
  - 10: Figura 1 (fluxos do mercado de trabalho) — todos os valores impressos, transcritos com o sentido das setas.
  - 6.2 (completamento, 2→3, 3→7, 4→10) em escada; 14 por etapas (um critério por passo do 1.º processo; 2.º processo no critério 1; unidade/arredondamento → −1); 16 por parâmetros (A 1/2, B 3/6, C 1/2).
  - Os gráficos e tabelas com dados fictícios têm «Fonte: © EduQA 2026» no enunciado; transcrito tal como impresso.
- Textos de terceiros citados:
  - 3 → Nuno Crespo e Nádia Simões, Uma Viagem ao Mundo das Ideias Económicas (2021) — «Baseado em»
  - 8 → Pedro Adão e Silva, Relatório do Estado da Nação (IPPS-ISCTE, 2025) — «Baseado em»
  - 13.1, 13.2, 16 → Banco de Portugal, Boletim Económico (texto institucional); tabelas com dados do INE

### Economia A (712), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-EconA712-F2-2026-V1.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-EconA712-F2-2026-CC-VD_net.pdf (eduqa.pt, VD)
- Estrutura: 16 itens obrigatórios × 10 = 160 (1, 2, 3, 4, 5, 6.2, 7, 8, 10, 11, 12.1, 13, 14.2, 16, 18, 19); pool opcional: melhores 4 de 6 (6.1, 9, 12.2, 14.1, 15, 17) = 40; total 200
- Incluídos: 21 itens, 210 pontos de cotação listados (obrigatórios 150 de 160; pool opcional completo, 60, dos quais contam 40) → cobertura 190/200
- Excluídos:
  - 18 — 10 (obrigatório) — justificar com as curvas de Lorenz do Gráfico 4 (valores não rotulados; os critérios usam leituras aos 30% e aos 70% da população)
- Interpretações:
  - 6.1: Gráfico 1 (curvas A, A1 e B) transcrito pelos pontos marcados sobre a grelha; a chave oficial (I, III e V) verifica-se com os pontos transcritos. `exact`.
  - 10 (Gráfico 2), 15 (Gráfico 3) e 17 (Tabela 6): todos os valores estão rotulados e foram transcritos em tabela/lista.
  - 13: níveis oficiais 2/4/6/8/10 não aninhados (o nível 4 não exige o 1.º tópico); escada cumulativa com nota ao juiz.
  - 5 (completamento) em escada 3/7/10; 11 por etapas (1.º processo; 2.º processo no critério 1; unidade/arredondamento → −1); 10 por parâmetros.
- Textos de terceiros citados:
  - 7 → Expresso e Dinheiro Vivo — «Baseado em»
  - 16 → Nuno Crespo e Nádia Simões, Uma Viagem ao Mundo das Ideias Económicas – vol. II (2024) — texto adaptado, protegido
  - 5, 13 → Parlamento Europeu e Compete 2030 (textos institucionais); tabelas com dados do INE e do Banco de Portugal

### Matemática A (635), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-MatA635-F1-2025_net.pdf (archive 20261010152525; versão única, sem V1/V2; texto idêntico ao ficheiro `_net-1.pdf`, archive 20250723152502); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-MatA635-F1-2025-CC-VD_net.pdf (archive 20250717152131, VD)
- Estrutura: 12 itens obrigatórios (1, 2.1, 2.2, 3, 5, 6, 8, 10.1, 10.2, 11, 13, 15; 158 pontos); pool opcional: melhores 3 de 6 (4, 7, 9, 12.1, 12.2, 14; 14 pontos cada, 42); total 200
- Incluídos: 17 itens, 186 pontos de cotação (obrigatórios 144 de 158; pool opcional completo, 6 itens, 42 de 42)
- Excluídos:
  - 10.2. — 14 pontos (obrigatório) — determinar C exige saber que a aresta [BC] é paralela à reta DF, informação que só a Figura 3 dá (o texto diz apenas «prisma triangular [ABCDEF]»)
- Interpretações:
  - Figuras 1, 2 e 4 (itens 7, 8, 14) não reproduzidas: o texto define todos os dados usados pelos critérios (item 14: o perímetro não depende da posição dos semicírculos retirados); 10.1. usa só A e DF.
  - Itens 5 (completar com opções, níveis por número de opções corretas) e 13 (parâmetros A Conteúdos / B Linguagem Científica) como escadas cumulativas; regra «A = 0 ⇒ B = 0» escrita nos critérios de B.
  - Etapas com subetapas pontuadas (2.1., 9.) desdobradas nas subetapas; processos alternativos descritos no critério 1.
  - Itens com calculadora gráfica (11.): mantidas as etapas oficiais de representação gráfica (o modelo terá de descrever o gráfico); assinalado em `notes`.
  - Critérios gerais (apenas resultado final = 0, desrespeito de «sem calculadora», etc.) citados como referência no critério 1; deduções de 1 ponto (arredondamentos, simbologia) não modeladas como critérios.
  - Formulário: excerto oficial relevante incluído nos itens que dele dependem (limites notáveis, derivação, comprimento de arco, progressões).
- Textos de terceiros citados: nenhum

### Matemática A (635), 2.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/07/EX-MatA635-F2-2025_net.pdf (archive 20250731183908; versão única, sem V1/V2); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-MatA635-F2-2025-CC-VD_net.pdf (archive 20251112084151, VD)
- Estrutura: 12 itens obrigatórios (1, 2, 3.1, 3.2, 5, 7, 10.1, 10.2, 10.3, 11.1, 12, 14; 158 pontos); pool opcional: melhores 3 de 6 (4, 6, 8, 9, 11.2, 13; 14 pontos cada, 42); total 200
- Incluídos: 18 itens, 200 pontos de cotação (obrigatórios 158 de 158; pool opcional completo, 42 de 42)
- Excluídos: nenhum
- Interpretações:
  - Figuras 1–4 (itens 7, 9, 10.x, 13) não reproduzidas: o texto define todos os dados usados (item 9: A tem ordenada positiva porque AC ∥ Ox e C está no semieixo positivo Oy; item 10.1: vértices do quadrado consecutivos, por convenção).
  - Item 2 (completar com opções) e 10.3 (parâmetros A/B) como escadas cumulativas; regra «A = 0 ⇒ B = 0» escrita nos critérios de B.
  - Etapas com subetapas pontuadas (3.1.) desdobradas; processos alternativos (3.1., 3.2., 6, 9, 10.2, 11.2 — três processos —, 13) descritos no critério 1.
  - Item 12 (calculadora gráfica): etapas oficiais de representação gráfica mantidas; assinalado em `notes`.
  - Critérios gerais citados como referência no critério 1; deduções de 1 ponto não modeladas como critérios.
  - Formulário: excerto oficial relevante incluído (limites notáveis, derivação, trigonometria, progressões; volume da pirâmide em 10.2).
- Textos de terceiros citados: nenhum (a tabela do item 2 cita dados do INE, factuais)

### Matemática A (635), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/matematica_a_prova_635_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/matematica_a_prova_635_cc.pdf (eduqa.pt, VD; versão única)
- Estrutura: 12 itens obrigatórios (1, 2.1, 3, 4.1, 4.2, 5, 6, 9, 10, 12, 14, 15; 158 pontos); pool opcional: melhores 3 de 6 (2.2, 2.3, 7, 8, 11, 13; 14 pontos cada, 42); total 200
- Incluídos: 16 itens, 216 pontos de cotação (obrigatórios 132 de 158; pool opcional completo, 42 de 42) → cobertura 174/200
- Excluídos:
  - 4.2 — 14 — determinar A e F exige saber, pela Figura 2, que D está sobre A e que [ABGF] é a face da base (o texto só dá «paralelepípedo retângulo [ABCDEFGH]»)
  - 10 — 12 — escolher o afixo de $z^2$ entre os pontos A, B, C, D da Figura 5 (posições só na figura)
- Interpretações:
  - Fórmulas transcritas a partir da imagem das páginas (as fontes de símbolos não têm texto extraível), em LaTeX.
  - Itens em alternativa: 5, 9 e 13 transcritos na versão AE2023 (progressão geométrica; método da bissecção; método de votação); as versões AE2018 ficam descritas em `notes` (5.(AE2018) tem a mesma chave).
  - 3: Figura 1 não reproduzida; a equação da reta de regressão e $r^2$ impressos na figura foram transcritos. 6: a disposição da sapateira (cinco filas de dois compartimentos) foi transcrita em tabela; é coerente com o exemplo do enunciado e com os critérios (5 + 2×4 casos favoráveis).
  - 2.1 inclui, como 2.º processo oficial, a regra de L'Hôpital (consta dos critérios específicos desta prova).
  - 14 (parâmetros A 3/6/9/12, B 1/2): regra «A = 0 ⇒ B = 0» escrita nos critérios de B, como em 2025.
  - 13.(AE2023): a etapa das pontuações (8 pontos, «2 + 2 + 2 + 2») desdobrada por praia.
  - 12 (calculadora gráfica): etapas oficiais de representação gráfica mantidas; assinalado em `notes`.
- Textos de terceiros citados: nenhum

### Matemática A (635), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-MatA635-F2-2026_net.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-MatA635-F2-2026-CC-VD_net.pdf (eduqa.pt, VD; versão única)
- Estrutura: 12 itens obrigatórios (1, 2.1, 3, 4, 6, 7, 8.1, 8.2, 10, 11, 14, 16; 158 pontos); pool opcional: melhores 3 de 6 (2.2, 5, 9, 12, 13, 15; 14 pontos cada, 42); total 200
- Incluídos: 15 itens, 204 pontos de cotação (obrigatórios 120 de 158; pool opcional completo, 42 de 42) → cobertura 162/200
- Excluídos:
  - 8.1 — 12 — produtos escalares entre vetores do cubo; dependem da disposição dos vértices na Figura 1
  - 8.2 — 14 — volume do cubo: a resolução oficial usa o facto de B ser a projeção de A no plano BCF, visível só na Figura 1
  - 11 — 12 — escolher o afixo de $iz$ entre os pontos A, B, C, D da Figura 3
- Interpretações:
  - Itens em alternativa: 3, 7 e 13 transcritos na versão AE2023 (distribuição normal; Newton-Raphson; geometria do triângulo); AE2018 descritos em `notes`.
  - 9: Figura 2 não reproduzida; vértices do retângulo $[ABCD]$ consecutivos, por convenção (critérios: declive de AD igual a −2).
  - 10 (parâmetros A/B): regra «A = 0 ⇒ B = 0» escrita nos critérios de B.
  - 14 (calculadora gráfica): etapas oficiais de representação gráfica mantidas.
- Textos de terceiros citados: nenhum (a tabela do item 4 cita dados do INE)

### Biologia e Geologia (702), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-BG702-F1-2025-V1_net.pdf (archive 20250717152131); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-BG702-F1-2025-CC-VD_net_2.pdf (archive 20250731181436, VD)
- Estrutura: 20 itens obrigatórios (168 pontos); pool opcional: melhores 4 de 8 (8 pontos cada; I-2, I-3, I-5, I-10, I-14, I-17, I-18, III-1); total 200
- Incluídos: 23 itens, 187 pontos de cotação (obrigatórios 18 itens = 147; pool opcional 5 itens = 40, dos quais contam 32)
- Excluídos:
  - I-3 (opcional) — 8 — afirmações sobre o mapa paleogeográfico da Figura 1
  - I-17 (opcional) — 8 — análise do Gráfico I
  - I-20 — 12 — a comunicação assenta na variação da taxa fotossintética lida no Gráfico I
  - II-3 — 9 — identificar a caixa de Petri (Figura 4) correspondente à folha tapada
  - III-1 (opcional) — 8 — movimento da microplaca lido no mapa tectónico da Figura 5
- Interpretações:
  - I-10 e I-16: a Figura 2 (mapa) é substituída pela transcrição literal do texto e da legenda que contém (zonas, áreas, atividades permitidas); a disposição espacial não é necessária.
  - I-15.1 e I-15.2 incluídos sem a Figura 3 (ciclo de vida): a ploidia de carpósporos e tetrásporos, dada no texto, basta para identificar a opção correta — a rever.
  - Itens de seleção (três afirmações, ordenação, associação) dicotómicos → `exact` com frase de formato acrescentada; completamento I-11 → `rubric` em escada (4/6/8); itens de construção → escada cumulativa dos níveis oficiais.
- Textos de terceiros citados: nenhum excerto literal; textos do IAVE «baseado em» fontes (Rey et al. 2006; Marques da Silva e Pereira 2023; Fundação Oceano Azul 2021; National Geographic Portugal; Pardo et al. 2019; Sordo et al. 2018; Bezzeghoud 2023; IPMA).

### Biologia e Geologia (702), 1.ª fase 2026

- Enunciado: https://iave.pt/wp-content/uploads/2026/06/EX-BG702-F1-2026-V1_net-1.pdf (archive 20260720193433); critérios: https://iave.pt/wp-content/uploads/2026/06/EX-BG702-F1-2026-CC-VT_net.pdf (archive 20260720184338, VT — só existe a versão de trabalho no arquivo)
- Critérios na versão definitiva (VD), obtidos em eduqa.pt: https://eduqa.pt/wp-content/uploads/2026/07/biologia_geologia_prova702_cc.pdf. Texto idêntico ao da VT (só sem a marca «VERSÃO DE TRABALHO»; mesmo número de imagens e de desenhos por página), pelo que nenhuma chave ou rubrica mudou; só o campo `source` dos itens passou a citar a VD. Enunciado também publicado em https://eduqa.pt/wp-content/uploads/2026/06/biologia_geologia_prova702_enunciado.pdf (texto idêntico ao do arquivo).
- Estrutura: 20 itens obrigatórios (168 pontos); pool opcional: melhores 4 de 8 (8 pontos cada; I-4, I-5, I-11, I-13, I-14, II-1, III-1, III-3); total 200
- Incluídos: 21 itens, 175 pontos de cotação (obrigatórios 16 itens = 135; pool opcional 5 itens = 40, dos quais contam 32)
- Excluídos:
  - I-1 — 8 — afirmações IV (e III) dependem da Figura 1/Figura 2 (mapa do sistema de riftes, esquema da evolução)
  - I-2 — 8 — ordem bacia continental / instalação de diques só é determinável pela Figura 2 (A→B→C)
  - I-4 (opcional) — 8 — análise do contexto tectónico representado no mapa da Figura 1
  - I-5 (opcional) — 8 — rochas X e Y assinaladas na Figura 1
  - I-16 — 8 — análise dos Gráficos I–IV
  - I-20 — 9 — resposta assenta nos resultados dos Gráficos I e II (PCNA)
  - III-1 (opcional) — 8 — afirmações sobre as Figuras 4A (esquema) e 4B (gráfico)
- Interpretações:
  - Itens construídos com a versão de trabalho (VT); confirmados com a VD (sem alterações).
  - I-6 incluído sem a Figura 2A (as falhas normais decorrem do regime distensivo descrito); I-9 incluído sem a Figura 2C (os dois elementos são fundamentáveis com o Texto 1) — a rever.
  - II-1 incluído sem a Figura 3 (microfotografias): as afirmações avaliam-se pelo procedimento.
  - Itens de seleção (três afirmações corretas, ordenação, associação) classificados de forma dicotómica → `exact`, com uma frase acrescentada sobre o formato da linha «Resposta:». Completamentos (I-8, I-10) classificados por número de opções corretas → `rubric` em escada (4/6/8).
  - Itens de construção: escada cumulativa dos níveis oficiais por número de elementos e rigor científico; critério 1 inclui os elementos A/B/C oficiais e a nota dos critérios gerais sobre rigor científico.
- Textos de terceiros citados: nenhum excerto literal; os textos do enunciado são do IAVE «baseado em» artigos científicos (Khrepy et al. 2021; Bosworth 2015; Pensa et al. 2025; Bergman et al. 2013; Mos et al. 2024; Brunelli et al. 2011; Hoque et al. 2024). A Figura 3 (imagem cedida por A. C. Figueiredo, CE3C, FCUL) não é reproduzida.

### Biologia e Geologia (702), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-BG702-F2-2026-V1_NET.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-BG702-F2-2026-CC_VD_NET.pdf (eduqa.pt, VD)
- Estrutura: 20 itens obrigatórios (168 pontos: I-2 a I-10, I-12 a I-17, I-21, II-2, II-3, III-3, III-4); pool opcional: melhores 4 de 8 (8 pontos cada; I-1, I-11, I-18, I-19, I-20, II-1, III-1, III-2); total 200
- Incluídos: 24 itens, 196 pontos de cotação (obrigatórios 17 itens = 140; pool opcional 7 itens = 56, dos quais contam 32) → cobertura 172/200
- Excluídos:
  - I-3 — 8 — opções são esquemas (imagens) do movimento numa falha
  - I-11 (opcional) — 8 — distinção entre as duas fases de enchimento representadas na Figura 2
  - I-21 — 12 — justificação com os resultados do gráfico de barras da Figura 3B
  - II-2 — 8 — leitura das temperaturas do Gráfico I
- Interpretações:
  - I-1 e I-9 (selecionar três afirmações): Figuras 1 e 2 não reproduzidas (legendas transcritas); as chaves oficiais (II, III, V; I, II, V) verificam-se com os textos e conhecimentos gerais — a rever.
  - I-18 e II-1: procedimento da Figura 3A e dispositivo da Figura 4 descritos a partir das inscrições das figuras; Tabela 1 transcrita.
  - Itens de seleção dicotómicos → `exact` com frase de formato; completamentos I-2, I-10 → `rubric` 4/6/8; construção → escada 3/5/7/9 (dois elementos) ou 3/4/6/7/9 (III-4, três elementos).
- Textos de terceiros citados: nenhum excerto literal; textos do IAVE «baseado em» fontes (Matos et al. 2013; Feitoza et al. 2024; Santos 2020; Oliveira et al. 2013; projeto LIFE Charcos 2016; Salvador et al. 2011, 2016; Cruz et al. 2011; López-Núñez et al. 2021; Zhang et al. 2025; earthlearningidea.com; geohubliverpool.org.uk)

### Geografia A (719), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-GeoA719-F1-2025-V1_net-1.pdf (archive 20250723152502); critérios: https://iave.pt/wp-content/uploads/2025/06/EX-GeoA719-F1-2025-CC-VD_net.pdf (archive 20250731181948, VD)
- Estrutura: 18 itens obrigatórios (152 pontos); pool opcional: melhores 6 de 10 (8 pontos cada; 1.1, 3.1, 3.2, 3.3, 4.3, 6.1, 6.2, 6.3, 7.1, 10.1); total 200
- Incluídos: 14 itens, 120 pontos de cotação (obrigatórios 12 itens = 104; pool opcional 2 itens = 16). Só 2 dos 10 itens do pool são de texto, pelo que no máximo 16 dos 48 pontos do pool são obtíveis.
- Excluídos:
  - 1.1 (opcional) — 8 — leitura do gráfico da Figura 1 (nados-vivos por idade e escolaridade das mães)
  - 1.2 — 8 — evolução observada no gráfico da Figura 1
  - 1.3 — 8 — comportamento da natalidade observado na Figura 1
  - 3.1, 3.2, 3.3 (opcionais) — 3 × 8 — fotografias de paisagens agrárias (Figura 2)
  - 4.1 — 8 — forma da curva da renda locativa no esquema da Figura 3A
  - 6.1, 6.2 (opcionais) — 2 × 8 — mapas de seca (PDSI) e de precipitação (Figuras 4A e 4B)
  - 6.3 (opcional) — 8 — opções são esquemas (imagens) de circulação do ar
  - 8.1 — 8 — leitura do mapa da rede rodoviária (Figura 5)
  - 9.1, 9.2 — 2 × 8 — leitura do mapa de anomalias de temperatura (Figura 6)
  - 10.1 (opcional) — 8 — leitura do mapa de emissões de GEE (Figura 7)
- Interpretações:
  - 4.2 e 4.3: o esquema da Figura 3 é substituído pela transcrição literal da sua legenda (1 – CBD … 5 – Subúrbios); a legenda basta.
  - 9.3: incluído sem o mapa; o sentido da anomalia (água mais fria) decorre do upwelling referido no enunciado — a rever. 9.4: o enunciado diz que foi a maior anomalia positiva desde 1941.
  - Itens 2 e 5: parâmetro A (escada 2/5/8/10 com os descritores oficiais completos, incluindo os «OU») + parâmetro B Comunicação (1/2), com a regra «zero em A implica zero em B».
  - Completamento 7.1 → `rubric` (4/8 por 2/3 opções corretas).
- Textos de terceiros citados:
  - 2 → Documento I, textos adaptados de www.sulinformacao.pt, expresso.pt e ambiente.cascais.pt
  - 7.1, 7.2 → Documento II, texto adaptado de www.dn.pt e www.frutadragao.com
  - 4.2, 4.3 → legenda da Figura 3, adaptada de J. Lourenço Marques (coord.), Planear a Cidade-região do Futuro, Imprensa da Universidade de Coimbra, 2024
  - (textos institucionais: APA, IPMA, Estratégia Comum de Desenvolvimento Transfronteiriço — não assinalados como terceiros)

### Geografia A (719), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/geografia_prova_719_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/geografia_prova_719_cc.pdf (eduqa.pt, VD)
- Estrutura: 20 itens obrigatórios (168 pontos; 6 e 9 a 12 pontos, os restantes a 8); pool opcional: melhores 4 de 6 (8 pontos cada; 2.3, 4.3, 7.3, 10.3, 11, 12.1); total 200
- Incluídos: 15 itens, 128 pontos de cotação (obrigatórios 12 itens = 104; pool opcional 3 itens = 24, todos contam) → cobertura 128/200
- Excluídos:
  - 1.1, 1.2, 1.3 — 3 × 8 — leitura dos gráficos das Figuras 1A e 1B (sem valores rotulados)
  - 3.1 — 8 — mapa de fluxos da Figura 3
  - 4.1 — 8 e 4.3 (opcional) — 8 — produção por bacia na Figura 4 (caixas ligadas às bacias só pela posição no mapa; curvas mensais)
  - 7.2 — 8 e 7.3 (opcional) — 8 — mapa de pontos da área de vinha (Figura 5)
  - 10.1 — 8 — orientação do vale no mapa da Figura 7
  - 12.1 (opcional) — 8 e 12.3 — 8 — mapa da rede RTE-T (Figura 9)
- Interpretações:
  - 2.1, 2.2, 2.3, 4.2, 10.2, 10.3 e 11: figuras não reproduzidas; o item avalia conhecimento ou os dados necessários estão no texto (10.2: altitudes de 740 m e 1040 m) — 2.1 a rever.
  - 1.4, 3.2, 5, 8, 12.2 → escada 2/5/8; 6 e 9 (posicionamento com dois argumentos) → parâmetro A 3/6/8/10 + B 1/2, com «A = 0 ⇒ B = 0».
- Textos de terceiros citados:
  - 7.1 → J. B. Duarte et al., «A Vinha e o Vinho em Portugal», 2022 (acibev.pt; texto adaptado)

### Geografia A (719), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-GeoA719-F2-2026-V1_net2.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-GeoA719-F2-2026-CC-VD_net.pdf (eduqa.pt, VD)
- Estrutura: 20 itens obrigatórios (168 pontos; 7.2 e 9.3 a 12 pontos, os restantes a 8); pool opcional: melhores 4 de 6 (8 pontos cada; 1.1, 1.4, 2.2, 5.2, 5.3, 8.2); total 200
- Incluídos: 15 itens, 128 pontos de cotação (obrigatórios 10 itens = 88; pool opcional 5 itens = 40, dos quais contam 32) → cobertura 120/200
- Excluídos:
  - 1.3 — 8 — completamento que depende da produção/consumo da Figura 1B
  - 2.1, 2.3 e 2.2 (opcional) — 3 × 8 — carta meteorológica (Figura 2)
  - 4.1, 4.2 — 2 × 8 — mapa de radiação solar (Figura 3)
  - 7.1 — 8 — mapa da rede elétrica (Figura 5)
  - 8.1 e 8.3 — 2 × 8 — fotografias do litoral e mapa de captações (Figura 6)
  - 9.1, 9.2 — 2 × 8 — gráfico de barras do ISF sem valores rotulados (Figura 7)
- Interpretações:
  - 1.1, 4.3, 5.1, 5.2, 5.3 e 8.2: figuras não reproduzidas (legendas transcritas); as chaves decorrem de conhecimento geográfico (localização dos arrozais, longitude de Coimbra, Setúbal, litoral de Albufeira) — a rever.
  - 1.5, 3, 6 → escada 2/5/8; 7.2 e 9.3 (selecionar objetivo/estratégia e duas medidas) → parâmetro A 3/6/8/10 + B 1/2, com «A = 0 ⇒ B = 0».
- Textos de terceiros citados:
  - 3 → Documento II, texto adaptado de hoteisruraisdeportugal.com
  - (textos institucionais: COTArroz — www.cotarroz.pt — não assinalados como terceiros)

### Física e Química A (715), 1.ª fase 2025

- Enunciado: https://iave.pt/wp-content/uploads/2025/06/EX-FQA715-F1-2025-V1_net.pdf (archive 20250717152131); critérios: https://iave.pt/wp-content/uploads/2025/07/EX-FQA715-F1-2025-CC-VD_net.pdf (archive 20250731181842, VD)
- Estrutura: 15 itens obrigatórios (160 pontos); pool opcional: melhores 4 de 8 (10 pontos cada; 1.2.1, 1.2.2, 4.2, 6.1, 7.2.1, 8.2, 8.4, 9.1); total 200
- Incluídos: 15 itens, 156 pontos de cotação (obrigatórios 11 itens = 116; pool opcional 4 itens = 40, todos contam)
- Excluídos:
  - 1.2.1 (opcional) — 10 — opções são diagramas de forças (imagens)
  - 2.2 — 12 — o cálculo exige que C esteja ao nível do solo, o que só se vê na Figura 2
  - 6.1 (opcional) — 10 — leitura do gráfico da Figura 4
  - 6.3 — 12 — uma etapa obtém a percentagem de etanol a partir do gráfico da Figura 4
  - 7.2.2 — 10 — exige desenhar o esboço de um gráfico U–I (o critério pontua o esboço)
  - 7.2.1 (opcional) — 10 — a resolução exige saber que o LED e R estão em série com o gerador, o que só a Figura 5 (esquema do circuito) mostra
  - 8.4 (opcional) — 10 — opções são esboços de curvas de titulação (imagens)
  - 9.3 — 10 — completamento baseado no gráfico da Figura 6
- Interpretações:
  - Itens de cálculo → `rubric` com uma etapa por critério, com as pontuações oficiais; os critérios gerais (resultado final sem cálculos = zero; desconto de 1/2/4 pontos por erros de tipo 1/2) são citados no critério 1 só como texto de referência, sem critérios negativos.
  - Itens de texto estruturado (3, 4.1.2) → escada 4/6/8/10/12 com os descritores oficiais.
  - A tabela de constantes e o formulário do enunciado são transcritos no fim dos itens de cálculo (5, 8.3) e de 1.2.2; a tabela periódica não é reproduzida (não é necessária para os itens incluídos).
  - 1.1 e 3: figuras ilustrativas (esquema do módulo, fotografia da recriação) não reproduzidas; o texto basta.
  - 6.2: omitido o parágrafo que apresenta o gráfico da Figura 4 (não necessário).
  - 9.1 (associação, dicotómico) → `exact` com frase de formato acrescentada.
- Textos de terceiros citados: nenhum.

### Física e Química A (715), 1.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/06/fisica_e_quimica_prova_715_enunciado.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/fisica_e_quimica_prova_715_cc.pdf (eduqa.pt, VD)
- Estrutura: 15 itens obrigatórios (160 pontos); pool opcional: melhores 4 de 8 (10 pontos cada; 1.2, 1.4, 2.1, 2.2, 6.1, 6.2, 7.3, 8.2); total 200
- Incluídos: 17 itens, 180 pontos de cotação (obrigatórios 12 itens = 130; pool opcional 5 itens = 50, dos quais contam 40) → cobertura 170/200
- Excluídos:
  - 1.1 — 10 — tipo de espectro, visível só na Figura 1
  - 5.2 — 10 — leitura do visor do medidor de pH (Figura 4)
  - 6.2 (opcional) — 10 — opções são esboços de gráficos (imagens)
  - 7.3 (opcional) — 10 — opções são esquemas de linhas de campo (imagens)
  - 8.2 (opcional) — 10 — opções são diagramas de forças (imagens)
  - 8.4 — 10 — duas das quatro lacunas dependem da inclinação relativa dos planos, visível só na Figura 7
- Interpretações:
  - Tabela de constantes e formulário transcritos (com $K_w = 1{,}0 \times 10^{-14}$ desta prova) nos itens de cálculo; massas atómicas usadas, da tabela periódica do enunciado, indicadas (H 1,01; N 14,01; O 16,00; Pb 207,2).
  - 1.2: Figura 2 (gráfico circular) com os quatro valores rotulados, transcritos. 8.1: tabela de dados transcrita; esquema da Figura 6 descrito entre parênteses retos.
  - Itens de cálculo por etapas (critérios gerais de erros de tipo 1 e 2 citados no critério 1); textos estruturados (2.4, 8.3) e 8.1 em escada com os descritores oficiais.
- Textos de terceiros citados:
  - 2.1–2.4 → Nuno Maulide, Como se Transforma Ar em Pão (Planeta, 2021) — protegido
  - 4.1, 4.2 → citação de Galopim de Carvalho (ciclo Vamos falar de Geologia)
  - 6.1 → Adriano Cerqueira, Eureka (Saída de Emergência, 2023) — protegido
  - 7.1, 7.2 → Rómulo de Carvalho, A Física no Dia a Dia (Relógio D'Água, 2007) — protegido
  - 8.1, 8.3, 8.5 → citação de Jorge Dias de Deus, Galileu e a Parábola

### Física e Química A (715), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-FQA715-F2-2026-V1_net.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/08/EX-FQA715-F2-2026-CC-VD_net.pdf (eduqa.pt, VD)
- Estrutura: 15 itens obrigatórios (160 pontos); pool opcional: melhores 4 de 8 (10 pontos cada; 1.2.2, 1.2.3, 4.2.2, 5.1, 5.2, 6.3, 7.1, 7.3); total 200
- Incluídos: 19 itens, 198 pontos de cotação (obrigatórios 13 itens = 138; pool opcional 6 itens = 60, dos quais contam 40) → cobertura 178/200
- Excluídos:
  - 4.2.2 (opcional) — 10 — associação às etapas A, B, C, representadas só por modelos moleculares (Figura 1)
  - 6.3 (opcional) — 10 — opções são esboços de gráficos (imagens)
  - 8.1 — 10 — força eletromotriz lida na curva característica da pilha (Figura 6)
  - 8.2 — 12 — exige o esquema do circuito (Figura 5) e a curva característica (Figura 6)
- Interpretações:
  - 5.2: os critérios aceitam duas chaves («(D) ou (B)»); classificado com `exact` (D; aceitável B) e frase de formato.
  - 6.1: Figura 2 não reproduzida; a disposição (X no cruzamento das trajetórias; segmento de 1500 m entre as proas) decorre do texto e foi explicitada entre parênteses retos; os valores intermédios dos critérios (187 s; $3{,}15\times10^{-2}\ \mathrm{m\,s^{-2}}$) confirmam-na.
  - 7.1, 7.3: figuras não reproduzidas; o texto basta. Massas atómicas usadas indicadas (H, C, N, O, Al, Cl, Ga).
- Textos de terceiros citados:
  - 1.1–1.2.4 → J. P. Leal, «Tabela Periódica dos Elementos», Revista de Ciência Elementar (2015) — texto adaptado

### História da Cultura e das Artes (724), 1.ª fase 2026

- Enunciado: https://iave.pt/wp-content/uploads/2026/06/EX-HCA724-F1-2026_net.pdf (archive 20260721230435); critérios: https://iave.pt/wp-content/uploads/2026/06/EX-HCA724-F1-2026-CC-VT_net.pdf (archive 20260721223608, VT)
- Critérios na versão definitiva (VD), obtidos em eduqa.pt: https://eduqa.pt/wp-content/uploads/2026/07/historia_da_cultura_e_das_artes_prova_724_cc.pdf. Texto idêntico ao da VT (só sem a marca «VERSÃO DE TRABALHO»; mesmo número de imagens e de desenhos por página), pelo que nenhuma chave ou rubrica mudou; só o campo `source` dos itens passou a citar a VD. Enunciado também publicado em https://eduqa.pt/wp-content/uploads/2026/06/historia_da_cultura_e_das_artes_prova_724_enunciado.pdf (texto idêntico ao do arquivo).
- Estrutura: 11 itens obrigatórios = 164 (I 1.1, II 1.1, II 1.2, III 1.1, III 2.1, IV 1.1, IV 1.2, IV 3.1, IV 4.1 a 14; III 3.1 a 20; IV 2.1 a 18); pool opcional: melhores 2 de 4 (I 1.2, III 1.2, III 1.3, IV 4.2; 18 cada) = 36; total 200
- Incluídos: 8 itens, 120 pontos de cotação (obrigatórios 84: I 1.1, II 1.1, III 1.1, IV 1.1, IV 3.1, IV 4.1; pool opcional 36: III 1.2, IV 4.2 — exatamente os 2 que contam) → cobertura 120/200
- Excluídos (pedem análise visual de obras reproduzidas como imagem):
  - I 1.2 — 18 (opcional) — características formais da escultura Atena Varvakeion, fundamentadas na Figura 1
  - II 1.2 — 14 — completamento sobre elementos arquitetónicos visíveis nas fachadas/plantas (Figuras 1–4)
  - III 1.3 — 18 (opcional) — características técnico-formais da pintura Adoração dos Reis Magos (Figura 2)
  - III 2.1 — 14 — afirmações sobre três esculturas apresentadas só como imagens (A, B, C)
  - III 3.1 — 20 — análise do Real Edifício de Mafra; exige mobilizar a Figura 3 e o Texto B
  - IV 1.2 — 14 — técnica e expressão plástica da pintura da Figura 1 (Courbet)
  - IV 2.1 — 18 — diferenças formais entre as pinturas das Figuras 2 e 3
- Interpretações:
  - Regra usada: incluir itens cuja resposta decorre dos textos/legendas e de conhecimento histórico (II 1.1, IV 1.1, IV 3.1), excluir os que pedem leitura formal/visual da imagem. Legendas das figuras transcritas, com aviso de que as imagens não são reproduzidas.
  - III 1.2 incluído porque o enunciado permite fundamentar só com o Texto A (que sustenta ≥2 tópicos oficiais); os tópicos oficiais baseados nas figuras foram mantidos nos aspetos de referência.
  - IV 3.1 (completamento classificado por níveis: 2/3/4 certas = 5/9/14) → rubric com escada cumulativa; tabela de opções linearizada.
  - Itens de construção: parâmetros A (15) e B (3) em escadas; regra geral «sem nível 1 em A → 0 em B» incluída no texto do critério B; outros critérios gerais citados no critério 1.
  - Itens construídos com a versão de trabalho (VT); confirmados com a VD (sem alterações).
- Textos de terceiros citados:
  - I 1.1 → Hinos Homéricos, trad. Tatiana Faia et al. (Imprensa da Universidade de Lisboa, 2018)
  - III 1.1, III 1.2 → Luís Brites Pereira, Portugal e a Globalização: um Destino Histórico? (FEUNL, 2007)
  - IV 1.1 → Arnold Hauser, História Social da Arte e da Cultura, vol. 5 (Vega, 1989)
  - IV 4.1, IV 4.2 → Manuel Castells, The Rise of the Network Society (Wiley-Blackwell, 2010; traduzido e adaptado pelo IAVE)
  - (Excluído III 3.1 cita José Saramago, Memorial do Convento — não incluído)

### História da Cultura e das Artes (724), 2.ª fase 2026

- Enunciado: https://eduqa.pt/wp-content/uploads/2026/07/EX-HCA724-F2-2026_NET.pdf; critérios: https://eduqa.pt/wp-content/uploads/2026/07/EX-HCA724-F2-2026-CC-VD_net.pdf (eduqa.pt, VD; versão única)
- Estrutura: 11 itens obrigatórios = 164 (I 1.1, I 1.2, II 1.2, III 1.1, III 1.2, III 3.1, IV 1.1, IV 3.1, IV 4.1 a 14; II 2.1 a 18; IV 2.1 a 20); pool opcional: melhores 2 de 4 (II 1.1, III 2.1, III 3.2, IV 3.2; 18 cada) = 36; total 200
- Incluídos: 10 itens, 154 pontos de cotação (obrigatórios 118 de 164; pool opcional 2 de 4, ambos contam) → cobertura 154/200
- Excluídos (pedem análise visual de obras reproduzidas como imagem):
  - II 1.1 (opcional) — 18 — características formais do interior da Capela Palatina
  - II 2.1 — 18 — diferenças formais entre duas esculturas da Virgem com o Menino
  - III 1.1 — 14 — completamento sobre a Ermida de N.ª Sr.ª da Conceição: a lacuna (d) (ordem das colunas) só se vê na Figura 2
  - III 3.2 (opcional) — 18 — características formais de A Morte de Sócrates
  - IV 1.1 — 14 — afirmações sobre o tratamento formal de três pinturas (contorno/mancha, vórtice)
- Interpretações:
  - Regra de 2026 F1 mantida: incluir itens cuja resposta decorre dos textos, das legendas e de conhecimento histórico.
  - III 2.1 (opcional) e IV 3.2 (opcional): incluídos porque o Texto B / Texto C sustenta, sozinho, pelo menos dois tópicos oficiais (em IV 3.2 todos os tópicos têm alternativa «OU Texto C»); os tópicos visuais ficam nos aspetos de referência — a rever.
  - IV 2.1 (20): incluído; a legenda da Figura 1 (óleo, areia, cola, espelho, vidro e papel sobre tela) sustenta os tópicos técnicos «técnica mista» e «materiais diversos», e os Textos A e B os de contexto, pelo que o nível máximo é atingível — a rever.
  - Parâmetros A (4/8/11/15; IV 2.1: 3/6/10/14/17) e B (2/3) em escadas, com «A = 0 ⇒ B = 0»; completamento IV 4.1 em escada 5/9/14.
- Textos de terceiros citados:
  - III 1.2 → Paulo Pereira, Arquitetura Portuguesa – História Essencial (Temas e Debates, 2022) — protegido
  - III 2.1 → Heinz Duchhardt, La Época del Absolutismo (Alianza, 1992; tradução do IAVE) — protegido
  - IV 2.1 → carta de Amadeo de Souza-Cardoso (1910-1911; domínio público) e Raquel Henriques da Silva, História da Arte Portuguesa, vol. III (Círculo de Leitores, 1995) — protegido
  - IV 3.1, IV 3.2 → Umberto Boccioni, Manifesto Técnico da Escultura Futurista (1912; domínio público; tradução do IAVE)
