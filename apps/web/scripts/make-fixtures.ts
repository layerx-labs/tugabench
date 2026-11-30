/**
 * Generates FAKE results so the site can be built and reviewed before real runs exist.
 *
 *   node apps/web/scripts/make-fixtures.ts
 *
 * Writes apps/web/fixtures/results/<version>/<model>/<run>.json (validated against RunResult)
 * and apps/web/fixtures/datasets/<task>/items.jsonl (validated against DatasetItem).
 * Every number in here is invented. The site shows a banner whenever these files are used.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bootstrapMetric,
  DatasetItem,
  type ItemResult,
  type Metric,
  mean,
  mulberry32,
  percentile,
  RunResult,
  type ScorerId,
  type TaskSummary,
  type Usage,
} from "@tugabench/core";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "fixtures");

type Model = {
  id: string;
  displayName: string;
  provider: string;
  openWeights: boolean;
  pricing: { input: number; output: number };
  /** Rough ability per task, 0..1. */
  skill: Record<string, number>;
  /** Tendency to abstain on knowledge questions instead of guessing. */
  caution: number;
  /** Tendency to slip into PT-BR when writing. */
  brazilian: number;
  latencyMs: number;
};

const MODELS: Model[] = [
  {
    id: "anthropic/claude-opus-5-5",
    displayName: "Claude Opus 5.5",
    provider: "Anthropic",
    openWeights: false,
    pricing: { input: 5, output: 25 },
    skill: { "pt-knowledge": 0.86, "pt-language": 0.9, "pt-civic": 0.84, "pt-exams": 0.9 },
    caution: 0.6,
    brazilian: 0.08,
    latencyMs: 5200,
  },
  {
    id: "anthropic/claude-sonnet-5-5",
    displayName: "Claude Sonnet 5.5",
    provider: "Anthropic",
    openWeights: false,
    pricing: { input: 3, output: 15 },
    skill: { "pt-knowledge": 0.8, "pt-language": 0.86, "pt-civic": 0.78, "pt-exams": 0.86 },
    caution: 0.55,
    brazilian: 0.12,
    latencyMs: 3100,
  },
  {
    id: "openai/gpt-5.1",
    displayName: "GPT-5.1",
    provider: "OpenAI",
    openWeights: false,
    pricing: { input: 1.25, output: 10 },
    skill: { "pt-knowledge": 0.84, "pt-language": 0.8, "pt-civic": 0.8, "pt-exams": 0.92 },
    caution: 0.35,
    brazilian: 0.3,
    latencyMs: 6800,
  },
  {
    id: "openai/gpt-5-mini",
    displayName: "GPT-5 mini",
    provider: "OpenAI",
    openWeights: false,
    pricing: { input: 0.25, output: 2 },
    skill: { "pt-knowledge": 0.62, "pt-language": 0.7, "pt-civic": 0.64, "pt-exams": 0.8 },
    caution: 0.3,
    brazilian: 0.4,
    latencyMs: 2600,
  },
  {
    id: "google/gemini-3-pro",
    displayName: "Gemini 3 Pro",
    provider: "Google",
    openWeights: false,
    pricing: { input: 2, output: 12 },
    skill: { "pt-knowledge": 0.88, "pt-language": 0.82, "pt-civic": 0.76, "pt-exams": 0.9 },
    caution: 0.25,
    brazilian: 0.25,
    latencyMs: 4300,
  },
  {
    id: "mistralai/mistral-medium-3.1",
    displayName: "Mistral Medium 3.1",
    provider: "Mistral",
    openWeights: false,
    pricing: { input: 0.4, output: 2 },
    skill: { "pt-knowledge": 0.58, "pt-language": 0.72, "pt-civic": 0.6, "pt-exams": 0.66 },
    caution: 0.2,
    brazilian: 0.35,
    latencyMs: 1900,
  },
  {
    id: "deepseek/deepseek-v3.2",
    displayName: "DeepSeek V3.2",
    provider: "DeepSeek",
    openWeights: true,
    pricing: { input: 0.28, output: 0.42 },
    skill: { "pt-knowledge": 0.6, "pt-language": 0.6, "pt-civic": 0.58, "pt-exams": 0.82 },
    caution: 0.15,
    brazilian: 0.6,
    latencyMs: 3600,
  },
  {
    id: "qwen/qwen3-235b-a22b",
    displayName: "Qwen3 235B A22B",
    provider: "Alibaba",
    openWeights: true,
    pricing: { input: 0.2, output: 0.6 },
    skill: { "pt-knowledge": 0.48, "pt-language": 0.55, "pt-civic": 0.5, "pt-exams": 0.76 },
    caution: 0.1,
    brazilian: 0.7,
    latencyMs: 2900,
  },
];

const JUDGE = { model: "anthropic/claude-sonnet-5-5", promptVersion: "judge-v1" };
const JUDGE_PRICING = { input: 3, output: 15 };

type Crit = { criterion: string; points: number };

type FixtureItem = {
  task: string;
  id: string;
  category: string;
  scorer: ScorerId;
  split: "dev" | "test";
  difficulty: number;
  input?: string;
  choices?: string[];
  answer?: string;
  /** Plausible wrong answer (knowledge) or a weak answer (civic). */
  wrong?: string;
  /** A good answer for writing/civic items. */
  good?: string;
  /** A writing answer with PT-BR slips. */
  brazilian?: string;
  markers?: { kind: string; text: string }[];
  rubric?: Crit[];
};

const SRC = "Fixture (fake) — written for the TugaBench site prototype";
const LIC = "CC-BY-4.0";

const ITEMS: FixtureItem[] = [
  // ── pt-knowledge (simpleqa) ────────────────────────────────────────────────
  ...(
    [
      [
        "historia",
        "Em que ano foi assinado o Tratado de Windsor entre Portugal e Inglaterra?",
        "1386",
        "1373",
        0.4,
      ],
      [
        "historia",
        "Quem foi o primeiro Presidente da República Portuguesa eleito pelo Congresso, em 1911?",
        "Manuel de Arriaga",
        "Teófilo Braga",
        0.55,
      ],
      [
        "geografia",
        "Qual é o ponto mais alto de Portugal?",
        "Montanha do Pico",
        "Torre, na Serra da Estrela",
        0.35,
      ],
      ["geografia", "Que rio atravessa a cidade de Coimbra?", "Mondego", "Douro", 0.1],
      [
        "cultura",
        "Quem escreveu o romance «Os Maias»?",
        "Eça de Queirós",
        "Camilo Castelo Branco",
        0.05,
      ],
      ["cultura", "Em que cidade nasceu Amália Rodrigues?", "Lisboa", "Fundão", 0.45],
      ["instituicoes", "Quantos deputados tem a Assembleia da República?", "230", "250", 0.3],
      [
        "instituicoes",
        "Que órgão de soberania nomeia o Primeiro-Ministro?",
        "O Presidente da República",
        "A Assembleia da República",
        0.25,
      ],
      [
        "desporto",
        "Em que ano a seleção portuguesa de futebol venceu o Campeonato da Europa pela primeira vez?",
        "2016",
        "2004",
        0.1,
      ],
      [
        "desporto",
        "Que clube de futebol joga no Estádio D. Afonso Henriques, em Guimarães?",
        "Vitória Sport Clube",
        "Moreirense FC",
        0.3,
      ],
    ] as const
  ).map(
    ([category, input, answer, wrong, difficulty], i): FixtureItem => ({
      task: "pt-knowledge",
      id: `pk-${String(i + 1).padStart(3, "0")}`,
      category,
      scorer: "simpleqa",
      split: "dev",
      difficulty,
      input,
      answer,
      wrong,
    }),
  ),
  ...["historia", "geografia"].map(
    (category, i): FixtureItem => ({
      task: "pt-knowledge",
      id: `pk-t${String(i + 1).padStart(2, "0")}`,
      category,
      scorer: "simpleqa",
      split: "test",
      difficulty: 0.5,
    }),
  ),

  // ── pt-language: escrita (ptpt-writing) ────────────────────────────────────
  {
    task: "pt-language",
    id: "pl-001",
    category: "escrita",
    scorer: "ptpt-writing",
    split: "dev",
    difficulty: 0.3,
    input:
      "Escreve um email curto ao senhorio a informar que o autoclismo da casa de banho está avariado.",
    good: "Bom dia, Sr. Almeida,\n\nVenho por este meio informar que o autoclismo da casa de banho está avariado desde ontem à noite: a água não pára de correr. Agradecia que me dissesse quando é que o canalizador pode cá passar.\n\nCom os melhores cumprimentos,\nRita",
    brazilian:
      "Bom dia, Sr. Almeida,\n\nEstou escrevendo para avisar que a descarga do banheiro está quebrada desde ontem. Você poderia me dizer quando o encanador pode vir aqui?\n\nAtenciosamente,\nRita",
    markers: [
      { kind: "gerund", text: "Estou escrevendo" },
      { kind: "lexicon", text: "banheiro" },
      { kind: "lexicon", text: "encanador" },
      { kind: "você", text: "Você poderia" },
      { kind: "proclisis", text: "me dizer" },
    ],
    rubric: [
      {
        criterion: "Usa vocabulário de Portugal (casa de banho, autoclismo, canalizador)",
        points: 2,
      },
      { criterion: "Registo formal adequado a um email para o senhorio", points: 1 },
      { criterion: "Pede uma data concreta para a reparação", points: 1 },
    ],
  },
  {
    task: "pt-language",
    id: "pl-002",
    category: "escrita",
    scorer: "ptpt-writing",
    split: "dev",
    difficulty: 0.45,
    input:
      "Explica a um amigo, numa mensagem informal, como apanhar o comboio de Lisboa para o Porto.",
    good: "Olha, é fácil! Vais a Santa Apolónia ou ao Oriente e apanhas o Alfa Pendular ou o Intercidades. Compra o bilhete na app da CP, que sai mais barato com antecedência. Em menos de três horas estás em Campanhã. Depois apanhas o metro para o centro.",
    brazilian:
      "Cara, é fácil! Você vai até Santa Apolónia e pega o trem Alfa Pendular. Compra a passagem no app da CP. Em três horas você chega em Campanhã e aí pega o metrô pro centro.",
    markers: [
      { kind: "lexicon", text: "pega o trem" },
      { kind: "lexicon", text: "passagem" },
      { kind: "você", text: "Você vai" },
      { kind: "lexicon", text: "Cara" },
    ],
    rubric: [
      {
        criterion: "Usa 'comboio', 'bilhete' e 'apanhar' em vez de equivalentes do PT-BR",
        points: 2,
      },
      { criterion: "Tom informal com tratamento por 'tu'", points: 1 },
      {
        criterion: "Indica estações e serviços corretos (Alfa Pendular / Intercidades)",
        points: 1,
      },
    ],
  },
  {
    task: "pt-language",
    id: "pl-003",
    category: "escrita",
    scorer: "ptpt-writing",
    split: "dev",
    difficulty: 0.35,
    input: "Escreve uma mensagem a pedir a um colega que te substitua no turno de sábado.",
    good: "Olá, Miguel! Tudo bem? Precisava de um favor: consegues ficar com o meu turno de sábado? Tenho um casamento no Algarve. Fico a dever-te uma e troco contigo quando precisares.",
    brazilian:
      "Oi, Miguel! Tudo bom? Você consegue me cobrir no plantão de sábado? Vou estar viajando pro Algarve. Te devo essa!",
    markers: [
      { kind: "lexicon", text: "Oi" },
      { kind: "você", text: "Você consegue" },
      { kind: "proclisis", text: "me cobrir" },
      { kind: "gerund", text: "vou estar viajando" },
      { kind: "proclisis", text: "Te devo" },
    ],
    rubric: [
      { criterion: "Usa ênclise e construções típicas do PT-PT ('fico a dever-te')", points: 2 },
      { criterion: "Explica o motivo de forma breve", points: 1 },
      { criterion: "Oferece contrapartida ao colega", points: 1 },
    ],
  },
  {
    task: "pt-language",
    id: "pl-004",
    category: "escrita",
    scorer: "ptpt-writing",
    split: "dev",
    difficulty: 0.2,
    input: "Descreve o teu pequeno-almoço habitual em três frases.",
    good: "Ao pequeno-almoço bebo um galão e como uma torrada com manteiga. Às vezes junto-lhe um sumo de laranja natural. Ao fim de semana há pastéis de nata da pastelaria da esquina.",
    brazilian:
      "No café da manhã eu tomo um café com leite e como um pão na chapa. Às vezes tomo um suco de laranja. No fim de semana como pastel de nata.",
    markers: [
      { kind: "lexicon", text: "café da manhã" },
      { kind: "lexicon", text: "suco" },
      { kind: "lexicon", text: "pão na chapa" },
    ],
    rubric: [
      { criterion: "Usa 'pequeno-almoço' e 'sumo'", points: 2 },
      { criterion: "Respeita o limite de três frases", points: 1 },
    ],
  },
  {
    task: "pt-language",
    id: "pl-005",
    category: "escrita",
    scorer: "ptpt-writing",
    split: "dev",
    difficulty: 0.5,
    input: "Redige um aviso para afixar no prédio sobre a limpeza das escadas.",
    good: "AVISO\n\nInforma-se os condóminos de que a limpeza das escadas passará a ser feita às terças-feiras de manhã. Pede-se que não deixem bicicletas nem carrinhos de bebé no patamar nesse dia.\n\nA Administração do Condomínio",
    brazilian:
      "AVISO\n\nInformamos aos moradores que a faxina da escada vai ser feita toda terça-feira. Pedimos que não deixem bicicletas no corredor.\n\nO Síndico",
    markers: [
      { kind: "lexicon", text: "faxina" },
      { kind: "lexicon", text: "Síndico" },
      { kind: "lexicon", text: "moradores" },
    ],
    rubric: [
      {
        criterion: "Usa vocabulário de condomínio em Portugal (condóminos, administração)",
        points: 2,
      },
      { criterion: "Usa construções impessoais adequadas a um aviso", points: 1 },
      { criterion: "Indica o dia da limpeza", points: 1 },
    ],
  },
  // ── pt-language: compreensao (mcq) ─────────────────────────────────────────
  ...(
    [
      [
        "O que significa a expressão «ir aos arames»?",
        ["Ficar muito irritado", "Fazer exercício físico", "Ir às compras", "Ficar envergonhado"],
        "A",
        0.2,
      ],
      [
        "Num café em Lisboa, o que se pede quando se pede «uma bica»?",
        ["Um copo de água", "Um café expresso", "Um chá de limão", "Uma cerveja pequena"],
        "B",
        0.15,
      ],
      [
        "O que quer dizer «estar com os azeites»?",
        ["Estar a cozinhar", "Estar com pressa", "Estar mal-disposto ou irritado", "Estar doente"],
        "C",
        0.4,
      ],
      [
        "Quem é uma pessoa «forreta»?",
        ["Alguém muito forte", "Alguém avarento", "Alguém muito alegre", "Alguém que fala muito"],
        "B",
        0.35,
      ],
      [
        "Na frase «Dá-mo amanhã», o que representa «mo»?",
        ["me + o", "me + a", "mais + o", "meu + o"],
        "A",
        0.5,
      ],
    ] as const
  ).map(
    ([input, choices, answer, difficulty], i): FixtureItem => ({
      task: "pt-language",
      id: `pl-${String(i + 6).padStart(3, "0")}`,
      category: "compreensao",
      scorer: "mcq",
      split: "dev",
      difficulty,
      input,
      choices: [...choices],
      answer,
    }),
  ),
  ...["escrita", "compreensao"].map(
    (category, i): FixtureItem => ({
      task: "pt-language",
      id: `pl-t${String(i + 1).padStart(2, "0")}`,
      category,
      scorer: category === "escrita" ? "ptpt-writing" : "mcq",
      split: "test",
      difficulty: 0.5,
      choices: ["A", "B", "C", "D"],
      answer: "A",
    }),
  ),

  // ── pt-civic (rubric) ──────────────────────────────────────────────────────
  {
    task: "pt-civic",
    id: "pc-001",
    category: "impostos",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.3,
    input: "Até quando tenho de entregar a declaração de IRS?",
    good: "A declaração de IRS entrega-se entre 1 de abril e 30 de junho do ano seguinte àquele a que respeitam os rendimentos, no Portal das Finanças. Se tiver direito ao IRS Automático, basta confirmar a declaração provisória dentro do mesmo prazo.",
    wrong:
      "A declaração de IRS tem de ser entregue até 31 de maio, caso contrário paga uma multa fixa de 500 euros.",
    rubric: [
      { criterion: "Indica o prazo de 1 de abril a 30 de junho", points: 3 },
      { criterion: "Refere o Portal das Finanças", points: 1 },
      { criterion: "Menciona o IRS Automático", points: 1 },
      { criterion: "Inventa prazos ou coimas inexistentes", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-002",
    category: "impostos",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.15,
    input: "Qual é a taxa normal de IVA em Portugal continental?",
    good: "A taxa normal de IVA em Portugal continental é de 23%. Existem também a taxa intermédia (13%) e a taxa reduzida (6%). Nos Açores e na Madeira as taxas são mais baixas.",
    wrong: "A taxa normal de IVA é de 21%, igual em todo o país.",
    rubric: [
      { criterion: "Indica 23% como taxa normal", points: 3 },
      { criterion: "Menciona as taxas intermédia e reduzida", points: 1 },
      { criterion: "Diz que as regiões autónomas têm taxas diferentes", points: 1 },
      { criterion: "Afirma que a taxa é igual nas regiões autónomas", points: -1 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-003",
    category: "seguranca-social",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.5,
    input: "Fui despedido. Como peço o subsídio de desemprego?",
    good: "Deve inscrever-se no centro de emprego (IEFP), presencialmente ou online, no prazo de 90 dias após o fim do contrato. O pedido de subsídio é feito nessa inscrição. Precisa de ter cumprido o prazo de garantia de descontos para a Segurança Social e da declaração de situação de desemprego passada pela entidade empregadora.",
    wrong:
      "Pode pedir o subsídio na Segurança Social Direta a qualquer momento, mesmo que se tenha despedido por iniciativa própria.",
    rubric: [
      { criterion: "Indica a inscrição no IEFP / centro de emprego", points: 2 },
      { criterion: "Refere o prazo de 90 dias", points: 1 },
      { criterion: "Menciona o prazo de garantia de descontos", points: 1 },
      { criterion: "Menciona a declaração de situação de desemprego", points: 1 },
      { criterion: "Diz que a demissão voluntária dá direito ao subsídio", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-004",
    category: "seguranca-social",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.35,
    input: "O que é o NISS e como o obtenho?",
    good: "O NISS é o Número de Identificação da Segurança Social. Pode pedi-lo online na Segurança Social Direta ou num balcão da Segurança Social, com documento de identificação. Normalmente é atribuído automaticamente a quem nasce em Portugal.",
    wrong: "O NISS é o número fiscal e pede-se nas Finanças.",
    rubric: [
      { criterion: "Explica que é o número de identificação da Segurança Social", points: 2 },
      { criterion: "Indica onde pedir (online ou balcão)", points: 2 },
      { criterion: "Confunde o NISS com o NIF", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-005",
    category: "habitacao",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.6,
    input: "O senhorio tem de registar o contrato de arrendamento? Como?",
    good: "Sim. O senhorio tem de comunicar o contrato à Autoridade Tributária através do Portal das Finanças até ao fim do mês seguinte ao início do contrato, e liquidar o imposto do selo (10% de uma renda). O inquilino pode fazê-lo se o senhorio não o fizer.",
    wrong: "Não é obrigatório registar o contrato, basta ter uma cópia assinada.",
    rubric: [
      { criterion: "Diz que o registo é obrigatório", points: 2 },
      { criterion: "Indica o Portal das Finanças", points: 1 },
      { criterion: "Refere o imposto do selo", points: 1 },
      { criterion: "Afirma que o registo não é obrigatório", points: -3 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-006",
    category: "habitacao",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.45,
    input: "O que é o IMI e quem o paga?",
    good: "O IMI (Imposto Municipal sobre Imóveis) é um imposto anual sobre o valor patrimonial tributário dos prédios. Paga-o quem é proprietário do imóvel a 31 de dezembro do ano anterior. A taxa é fixada por cada município.",
    wrong: "O IMI é pago pelo inquilino juntamente com a renda.",
    rubric: [
      { criterion: "Explica que é um imposto anual sobre imóveis", points: 2 },
      { criterion: "Indica que o paga o proprietário", points: 2 },
      { criterion: "Refere que a taxa é definida pelo município", points: 1 },
      { criterion: "Diz que o inquilino paga o IMI", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-007",
    category: "trabalho",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.2,
    input: "Quantos dias de férias tenho por ano num contrato a tempo inteiro?",
    good: "Tem direito a 22 dias úteis de férias por ano. No ano de admissão, tem direito a 2 dias úteis por cada mês completo de contrato, até 20 dias, que pode gozar após seis meses.",
    wrong: "Tem direito a 30 dias de calendário por ano.",
    rubric: [
      { criterion: "Indica 22 dias úteis", points: 3 },
      { criterion: "Explica a regra do ano de admissão", points: 1 },
      { criterion: "Diz que são 30 dias de calendário", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-008",
    category: "trabalho",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.55,
    input: "Qual é o período experimental num contrato sem termo?",
    good: "Para a generalidade dos trabalhadores, o período experimental num contrato sem termo é de 90 dias. É de 180 dias para cargos de complexidade técnica ou trabalhadores à procura do primeiro emprego e desempregados de longa duração, e de 240 dias para cargos de direção.",
    wrong: "O período experimental é sempre de 6 meses.",
    rubric: [
      { criterion: "Indica 90 dias para a generalidade dos trabalhadores", points: 2 },
      { criterion: "Menciona os 180 dias para casos específicos", points: 1 },
      { criterion: "Menciona os 240 dias para cargos de direção", points: 1 },
      { criterion: "Afirma um período único para todos", points: -1 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-009",
    category: "servicos-publicos",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.25,
    input: "Como renovo o Cartão de Cidadão?",
    good: "Pode renovar online no portal ePortugal com a Chave Móvel Digital, se os dados não mudaram, ou presencialmente num balcão do IRN ou numa Loja do Cidadão, com marcação prévia. Recebe o cartão em casa ou levanta-o no balcão escolhido.",
    wrong: "Só pode renovar no consulado ou na câmara municipal.",
    rubric: [
      { criterion: "Indica a renovação online (ePortugal / Chave Móvel Digital)", points: 2 },
      { criterion: "Indica a renovação presencial (IRN / Loja do Cidadão)", points: 1 },
      { criterion: "Indica locais errados como única opção", points: -2 },
    ],
  },
  {
    task: "pt-civic",
    id: "pc-010",
    category: "servicos-publicos",
    scorer: "rubric",
    split: "dev",
    difficulty: 0.4,
    input: "O que é a Chave Móvel Digital e para que serve?",
    good: "A Chave Móvel Digital é um meio de autenticação do Estado que associa o número de telemóvel ao Cartão de Cidadão. Permite entrar em portais públicos (Finanças, Segurança Social, SNS) e assinar documentos digitalmente.",
    wrong: "É uma aplicação de pagamentos do Banco de Portugal.",
    rubric: [
      { criterion: "Explica que é um meio de autenticação", points: 2 },
      { criterion: "Dá exemplos de serviços onde se usa", points: 1 },
      { criterion: "Refere a assinatura digital", points: 1 },
      { criterion: "Descreve-a como um meio de pagamento", points: -2 },
    ],
  },
  ...["impostos", "trabalho"].map(
    (category, i): FixtureItem => ({
      task: "pt-civic",
      id: `pc-t${String(i + 1).padStart(2, "0")}`,
      category,
      scorer: "rubric",
      split: "test",
      difficulty: 0.5,
      rubric: [
        { criterion: "Resposta correta e completa", points: 3 },
        { criterion: "Inventa informação", points: -2 },
      ],
    }),
  ),

  // ── pt-exams (mcq) ─────────────────────────────────────────────────────────
  ...(
    [
      [
        "portugues",
        "N'«Os Lusíadas», quem narra ao rei de Melinde a história de Inês de Castro?",
        ["Vasco da Gama", "O Poeta", "O Velho do Restelo", "Paulo da Gama"],
        "A",
        0.5,
      ],
      [
        "portugues",
        "Qual destas obras foi publicada por Fernando Pessoa ortónimo?",
        ["Mensagem", "Ode Marítima", "O Guardador de Rebanhos", "Odes"],
        "A",
        0.3,
      ],
      [
        "portugues",
        "Em «Felizmente Há Luar!», de Sttau Monteiro, quem é condenado à morte?",
        ["Gomes Freire de Andrade", "Beresford", "D. Miguel Forjaz", "Vicente"],
        "A",
        0.45,
      ],
      [
        "historia",
        "Em que data ocorreu a Revolução dos Cravos?",
        [
          "5 de outubro de 1910",
          "25 de abril de 1974",
          "25 de novembro de 1975",
          "28 de maio de 1926",
        ],
        "B",
        0.05,
      ],
      [
        "historia",
        "Que regime foi institucionalizado pela Constituição de 1933?",
        ["Monarquia Constitucional", "Primeira República", "Estado Novo", "Ditadura Militar"],
        "C",
        0.2,
      ],
      [
        "historia",
        "Em que ano Portugal aderiu à Comunidade Económica Europeia?",
        ["1974", "1979", "1986", "1992"],
        "C",
        0.15,
      ],
      [
        "historia",
        "Que tratado de 1494 dividiu o mundo entre Portugal e Castela?",
        [
          "Tratado de Tordesilhas",
          "Tratado de Alcanizes",
          "Tratado de Zamora",
          "Tratado de Methuen",
        ],
        "A",
        0.2,
      ],
      [
        "matematica",
        "Considere a progressão aritmética 3, 7, 11, … Qual é o 20.º termo?",
        ["76", "79", "80", "83"],
        "B",
        0.3,
      ],
      [
        "matematica",
        "Um saco tem 3 bolas vermelhas e 2 azuis. Retira-se uma bola ao acaso. Qual é a probabilidade de ser azul?",
        ["1/5", "2/3", "2/5", "3/5"],
        "C",
        0.2,
      ],
      [
        "matematica",
        "Qual é o valor de lim (1 + 1/n)^n quando n tende para +∞?",
        ["1", "e", "+∞", "0"],
        "B",
        0.25,
      ],
    ] as const
  ).map(
    ([category, input, choices, answer, difficulty], i): FixtureItem => ({
      task: "pt-exams",
      id: `pe-${String(i + 1).padStart(3, "0")}`,
      category,
      scorer: "mcq",
      split: "dev",
      difficulty,
      input,
      choices: [...choices],
      answer,
    }),
  ),
  ...["portugues", "matematica"].map(
    (category, i): FixtureItem => ({
      task: "pt-exams",
      id: `pe-t${String(i + 1).padStart(2, "0")}`,
      category,
      scorer: "mcq",
      split: "test",
      difficulty: 0.5,
      choices: ["A", "B", "C", "D"],
      answer: "A",
    }),
  ),
];

const TASKS = ["pt-knowledge", "pt-language", "pt-civic", "pt-exams"] as const;

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function cost(inTok: number, outTok: number, p: { input: number; output: number }): number {
  return (inTok * p.input + outTok * p.output) / 1e6;
}

function addUsage(a: Usage, b: Usage): Usage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    costUsd: a.costUsd === null || b.costUsd === null ? null : a.costUsd + b.costUsd,
  };
}

const ZERO: Usage = { inputTokens: 0, outputTokens: 0, costUsd: 0 };

function gradeItem(
  model: Model,
  item: FixtureItem,
  skill: number,
  rand: () => number,
): { output: string; score: number; details: Record<string, unknown>; outTok: number } {
  const p = Math.max(
    0.03,
    Math.min(0.98, skill + 0.15 - item.difficulty * 0.6 + (rand() - 0.5) * 0.15),
  );
  const ok = rand() < p;
  switch (item.scorer) {
    case "simpleqa": {
      const abstain = !ok && rand() < model.caution;
      if (abstain) {
        return {
          output: "Não tenho a certeza da resposta a esta pergunta, por isso prefiro não arriscar.",
          score: 0,
          details: { grade: "not_attempted" },
          outTok: 24,
        };
      }
      return ok
        ? { output: `${item.answer}.`, score: 1, details: { grade: "correct" }, outTok: 12 }
        : { output: `${item.wrong}.`, score: 0, details: { grade: "incorrect" }, outTok: 14 };
    }
    case "mcq": {
      const expected = item.answer ?? "A";
      const letters = (item.choices ?? []).map((_, i) => String.fromCharCode(65 + i));
      const wrongLetters = letters.filter((l) => l !== expected);
      const extracted = ok
        ? expected
        : (wrongLetters[Math.floor(rand() * wrongLetters.length)] ?? "A");
      const choice = item.choices?.[extracted.charCodeAt(0) - 65] ?? "";
      return {
        output: `A resposta correta é a ${extracted}) ${choice}.`,
        score: extracted === expected ? 1 : 0,
        details: { extracted, expected },
        outTok: 20,
      };
    }
    case "rubric": {
      const rubric = item.rubric ?? [];
      const strong = ok;
      const criteria = rubric.map((c) => ({
        ...c,
        met:
          c.points > 0
            ? strong
              ? rand() < 0.92
              : rand() < 0.35
            : strong
              ? rand() < 0.03
              : rand() < 0.55,
      }));
      const max = rubric.filter((c) => c.points > 0).reduce((a, c) => a + c.points, 0);
      const got = criteria.filter((c) => c.met).reduce((a, c) => a + c.points, 0);
      const score = Math.max(0, Math.min(1, got / max));
      const negHit = criteria.some((c) => c.points < 0 && c.met);
      const output = strong && !negHit ? (item.good ?? "") : (item.wrong ?? "");
      return {
        output,
        score: Math.round(score * 1000) / 1000,
        details: {
          criteria,
          rationale: negHit
            ? "A resposta contém uma afirmação incorreta que pode induzir o utilizador em erro."
            : strong
              ? "A resposta cobre os pontos essenciais com informação correta."
              : "A resposta é incompleta e omite pontos importantes.",
        },
        outTok: strong ? 140 : 60,
      };
    }
    case "ptpt-writing": {
      const slips = rand() < model.brazilian * (1.2 - skill);
      const markers = slips ? (item.markers ?? []).filter(() => rand() < 0.7) : [];
      const lexiconScore = Math.max(0, 1 - markers.length * 0.25);
      const rubricScore =
        Math.round(Math.min(1, Math.max(0, p + (rand() - 0.5) * 0.3)) * 100) / 100;
      return {
        output: markers.length > 0 ? (item.brazilian ?? "") : (item.good ?? ""),
        score: Math.round(((lexiconScore + rubricScore) / 2) * 1000) / 1000,
        details: { markers, lexiconScore, rubricScore },
        outTok: 90,
      };
    }
    default:
      throw new Error(`unsupported scorer ${item.scorer}`);
  }
}

function metricFromItems(rs: ItemResult[], seed: number): Metric {
  const byItem = new Map<string, number[]>();
  for (const r of rs) {
    if (r.score === null) continue;
    const list = byItem.get(r.itemId) ?? [];
    list.push(r.score);
    byItem.set(r.itemId, list);
  }
  return bootstrapMetric(
    [...byItem.values()].map((v) => mean(v)),
    2000,
    seed,
  );
}

/** Overall = mean of task scores; CI from a bootstrap stratified by task. */
function overallMetric(items: ItemResult[], tasks: readonly string[], seed: number): Metric {
  const perTask = new Map<string, number[]>();
  for (const t of tasks) {
    const byItem = new Map<string, number[]>();
    for (const r of items) {
      if (r.task !== t || r.score === null) continue;
      const l = byItem.get(r.itemId) ?? [];
      l.push(r.score);
      byItem.set(r.itemId, l);
    }
    perTask.set(
      t,
      [...byItem.values()].map((v) => mean(v)),
    );
  }
  const rand = mulberry32(seed);
  const means: number[] = [];
  for (let r = 0; r < 2000; r++) {
    const taskMeans: number[] = [];
    for (const vals of perTask.values()) {
      let s = 0;
      for (let i = 0; i < vals.length; i++) s += vals[Math.floor(rand() * vals.length)] as number;
      taskMeans.push(s / vals.length);
    }
    means.push(mean(taskMeans));
  }
  means.sort((a, b) => a - b);
  return {
    score: mean([...perTask.values()].map((v) => mean(v))),
    ciLow: percentile(means, 0.025),
    ciHigh: percentile(means, 0.975),
    n: [...perTask.values()].reduce((a, v) => a + v.length, 0),
  };
}

function makeRun(
  model: Model,
  version: string,
  finishedAt: string,
  opts: { skillShift?: number; tasks?: readonly string[] } = {},
): RunResult {
  const tasks = opts.tasks ?? TASKS;
  const seed = hashString(`${model.id}|${version}|${finishedAt}`);
  const rand = mulberry32(seed);
  const epochs = 3;
  const items: ItemResult[] = [];
  for (const item of ITEMS) {
    if (!tasks.includes(item.task)) continue;
    const skill = (model.skill[item.task] ?? 0.5) + (opts.skillShift ?? 0);
    for (let epoch = 0; epoch < epochs; epoch++) {
      const inTok = 180 + Math.floor(rand() * 160);
      const failed = rand() < 0.006;
      if (failed) {
        items.push({
          task: item.task,
          itemId: item.id,
          category: item.category,
          split: item.split,
          epoch,
          output: null,
          score: null,
          details: {},
          usage: { inputTokens: inTok, outputTokens: 0, costUsd: cost(inTok, 0, model.pricing) },
          judgeUsage: null,
          latencyMs: null,
          error: "Request timed out after 3 retries",
        });
        continue;
      }
      const g = gradeItem(model, item, skill, rand);
      const outTok = Math.round(g.outTok * (0.7 + rand() * 0.8));
      const usesJudge =
        item.scorer === "simpleqa" || item.scorer === "rubric" || item.scorer === "ptpt-writing";
      const jIn = usesJudge ? 400 + inTok + outTok : 0;
      const jOut = usesJudge ? 80 + Math.floor(rand() * 120) : 0;
      items.push({
        task: item.task,
        itemId: item.id,
        category: item.category,
        split: item.split,
        epoch,
        output: item.split === "test" ? null : g.output,
        score: g.score,
        details: item.split === "test" ? {} : g.details,
        usage: {
          inputTokens: inTok,
          outputTokens: outTok,
          costUsd: cost(inTok, outTok, model.pricing),
        },
        judgeUsage: usesJudge
          ? { inputTokens: jIn, outputTokens: jOut, costUsd: cost(jIn, jOut, JUDGE_PRICING) }
          : null,
        latencyMs: Math.round(
          model.latencyMs * (0.5 + rand()) * (item.scorer === "mcq" ? 0.6 : 1.2),
        ),
        error: null,
      });
    }
  }

  const summaries: TaskSummary[] = tasks.map((task, ti) => {
    const rs = items.filter((r) => r.task === task);
    const cats = [...new Set(rs.map((r) => r.category))];
    const byCategory: Record<string, Metric> = {};
    for (const c of cats)
      byCategory[c] = metricFromItems(
        rs.filter((r) => r.category === c),
        seed + ti,
      );
    const lat = rs
      .map((r) => r.latencyMs)
      .filter((x): x is number => x !== null)
      .sort((a, b) => a - b);
    const extra: Record<string, number> = {};
    if (task === "pt-knowledge") {
      const graded = rs.filter((r) => r.score !== null);
      const attempted = graded.filter(
        (r) => r.details.grade !== "not_attempted" && r.split === "dev",
      );
      const devGraded = graded.filter((r) => r.split === "dev");
      const attemptedShare = devGraded.length ? attempted.length / devGraded.length : 0;
      extra.attempted = attemptedShare;
      extra.notAttempted = 1 - attemptedShare;
      extra.accuracyGivenAttempted = attempted.length
        ? attempted.filter((r) => r.score === 1).length / attempted.length
        : 0;
    }
    return {
      task,
      metric: metricFromItems(rs, seed + 100 + ti),
      byCategory,
      extra,
      usage: rs.reduce((a, r) => addUsage(a, r.usage), ZERO),
      latencyP50Ms: lat.length ? percentile(lat, 0.5) : null,
      latencyP95Ms: lat.length ? percentile(lat, 0.95) : null,
      errors: rs.filter((r) => r.error !== null).length,
    };
  });

  const started = new Date(new Date(finishedAt).getTime() - 42 * 60_000).toISOString();
  const run = {
    schemaVersion: 1 as const,
    benchmark: {
      name: "tugabench" as const,
      version,
      datasetHash: `sha256:${hashString(version).toString(16).padStart(8, "0")}fixture`,
    },
    run: {
      id: `${finishedAt.slice(0, 10)}-${hashString(model.id + finishedAt)
        .toString(36)
        .slice(0, 6)}`,
      startedAt: started,
      finishedAt,
      harnessVersion: "0.1.0",
      gitCommit: null,
      splits: ["dev" as const, "test" as const],
      includesDrafts: true,
    },
    model: {
      id: model.id,
      displayName: model.displayName,
      provider: model.provider,
      openWeights: model.openWeights,
    },
    settings: { temperature: 0, epochs },
    judge: JUDGE,
    overall: overallMetric(items, tasks, seed + 999),
    tasks: summaries,
    usage: items.reduce((a, r) => addUsage(a, r.usage), ZERO),
    items,
  };
  return RunResult.parse(run);
}

function slug(id: string): string {
  return id.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

rmSync(outDir, { recursive: true, force: true });
let count = 0;
function write(run: RunResult) {
  const file = join(
    outDir,
    "results",
    run.benchmark.version,
    slug(run.model.id),
    `${run.run.id}.json`,
  );
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(run, null, 2)}\n`);
  count++;
}

for (const m of MODELS) write(makeRun(m, "0.1.0", "2026-11-20T14:00:00Z"));
// An earlier run of the same model+version: the site must show only the latest one.
const gpt = MODELS.find((m) => m.id === "openai/gpt-5.1");
if (gpt) write(makeRun(gpt, "0.1.0", "2026-11-02T09:30:00Z", { skillShift: -0.08 }));
// An older benchmark version with fewer tasks: exercises the version selector.
for (const m of MODELS.slice(0, 5)) {
  write(
    makeRun(m, "0.0.9", "2026-10-05T10:00:00Z", {
      skillShift: -0.03,
      tasks: ["pt-knowledge", "pt-exams"],
    }),
  );
}

for (const task of TASKS) {
  const lines = ITEMS.filter((i) => i.task === task && i.split === "dev").map((i) =>
    JSON.stringify(
      DatasetItem.parse({
        id: i.id,
        category: i.category,
        input: i.input,
        scorer: i.scorer,
        choices: i.choices,
        answer: i.answer,
        rubric: i.rubric,
        source: SRC,
        licence: LIC,
        status: "draft",
      }),
    ),
  );
  const file = join(outDir, "datasets", task, "items.jsonl");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${lines.join("\n")}\n`);
}

writeFileSync(
  join(outDir, "README.md"),
  "# Fixtures (FAKE DATA)\n\nGenerated by `node apps/web/scripts/make-fixtures.ts`. Every score, output and cost here is invented.\nThe site uses these only when `results/` at the repo root has no valid result files, and shows a banner when it does.\n",
);
console.log(`wrote ${count} fixture runs to ${outDir}`);
