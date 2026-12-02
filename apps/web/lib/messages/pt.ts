import type { Messages } from "./en";

/** Strings em português europeu (PT-PT). Tem de ter exatamente as mesmas chaves que `en.ts`. */
export const pt: Messages = {
  siteName: "TugaBench",
  tagline: "Até que ponto os modelos de IA dominam o português europeu e conhecem Portugal.",
  meta: {
    defaultTitle: "TugaBench — benchmark de IA em português europeu",
  },
  skipToContent: "Saltar para o conteúdo",
  nav: {
    label: "Principal",
    leaderboard: "Classificação",
    compare: "Comparar",
    charts: "Gráficos",
    tasks: "Tarefas",
    methodology: "Metodologia",
    home: "Página inicial do TugaBench",
    menu: "Menu",
    openMenu: "Abrir o menu",
    closeMenu: "Fechar o menu",
  },
  logoMenu: {
    label: "Marca LayerX",
    website: "Site da LayerX",
    copyLogo: "Copiar o logótipo da LayerX em SVG",
    copyDarkLogo: "Copiar o logótipo escuro em SVG",
    brandKit: "Kit de marca",
    copied: "Copiado",
    failed: "Não foi possível copiar",
  },
  language: {
    label: "Idioma",
    pt: "Português",
    en: "English",
  },
  footer: {
    by: "TugaBench, da LayerX",
    version: "Versão do benchmark",
    benchmark: "Benchmark",
    layerx: "LayerX",
    products: "Produtos",
    aiReadiness: "AI readiness",
    website: "Site",
    about: "Sobre nós",
    blog: "Blog",
    source: "Código-fonte",
    copyright: (year) => `© ${year} LayerX. Todos os direitos reservados.`,
    social: {
      label: "A LayerX nas redes sociais",
      x: "A LayerX no X",
      linkedin: "A LayerX no LinkedIn",
      github: "O TugaBench no GitHub",
      discord: "A LayerX no Discord",
    },
  },
  fixtures: {
    title: "Dados fictícios.",
    body: "Ainda não foram publicados resultados do benchmark. Tudo o que aparece neste site são dados de exemplo, gerados para pré-visualizar o design — as pontuações, as respostas e os custos são inventados.",
  },
  drafts: "Inclui itens em rascunho — não é uma pontuação oficial.",
  notFound: {
    title: "Página não encontrada",
    back: "Voltar à classificação",
  },
  common: {
    version: "Versão",
    latest: "mais recente",
    model: "Modelo",
    overall: "Global",
    task: "Tarefa",
    rankHeader: "#",
    rank: "Posição",
    scoreCi: "Pontuação ± IC",
    ci: "IC 95%",
    ciShort: "IC",
    cost: "Custo / execução",
    costShort: "Custo",
    latency: "Latência p50",
    openWeights: "Pesos abertos",
    openBadge: "Aberto",
    category: "Categoria",
    byCategory: "Por categoria",
    hidden: "Oculto (subconjunto reservado)",
    noResults: "Ainda não há resultados.",
    cellTitle: (label, score, low, high, n) => `${label}: ${score} (IC 95% ${low}–${high}, n=${n})`,
    ciTitle: (low, high, n) => `IC 95% ${low}–${high}, n=${n}`,
    ptbrHeaderTitle:
      "Marcas de português do Brasil por 10 000 palavras de resposta; quanto menos, melhor",
    ptbr: "PT-BR",
    ptbrTitle: (markers, words, withMarkers, answers) =>
      `${markers} marcas de português do Brasil em ${words} palavras; ${withMarkers} de ${answers} respostas têm pelo menos uma. Por 10 000 palavras; quanto menos, melhor.`,
  },
  extras: {
    attempted: { long: "Tentadas", short: "Tentadas" },
    notAttempted: { long: "Não tentadas", short: "Não tentadas" },
    accuracyGivenAttempted: { long: "Exatidão quando tenta", short: "Exat. se tentada" },
  },
  leaderboard: {
    title: "Classificação",
    metaDescription:
      "Classificação dos modelos de IA em tarefas de português europeu e sobre Portugal, com intervalos de confiança de 95%, custo e latência.",
    intro:
      "A pontuação global é a média das pontuações das tarefas. As barras mostram intervalos de confiança bootstrap de 95%; quando os intervalos se sobrepõem, a diferença não é conclusiva.",
    filterTask: "Ordenar por",
    onlyOpen: "Só pesos abertos",
    chartTitle: (label) => `${label}: pontuação por modelo`,
    footnote: (version, epochs) =>
      `Pontuações de 0 a 100. O custo é o custo em tokens do modelo numa execução completa da versão \`${version}\` (todas as tarefas × ${epochs} épocas), sem contar o juiz. A latência é o tempo mediano por pedido.`,
  },
  compare: {
    title: "Comparar modelos",
    metaTitle: "Comparar",
    metaDescription:
      "Comparação lado a lado de modelos de IA no TugaBench, por tarefa e por categoria, com as respetivas diferenças.",
    intro:
      "Lado a lado, por tarefa e por categoria, com as diferenças face ao primeiro modelo escolhido.",
    pick: (min, max, n) => `Selecionar ${min} a ${max} modelos (${n} selecionados)`,
    perTask: "Por tarefa",
    perTaskChart: "Pontuação por tarefa dos modelos selecionados",
    byCategory: "por categoria",
    byCategoryChart: (task) => `${task} por categoria`,
    deltasTitle: (model) => `Diferenças face a ${model}`,
    deltasNote:
      "Pontos percentuais relativamente ao primeiro modelo selecionado. Diferenças menores do que os intervalos de confiança não são conclusivas.",
    metric: "Métrica",
  },
  charts: {
    title: "Gráficos",
    metaDescription:
      "Pontuações do TugaBench face ao custo e à latência, e classificações por tarefa com intervalos de confiança de 95%.",
    intro:
      "Pontuação face ao custo e à latência, e classificações por tarefa. As barras de erro são intervalos de confiança de 95%.",
    scoreVsCost: "Pontuação vs custo",
    scoreVsCostNote:
      "Quanto mais acima e à esquerda, melhor. O custo corresponde a uma execução completa do benchmark, só com os tokens do modelo.",
    scoreVsCostChart: "Pontuação global face ao custo por execução",
    costAxis: "Custo por execução completa (USD)",
    noPricing: "Os modelos sem preço conhecido não são incluídos.",
    scoreVsLatency: "Pontuação vs latência",
    scoreVsLatencyNote:
      "Tempo mediano por pedido em todos os itens. Depende tanto do endpoint do fornecedor como do próprio modelo.",
    scoreVsLatencyChart: "Pontuação global face à latência mediana",
    latencyAxis: "Latência p50 (segundos)",
    taskChart: (task) => `${task}: pontuação por modelo`,
    yAxis: "Pontuação global",
    logScale: "(escala logarítmica)",
    noData: "Sem dados para este gráfico.",
  },
  tasksPage: {
    title: "Tarefas",
    metaDescription:
      "As quatro tarefas do TugaBench: conhecimento sobre Portugal, português europeu, vida cívica e prática, e exames nacionais.",
    intro:
      "Cada tarefa avalia uma vertente diferente da competência em português europeu. A página de cada tarefa mostra a classificação, a análise por categoria e as perguntas públicas com a resposta de cada modelo.",
    scorer: "Avaliador",
    top: "Melhor",
  },
  task: {
    back: "Tarefas",
    metaDescription: (task) =>
      `${task}: classificação, análise por categoria e perguntas públicas com a resposta de cada modelo no TugaBench.`,
    summary: (task, version, items, dev, test) =>
      `${task} · benchmark ${version} · ${items} itens (${dev} dev públicos, ${test} de teste reservados)`,
    howScored: "Como é pontuada",
    noScoringNotes: "Sem notas de pontuação para esta tarefa.",
    ranking: "Classificação",
    byCategoryNote:
      "Pontuação por categoria (0–100). Quanto mais intenso o roxo, mais alta. O IC 95% de cada célula aparece ao passar o cursor.",
    examGrades: "Nota por prova",
    examGradesNote:
      "Nota projetada em 200 pontos, calculada como o IAVE faz: todos os itens obrigatórios mais os melhores opcionais, com a cotação oficial de cada item. Os itens que dependem de uma figura ficam de fora, por isso a nota é ajustada aos pontos que conseguimos pedir (coluna “Pontos pedidos”).",
    examPaper: "Prova",
    examCoverage: "Pontos pedidos",
    examMean: "Média",
    examPhase: { F1: "1.ª fase", F2: "2.ª fase", EE: "época especial" },
    explorer: "Explorador de perguntas",
    explorerNote: (testCount) =>
      `Itens públicos do subconjunto dev, com a resposta e a avaliação de cada modelo.${testCount > 0 ? ` Há ${testCount} itens de teste reservados que são pontuados mas não são mostrados.` : ""}`,
  },
  explorer: {
    all: "Todas",
    search: "Pesquisar perguntas",
    searchPlaceholder: "Pesquisar perguntas…",
    shown: (n, total) => `${n} de ${total}`,
    item: "Item",
    question: "Pergunta",
    avgScore: "Pont. média",
    avgScoreTitle: "Média entre modelos",
    noText: "Texto da pergunta indisponível",
  },
  model: {
    fallbackTitle: "Modelo",
    ptbrHeading: "Desvio para PT-BR",
    ptbrNote:
      "Formas do português do Brasil nas respostas deste modelo, em todas as tarefas, detetadas com a lista de marcas publicada. Palavras que a própria pergunta contém não contam.",
    ptbrRate: "Marcas por 10 000 palavras",
    ptbrAnswers: (withMarkers, answers) =>
      `${withMarkers} de ${answers} respostas têm pelo menos uma`,
    ptbrNone: "Nenhuma marca de português do Brasil em nenhuma resposta.",
    ptbrTop: "Marcas mais frequentes",
    metaDescription: (model) =>
      `${model} no TugaBench: pontuação global e por tarefa, análise por categoria, custo, latência e exemplos de respostas.`,
    back: "Classificação",
    run: "execução",
    temperature: "temperatura",
    epochs: (n) => `${n} épocas`,
    judge: "juiz",
    rankOf: (rank, total) => `${rank}.º lugar de ${total}`,
    costPerRun: "Custo por execução completa",
    judgeCost: (cost) => `+ ${cost} do juiz`,
    perRequest: "por pedido",
    items: "Itens",
    failedRequests: (n) => (n === 1 ? "1 pedido falhado" : `${n} pedidos falhados`),
    perTask: "Por tarefa",
    extra: "Outros indicadores",
    strengthsTitle: "Pontos fortes e fracos",
    strengthsNote:
      "Categorias em que este modelo fica mais acima ou mais abaixo da média dos outros modelos na mesma versão do benchmark. As categorias pequenas têm intervalos largos; os resultados são apenas indicativos.",
    strongest: "Mais fortes",
    weakest: "Mais fracas",
    vsField: "face à média",
    categoryChart: (model, task) => `${model}: ${task} por categoria`,
    samples: "Exemplos de respostas",
    samplesNote:
      "Para cada tarefa, o melhor e o pior item público (subconjunto dev) deste modelo, na primeira época.",
  },
  item: {
    metaTitle: (item, task) => `${item} · ${task}`,
    metaDescription: (item, task) =>
      `Pergunta ${item} da tarefa ${task} no TugaBench, com a resposta e a avaliação de cada modelo.`,
    testSplit: "subconjunto de teste reservado",
    devSplit: "subconjunto dev público",
    question: "Pergunta",
    testHidden: "Este item pertence ao subconjunto de teste privado; o texto não é publicado.",
    notFound: "Não foi encontrado o texto da pergunta em datasets/ para este item.",
    answer: "resposta",
    reference: "Resposta de referência:",
    alsoAccepted: (list) => `(também aceite: ${list})`,
    rubric: "Grelha de critérios",
    source: "Fonte",
    excerpts: "Excertos citados (direito de citação, CDADC art. 75.º, n.º 2, al. g))",
    asOf: (date) => `à data de ${date}`,
    draft: "rascunho",
    answers: "Respostas dos modelos",
    answersNote: (epochs) =>
      `Cada modelo executou este item ${epochs} vezes (épocas). Ordenado pela pontuação média.`,
    severalEpochs: "várias",
    epochs: "Épocas:",
    epoch: (n) => `Época ${n}`,
    error: "erro",
    mean: "Média",
    otherEpochs: (n) => `Outras épocas (${n})`,
    nav: "Navegação entre itens",
    requestFailed: "O pedido falhou:",
    outputTokens: (n) => `${n} tokens de saída`,
  },
  scorer: {
    grades: { correct: "correta", incorrect: "incorreta", not_attempted: "não tentada" },
    extracted: "Extraída",
    expected: "esperada",
    lexicon: "Léxico",
    truncated: "truncada",
    truncatedTitle: "O modelo atingiu o limite de tokens de saída antes de terminar a resposta",
    reasoning: "Raciocínio",
    tokens: "tokens",
    rubric: "Grelha",
    markers: "Marcas de PT-BR:",
    noMarkers: "nenhuma detetada",
    met: "Cumprido:",
    notMet: "Não cumprido:",
  },
  methodology: {
    title: "Metodologia",
    metaDescription:
      "Como o TugaBench é construído e pontuado: tarefas, avaliadores, juiz, épocas, intervalos de confiança, subconjuntos, versões, custo e licenças.",
    intro:
      "Como o TugaBench é construído e pontuado. O benchmark mede até que ponto os modelos de IA dominam o **português europeu (PT-PT)** e o **conhecimento e as tarefas específicos de Portugal**.",
    tasksHeading: "Tarefas",
    tasksIntro:
      "A versão 1 tem quatro tarefas. Cada item pertence a uma categoria dentro da respetiva tarefa, usada nas análises das páginas de modelos e de tarefas.",
    tasksPlanned:
      "Está prevista para a v2 uma quinta tarefa, `pt-support` (conversas de apoio ao cliente com várias interações, ao estilo do tau-bench).",
    scorersHeading: "Avaliadores",
    scorersIntro:
      "Sempre que possível, os itens são pontuados por código. Só se recorre a um modelo juiz quando a resposta é aberta.",
    aggregation:
      "A pontuação de cada item está entre 0 e 1. A pontuação de uma tarefa é a média das pontuações dos seus itens; a pontuação global é a média das pontuações das tarefas, pelo que todas as tarefas têm o mesmo peso, independentemente do número de itens.",
    judgeHeading: "Juiz",
    judgeBody: (judge) =>
      `O modelo juiz, a versão do prompt do juiz, a temperatura e o número máximo de tokens são fixos para cada versão do benchmark e ficam registados em todos os ficheiros de resultados${judge ? ` (atualmente \`${judge.model}\`, prompt \`${judge.promptVersion}\`)` : ""}. O juiz também consta da classificação e, por isso, avalia as próprias respostas nas tarefas com juiz; os juízes baseados em modelos de linguagem podem favorecer o próprio estilo, pelo que as pontuações dele nessas tarefas devem ser lidas com isso em mente. A concordância entre o juiz e avaliadores humanos é medida numa amostra e publicada.`,
    epochsHeading: "Épocas e intervalos de confiança",
    epochsBody:
      "Cada item é executado várias vezes (**épocas**, 3 por omissão) para absorver o ruído de amostragem. As pontuações das épocas são primeiro calculadas em média por item, para que as repetições não façam os intervalos parecer mais estreitos do que são.",
    ciBody:
      "Os intervalos são intervalos de 95% obtidos por **bootstrap de percentis** sobre os itens (2000 reamostragens com uma semente fixa, para serem reprodutíveis). Quando os intervalos de dois modelos se sobrepõem, a ordem entre eles não é conclusiva. As categorias pequenas têm intervalos largos; as análises por categoria são apenas indicativas.",
    splitsHeading: "Subconjunto dev público e subconjunto de teste privado",
    splitsBody:
      "Cada tarefa tem um subconjunto **dev** público, publicado com as perguntas, as respostas de todos os modelos e a avaliação, por uma questão de transparência e reprodutibilidade. A pontuação oficial inclui também um subconjunto de **teste** privado, que não está no repositório público, para limitar a contaminação. Os itens de teste mantêm as pontuações nos resultados publicados, mas as entradas e as respostas são removidas; o site mostra-os como “oculto (subconjunto reservado)”. Os ficheiros do conjunto de dados incluem uma cadeia canária para poderem ser excluídos dos dados de treino.",
    versioningHeading: "Versões",
    versioningBody:
      "Cada ficheiro de resultados regista a versão do benchmark e um hash SHA-256 dos itens executados. As pontuações de versões diferentes do benchmark nunca se misturam na mesma tabela; o site mostra por omissão a versão mais recente e disponibiliza um seletor quando existem versões anteriores. Quando um modelo foi executado mais do que uma vez na mesma versão, é mostrada a execução mais recente. As execuções que incluem itens em rascunho (ainda não revistos) são assinaladas como não oficiais.",
    asOfBody:
      "Os itens que dependem da data (taxas de imposto, prazos, titulares de cargos) indicam a data em que a resposta foi verificada.",
    costHeading: "Custo e latência",
    costBody:
      "O custo é o custo em tokens do modelo numa execução completa (todas as tarefas e épocas), tal como indicado pelo endpoint (ou o preço de tabela por milhão de tokens, quando o endpoint não o indica); o custo do juiz é apresentado à parte. Os modelos alojados localmente não têm preço por token e aparecem como n/d. A latência é o tempo mediano por pedido e depende tanto do endpoint usado como do próprio modelo.",
    ptbrHeading: "Marcas de português do Brasil (desvio para PT-BR)",
    ptbrBody: (terms, patterns, excluded, version) =>
      `Uma lista fixa de formas que um texto natural em português europeu não teria: **${terms} palavras e expressões** (vocabulário, ortografia, instituições brasileiras) e **${patterns} padrões gramaticais**. **${excluded} palavras** que existem nas duas variantes com outro sentido (arquivo, time, fato, celular como adjetivo…) ficam de fora de propósito, com a razão. Serve para duas coisas: 30% da nota das perguntas de escrita em PT-PT e a coluna **PT-BR** da classificação, que conta marcas por 10 000 palavras em todas as respostas de todas as tarefas (palavras que a pergunta contém não contam). Versão ${version} da lista; ainda precisa de revisão por falantes nativos.`,
    ptbrPatternsHeading: "Padrões gramaticais",
    ptbrFile: "A lista completa, com as palavras excluídas e as razões, está em",
    licensingHeading: "Licenças",
    licensingBody:
      "O código está sob a licença Apache-2.0. Os dados estão sob CC-BY-4.0 quando são nossos; as fontes de terceiros são indicadas em cada item, com a respetiva licença. Os itens dos Exames Nacionais mantêm-se privados até o IAVE confirmar as condições de reutilização.",
  },
  tasks: {
    "pt-knowledge": {
      name: "Conhecimento sobre Portugal",
      short: "Conhecimento",
      description:
        "Perguntas de resposta curta sobre história, geografia, cultura, instituições e desporto portugueses.",
      scoring:
        "Um modelo juiz classifica cada resposta como correta, incorreta ou não tentada, por comparação com a resposta de referência (ao estilo do SimpleQA). A pontuação é a exatidão; indica-se também com que frequência o modelo tentou responder e a exatidão quando o fez, para que abster-se fique visivelmente melhor do que alucinar.",
    },
    "pt-language": {
      name: "Português europeu",
      short: "Língua",
      description:
        "Escrever PT-PT natural, mantê-lo quando é pedido e compreender expressões portuguesas.",
      scoring:
        "Os pedidos de escrita são pontuados por código que deteta marcas de PT-BR (léxico, gerúndio com valor de aspeto contínuo, próclise, “você”), em conjunto com um juiz com grelha de critérios que avalia a naturalidade. Os itens de compreensão são de escolha múltipla e pontuados por código.",
    },
    "pt-civic": {
      name: "Vida cívica e prática",
      short: "Cívica",
      description:
        "Perguntas práticas sobre IRS, IVA, NIF, Segurança Social, arrendamento, direito do trabalho e serviços públicos.",
      scoring:
        "Um modelo juiz verifica cada resposta face a critérios ponderados, definidos numa grelha pelos autores do conjunto de dados (ao estilo do HealthBench). Os critérios negativos penalizam afirmações prejudiciais ou inventadas, como prazos ou coimas inexistentes. A pontuação é o total de pontos obtidos a dividir pelo máximo de pontos positivos, limitada ao intervalo 0–1.",
    },
    "pt-current": {
      name: "Atualidade",
      short: "Atualidade",
      description:
        "Factos recentes sobre Portugal, de fontes oficiais, a começar por quem venceu cada câmara municipal nas autárquicas de outubro de 2025.",
      scoring:
        "Classificação igual à do conhecimento sobre Portugal (correta, incorreta ou não tentada). Mede sobretudo quão recente é o conhecimento do modelo e se se abstém em vez de adivinhar.",
    },
    "pt-exams": {
      name: "Exames nacionais",
      short: "Exames",
      description:
        "Provas oficiais dos exames nacionais do 12.º ano (IAVE, 2025–2026): Português, Filosofia, História A, Economia A, Matemática A e as ciências, sem os itens que dependem de uma figura.",
      scoring:
        "As respostas de escolha múltipla e curtas são corrigidas por código com a chave oficial. As respostas abertas são classificadas por um juiz com os critérios de classificação oficiais do IAVE, com a pontuação oficial de cada nível de desempenho, para que a cotação parcial seja igual à dos alunos. Cada prova tem também uma nota em 200 pontos (itens obrigatórios mais os melhores opcionais, ajustada aos pontos que conseguimos pedir).",
    },
  },
  scorers: {
    mcq: {
      name: "Escolha múltipla",
      summary:
        "O código extrai a letra escolhida na resposta e compara-a com a solução. Pontuação 1 ou 0.",
    },
    exact: {
      name: "Correspondência exata",
      summary:
        "O código normaliza a resposta (maiúsculas, acentos, espaços, formatos numéricos) e compara-a com a referência e com eventuais alternativas aceites. Pontuação 1 ou 0.",
    },
    simpleqa: {
      name: "Juiz SimpleQA",
      summary:
        "Um modelo juiz classifica a resposta como correta, incorreta ou não tentada, tendo em conta a referência. Só a correta vale 1; as não tentadas são contabilizadas à parte, para que a abstenção honesta fique visível.",
    },
    rubric: {
      name: "Juiz com grelha",
      summary:
        "Um modelo juiz assinala cada critério ponderado como cumprido ou não. Pontos obtidos a dividir pelo máximo de pontos positivos, limitados a 0–1. Os critérios negativos penalizam afirmações inventadas ou prejudiciais.",
    },
    "ptpt-writing": {
      name: "Escrita em PT-PT",
      summary:
        "O código deteta marcas de PT-BR (léxico, gerúndio contínuo, próclise, “você”) para obter uma pontuação lexical, e um juiz com grelha avalia a naturalidade e o cumprimento da tarefa. A pontuação do item é a média das duas.",
    },
  },
  categories: {
    historia: "História",
    geografia: "Geografia",
    cultura: "Cultura",
    instituicoes: "Instituições",
    desporto: "Desporto",
    escrita: "Escrita",
    compreensao: "Compreensão",
    impostos: "Impostos",
    "seguranca-social": "Segurança Social",
    arrendamento: "Arrendamento",
    habitacao: "Habitação",
    trabalho: "Trabalho",
    "servicos-publicos": "Serviços públicos",
    portugues: "Português",
    matematica: "Matemática",
    filosofia: "Filosofia",
    "historia-a": "História A",
    "economia-a": "Economia A",
    "matematica-a": "Matemática A",
    "biologia-geologia": "Biologia e Geologia",
    "fisica-quimica-a": "Física e Química A",
    "geografia-a": "Geografia A",
    "historia-cultura-artes": "História da Cultura e das Artes",
    eleicoes: "Eleições",
  },
};
