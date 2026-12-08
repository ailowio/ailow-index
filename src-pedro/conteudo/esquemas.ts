import { z } from "astro/zod";

/**
 * Formatos fechados do conteúdo do subdomínio (PLANO W4, D-P08). Os mesmos esquemas servem ao build
 * (`content.config.ts`) e aos testes (`test/pedro/*.test.ts`): o conteúdo inválido derruba os dois.
 * `strictObject`: chave desconhecida (erro de digitação) reprova em vez de sumir calada.
 */

export const IDIOMAS = ["pt", "en"] as const;
export const STATUS = ["producao", "validacao", "prototipo", "descontinuado"] as const;
export const AREAS = ["SGI", "IoT", "Cloud", "Agentes", "Gestao", "Midia", "Formacao"] as const;
export const LETRAS = ["A", "B", "C", "D"] as const;
export const COBERTURAS = ["forte", "parcial", "lacuna"] as const;
export const NIVEIS = ["producao", "com-apoio", "estudou"] as const;
export const RESUMO_CASE_MAX = 220;

/** A família de vaga de cada letra do evidence.json (D-P09: A fde, B iiot, C produto, D automacao). */
export const FAMILIA_DA_LETRA = { A: "fde", B: "iiot", C: "produto", D: "automacao" } as const;

/** H2 do corpo de cada case, na ordem fechada da W4 (PT) e na tradução (EN). */
export const SECOES_CASE = {
  pt: ["Contexto", "Problema", "Restrições", "Decisões e trade-offs", "Arquitetura", "O que quebrou e como corrigi", "Resultado", "Stack"],
  en: ["Context", "Problem", "Constraints", "Decisions and trade-offs", "Architecture", "What broke and how I fixed it", "Result", "Stack"],
} as const;

/** H2 do CV (mesma ordem nas duas línguas; chaves usadas por `cv/variantes.json`). */
export const SECOES_CV = ["resumo", "competencias", "experiencia", "formacao"] as const;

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
  revisao_pedro: revisao,
  provas: z
    .array(z.strictObject({ titulo: z.string().min(1), evidencia: idEvidencia, rota: z.string().regex(/^\/(en\/)?cases\/[a-z0-9-]+$/) }))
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
});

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

export const esquemaTrajetoria = z.strictObject({ titulo: z.string().min(1), revisao_pedro: revisao });
export const esquemaMidia = z.strictObject({ titulo: z.string().min(1), evidencias: z.array(idEvidencia), revisao_pedro: revisao });

export const esquemaStack = z.array(z.strictObject({ nome: z.string().min(1), nivel: z.enum(NIVEIS), evidencia: idEvidencia })).min(10).max(15);

export const esquemaVariantes = z.record(
  z.enum(LETRAS),
  z.strictObject({
    familia,
    ordem_secoes: z
      .array(z.enum(SECOES_CV))
      .length(SECOES_CV.length)
      .refine((o) => new Set(o).size === SECOES_CV.length, "ordem_secoes deve ser uma permutação das 4 seções"),
    cases_destaque: z.array(slugCase).min(1),
    resumo: z.string().min(1),
  }),
);
