import { z } from "astro/zod";
import { CATEGORIAS } from "../../src/fluxos/esquema";

/**
 * Formatos fechados do conteúdo do subdomínio (PLANO W4, D-P08). Os mesmos esquemas servem ao build
 * (`content.config.ts`) e aos testes (`test/pedro/*.test.ts`): o conteúdo inválido derruba os dois.
 * `strictObject`: chave desconhecida (erro de digitação) reprova em vez de sumir calada.
 */

export const IDIOMAS = ["pt", "en"] as const;
export const STATUS = ["producao", "validacao", "prototipo", "descontinuado"] as const;
export const AREAS = ["SGI", "IoT", "Cloud", "Agentes", "Gestao", "Midia", "Formacao", "Sites", "Apps"] as const;
export const LETRAS = ["A", "B", "C", "D"] as const;
export const COBERTURAS = ["forte", "parcial", "lacuna"] as const;
export const NIVEIS = ["producao", "com-apoio", "estudou"] as const;
export const RESUMO_CASE_MAX = 220;
/** Glifo de cada cartão de prova da home (Rodada 2, A06): a UI desenha o SVG correspondente. */
export const ICONES_PROVA = ["cloud", "pulse", "sgi"] as const;
/** Grupos da stack (Rodada 2, P03/P06), alinhados por posição: o índice de um idioma é o do outro. */
export const GRUPOS_STACK = {
  pt: ["Back-end e dados", "Front-end", "IoT e firmware", "IA e automação", "Infra e entrega", "Gestão e processo", "Vídeo e mídia"],
  en: ["Back end and data", "Front end", "IoT and firmware", "AI and automation", "Infrastructure and delivery", "Management and process", "Video and media"],
} as const;
/** Prova pública dos certificados: a página de certificados do LinkedIn (D-R06); o site não publica código de credencial. */
export const PROVA_CERTIFICADOS = "https://www.linkedin.com/in/pedro-fernand/details/certifications/";

/** A família de vaga de cada letra do evidence.json (D-P09: A fde, B iiot, C produto, D automacao). */
export const FAMILIA_DA_LETRA = { A: "fde", B: "iiot", C: "produto", D: "automacao" } as const;

/** H2 do corpo de cada case, na ordem fechada da W4 (PT) e na tradução (EN). */
export const SECOES_CASE = {
  pt: ["Contexto", "Problema", "Restrições", "Decisões e trade-offs", "Arquitetura", "O que quebrou e como corrigi", "Resultado", "Stack"],
  en: ["Context", "Problem", "Constraints", "Decisions and trade-offs", "Architecture", "What broke and how I fixed it", "Result", "Stack"],
} as const;

/**
 * 2026-12-09 (pedido do Pedro): um case pode trocar o template fixo por capítulos próprios, com `formato: narrativo`.
 * Narrativo exige de 5 a 10 capítulos (H2) e uma linha do tempo cujos marcos apontam para os capítulos.
 */
export const FORMATOS_CASE = ["narrativo", "fluxo"] as const;
export const CAPITULOS_NARRATIVO = { min: 5, max: 10 } as const;
/**
 * 2026-12-09 (áudio do Pedro, case 02): `formato: fluxo` conta a história como um fluxo do n8n. Cada etapa é um nó
 * (ícone da categoria do Explorador) que abre um capítulo; `fluxos` traz os fluxos reais de `src/data/fluxos/` para
 * explorar na página; `documento` é uma imagem de prova servida de `public-pedro/documentos/`.
 */
export const ETAPAS_FLUXO_MIN = 6;
export const ESTADOS_ETAPA = ["ativo", "desligado", "substituido"] as const;
export const LINHA_DO_TEMPO_MIN = 6;
/** Glifos da linha do tempo do case (desenhados em `conteudo/glifos-linha.ts`). */
export const ICONES_LINHA = [
  "formacao",
  "planilha",
  "fabrica",
  "pressao",
  "planta",
  "caminhao",
  "raio",
  "fluxo",
  "codigo",
  "quadro",
] as const;

/** H2 do CV (mesma ordem nas duas línguas; chaves usadas por `cv/variantes.json`). */
export const SECOES_CV = ["resumo", "competencias", "experiencia", "formacao"] as const;
/**
 * Rodada 3 (Q10): ordem de leitura do contratante no CV base: quem sou e números → experiência → competências →
 * formação. As variantes usam a mesma (`cv/variantes.json`).
 */
export const ORDEM_CV = ["resumo", "experiencia", "competencias", "formacao"] as const;

const slugCase = z.enum([
  "sgi-financeiro-nfe-conciliacao",
  "pulse-iot-industrial",
  "ailow-cloud-saas",
  "agentes-ia-operacao",
  "gestao-aquisicao-relayout",
]);
const familia = z.enum(["fde", "iiot", "produto", "automacao"]);
const idEvidencia = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id de evidência: minúsculas, números e hífen");
const revisao = z.literal("pendente").optional();

/** `prova`: um dos 4 jeitos de apontar a prova (feed, link público, dado do repositório, fato da SPEC). */
export const PROVA = /^(feed:#\d{1,3}|https:\/\/\S+|dado:src\/data\/\S+|spec:§\d+)$/;

export const esquemaEvidencia = z.strictObject({
  id: idEvidencia,
  data: z.string().regex(/^\d{4}(-\d{2}){0,2}$/, "AAAA, AAAA-MM ou AAAA-MM-DD"),
  titulo: z.string().min(1),
  area: z.enum(AREAS),
  stack: z.array(z.string().min(1)),
  status: z.enum(STATUS),
  prova: z.string().regex(PROVA, "prova: feed:#NNN, https://…, dado:src/data/… ou spec:§N"),
  metrica: z.string().min(1, "métrica = texto da fonte ou {{PREENCHER: …}}"),
  familias: z.array(z.enum(LETRAS)).min(1),
  forca_evidencia: z.number().int().min(1).max(5),
});
export const esquemaEvidencias = z.array(esquemaEvidencia);
export type Evidencia = z.infer<typeof esquemaEvidencia>;

export const esquemaHome = z.strictObject({
  headline: z.string().min(1),
  subheadline: z.string().min(1),
  /** Revisão de 2026-12-15: o problema de quem usa o sistema, logo abaixo do subtítulo. */
  primeira_prova: z.string().min(1).max(220),
  /** Descrição curta para metadados e compartilhamento (o subtítulo passou de 160 caracteres). */
  descricao: z.string().min(1).max(160),
  /** Ação principal (casos, em /cases) e secundária (e-mail de `ctas`); só os rótulos moram aqui. */
  acoes: z.strictObject({ projetos: z.string().min(1).max(24), conversa: z.string().min(1).max(24) }),
  /** Rodada 3 (Q08): linha de formação logo abaixo do "Fundador da Ailow"; só fatos do CV (travado no teste). */
  formacao: z.array(z.string().min(1)).min(1).max(4),
  revisao_pedro: revisao,
  provas: z
    .array(
      z.strictObject({
        nome: z.string().min(1),
        /** Revisão de 2026-12-15: a pergunta de quem usa o sistema abre o cartão. */
        pergunta: z.string().min(1).max(60).regex(/\?$/, "pergunta: termina com ?"),
        o_que_e: z.string().min(1).max(110),
        numero: z.string().regex(/\d/, "numero: precisa conter um número"),
        icone: z.enum(ICONES_PROVA),
        titulo: z.string().min(1),
        evidencia: idEvidencia,
        rota: z.string().regex(/^\/(en\/)?cases\/[a-z0-9-]+$/),
      }),
    )
    .length(3),
  ctas: z.strictObject({ cv: z.string().regex(/^\/(en\/)?cv$/), linkedin: z.url(), email: z.string().min(1) }),
});

export const esquemaCase = z.strictObject({
  titulo: z.string().min(1),
  cliente: z.string().min(1),
  periodo: z.string().min(1),
  status: z.enum(STATUS),
  revisao_pedro: revisao,
  stack: z.array(z.string().min(1)),
  evidencias: z.array(idEvidencia).min(1),
  familias: z.array(z.enum(LETRAS)).min(1),
  resumo: z.string().min(1).max(RESUMO_CASE_MAX, `resumo com mais de ${RESUMO_CASE_MAX} caracteres`),
  formato: z.enum(FORMATOS_CASE).optional(),
  /** Só no formato narrativo: `capitulo` é a posição (1 = primeiro H2) do capítulo que o marco abre. */
  linha_do_tempo: z
    .array(
      z.strictObject({
        quando: z.string().min(1).max(24),
        titulo: z.string().min(1).max(60),
        texto: z.string().min(1).max(160),
        icone: z.enum(ICONES_LINHA),
        capitulo: z.number().int().min(1),
      }),
    )
    .optional(),
  /** Só no formato fluxo: os nós da história, em ordem; `capitulo` = posição do H2 que o nó abre. */
  etapas: z
    .array(
      z.strictObject({
        quando: z.string().min(1).max(24),
        titulo: z.string().min(1).max(48),
        texto: z.string().min(1).max(140),
        categoria: z.enum(CATEGORIAS),
        capitulo: z.number().int().min(1),
        estado: z.enum(ESTADOS_ETAPA).optional(),
      }),
    )
    .optional(),
  /** Só no formato fluxo: slugs de `src/data/fluxos/*.json`, na ordem das abas (a primeira abre aberta). */
  fluxos: z
    .array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/))
    .min(1)
    .optional(),
  documento: z
    .strictObject({
      src: z.string().regex(/^\/documentos\/[a-z0-9]+(-[a-z0-9]+)*\.webp$/),
      largura: z.number().int().positive(),
      altura: z.number().int().positive(),
      alt: z.string().min(1).max(240),
      legenda: z.string().min(1).max(240),
    })
    .optional(),
});
export type ItemLinhaDoTempo = NonNullable<z.infer<typeof esquemaCase>["linha_do_tempo"]>[number];
export type EtapaFluxo = NonNullable<z.infer<typeof esquemaCase>["etapas"]>[number];
export type DocumentoCase = NonNullable<z.infer<typeof esquemaCase>["documento"]>;

export const esquemaPara = z.strictObject({
  familia,
  titulo: z.string().min(1),
  revisao_pedro: revisao,
  por_que_eu: z.array(z.string().min(1)).length(3),
  requisitos: z
    .array(z.strictObject({ requisito: z.string().min(1), cobertura: z.enum(COBERTURAS), evidencias: z.array(idEvidencia) }))
    .min(1),
  cases: z.array(slugCase).min(1),
});

export const esquemaCv = z.strictObject({
  nome: z.string().min(1),
  headline: z.string().min(1),
  localizacao: z.string().min(1),
  linkedin: z.url(),
  email: z.string().min(1),
  site: z.url(),
  revisao_pedro: revisao,
});

/** Marco da linha do tempo: data, título, 1 linha e a prova (igual à da evidência quando há `evidencia`). */
const esquemaMarco = z.strictObject({
  data: z.string().regex(/^\d{4}(-\d{2}){0,2}$/, "AAAA, AAAA-MM ou AAAA-MM-DD"),
  titulo: z.string().min(1),
  texto: z.string().min(1).max(200),
  evidencia: idEvidencia.optional(),
  prova: z.string().regex(PROVA, "prova: feed:#NNN, https://…, dado:src/data/… ou spec:§N"),
});
export const esquemaTrajetoria = z.strictObject({
  titulo: z.string().min(1),
  revisao_pedro: revisao,
  marcos: z.array(esquemaMarco).min(10),
});

const slugVideo = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug de pacote da bancada (public/midia/<slug>)");
const esquemaVideo = z.strictObject({ slug: slugVideo, titulo: z.string().min(1) });
/**
 * Rodada 3, S7 (Q33): as categorias da /midia, na ordem do sumário. A página monta cada categoria a partir daqui; o
 * id é a âncora (`#na-tv`). `na-tv` e `palestra` vêm dos registros; as outras, de `longas` e `videos_bancada`.
 * 2026-12-11 (colheita): `reconhecimentos` (homenagens e prêmios em vídeo; a 1ª é o Sebrae Comunica 2026).
 */
export const CATEGORIAS_MIDIA = [
  "apresentacao",
  "na-tv",
  "reconhecimentos",
  "serie-entrevistas",
  "ailow-cloud",
  "o-que-eu-faco",
  "chao-de-fabrica",
  "palestra",
] as const;
const categoriaMidia = z.enum(CATEGORIAS_MIDIA);
/** Foto da palestra (S7, Q32; procedimento da revisão V13 do ADR 008): quadro recortado, WebP ≤ 80 KB, alt obrigatório. */
const esquemaFotoPalestra = z.strictObject({
  arquivo: z.string().regex(/^\/fotos\/sindigrafica\/[a-z0-9-]+\.webp$/),
  largura: z.number().int().positive(),
  altura: z.number().int().positive(),
  alt: z.string().min(10).max(300),
  /** Quadro de origem (`<vídeo>/frame_NNNNN`, só leitura, fora do repositório). Não aparece na página. */
  origem: z.string().regex(/^IMG_\d{4}\/frame_\d{5}$/),
});
export const esquemaMidia = z.strictObject({
  titulo: z.string().min(1),
  evidencias: z.array(idEvidencia),
  revisao_pedro: revisao,
  /** Sumário (Q33): nome e uma linha "o que você vai ver e por que importa", na ordem de `CATEGORIAS_MIDIA`. */
  categorias: z
    .array(
      z.strictObject({
        id: categoriaMidia,
        nome: z.string().min(1).max(60),
        /** Nome curto no sumário (cabe numa linha em 390 px); sem ele, vale o `nome`. */
        curto: z.string().min(1).max(20).optional(),
        resumo: z.string().min(1).max(220),
      }),
    )
    .length(CATEGORIAS_MIDIA.length),
  /** Os 4 registros públicos; `poster` e `videos` só apontam para arquivos já importados (ADR 008). */
  registros: z
    .array(
      z.strictObject({
        evidencia: idEvidencia,
        veiculo: z.string().min(1),
        data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        titulo: z.string().min(1),
        texto: z.string().min(1),
        poster: z
          .string()
          .regex(/^\/entrevistas\/[a-z0-9-]+\.webp$/)
          .optional(),
        videos: z.array(esquemaVideo),
        /** Q31: a entrevista completa, peça do manifesto da mídia longa (`src-pedro/conteudo/midia-longa.json`). */
        completa: slugVideo.optional(),
        /** Q32: fotos do registro (só a palestra). */
        fotos: z.array(esquemaFotoPalestra).min(3).max(6).optional(),
      }),
    )
    .length(4),
  /**
   * As 8 peças longas (ADR 011), com a categoria, o título da página e o selo de IA da bancada (as de `na-tv` são as
   * `completa` dos registros). A chave é `peca` (não
   * `slug`) de propósito: `slug:` é o que a integração copia de `public/midia/`, e a peça longa não mora lá.
   */
  longas: z.array(z.strictObject({ peca: slugVideo, titulo: z.string().min(1), categoria: categoriaMidia, selo_ia: z.boolean() })),
  /** Vídeos curtos da bancada (`public/midia/<slug>`) que não são de um dos 4 registros, cada um na sua categoria. */
  videos_bancada: z.array(z.strictObject({ slug: slugVideo, titulo: z.string().min(1), categoria: categoriaMidia })),
});

export const esquemaStack = z
  .array(
    z.strictObject({
      nome: z.string().min(1),
      nivel: z.enum(NIVEIS),
      evidencia: idEvidencia,
      grupo: z.enum([...GRUPOS_STACK.pt, ...GRUPOS_STACK.en]),
      como_uso: z.string().min(1),
      problema: z.string().min(1),
    }),
  )
  .min(10)
  .max(40);

const textoBilingue = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });

/**
 * 10 certificados do LinkedIn (P02): emissor e mês/ano, sem código de credencial (D-R06). Rodada 3 (Q20): `uso` diz,
 * em uma frase, onde o curso entrou no trabalho ou o que ficou dele, só quando uma fonte do site diz isso; `prova` é a
 * fonte dessa frase (a entrada do diário, no formato das evidências).
 */
export const esquemaCertificados = z.strictObject({
  prova: z.literal(PROVA_CERTIFICADOS),
  itens: z
    .array(
      z.strictObject({
        id: idEvidencia,
        nome: textoBilingue,
        emissor: z.string().min(1),
        emissao: z.string().regex(/^\d{4}-\d{2}$/, "AAAA-MM"),
        uso: textoBilingue.optional(),
        prova: z.string().regex(PROVA, "prova: feed:#NNN, https://…, dado:src/data/… ou spec:§N").optional(),
      }),
    )
    .length(10),
});

/**
 * Rodada 3 (Q20): cursos e capacitações que não são certificados do LinkedIn (os do diário e os do harness de cursos,
 * `D:/apps/harness/SOURCE.md` e `metodologias/INDEX.md`). `fonte` diz de onde veio o fato; `situacao` é só o que a fonte
 * escreve (concluído, matriculado, acesso de aluno).
 */
export const esquemaCapacitacoes = z.strictObject({
  itens: z
    .array(
      z.strictObject({
        id: idEvidencia,
        nome: textoBilingue,
        instituicao: z.string().min(1),
        quando: textoBilingue,
        situacao: textoBilingue,
        uso: textoBilingue.optional(),
        prova: z.string().regex(PROVA, "prova: feed:#NNN, https://…, dado:src/data/… ou spec:§N").optional(),
        fonte: z.string().regex(/^(feed:#\d{1,3}|harness:\S+)$/, "fonte: feed:#NNN ou harness:<arquivo>"),
      }),
    )
    .min(1),
});

/**
 * Rodada 3 (Q10): os números em destaque no topo do CV, logo abaixo do "quem sou". Cada um aponta para a evidência
 * cuja métrica traz o número (o teste confere que o número não é escrito à mão).
 */
export const esquemaDestaquesCv = z.strictObject({
  itens: z
    .array(z.strictObject({ numero: textoBilingue, texto: textoBilingue, evidencia: idEvidencia }))
    .min(4)
    .max(8),
});

export const esquemaVariantes = z.record(
  z.enum(LETRAS),
  z.strictObject({
    familia,
    ordem_secoes: z
      .array(z.enum(SECOES_CV))
      .length(SECOES_CV.length)
      .refine((o) => new Set(o).size === SECOES_CV.length, "ordem_secoes deve ser uma permutação das 4 seções"),
    cases_destaque: z.array(slugCase).min(1),
    /** Posições (0 a 4) dos grupos de competências do foco da família, na ordem de exibição (D-R13). */
    grupos_competencias: z.array(z.number().int().min(0).max(4)).min(1),
    /** Ids de `certificados.json` que ficam na variante (os mais relevantes à família). */
    certificados: z.array(idEvidencia).min(1),
    resumo: z.string().min(1),
    resumo_en: z.string().min(1),
  }),
);
