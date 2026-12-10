/** Regras do case em `formato: fluxo` (2026-12-09, case 02): funções puras, testadas em test/pedro/conteudo.test.ts. */
import { ETAPAS_FLUXO_MIN } from "../conteudo/esquemas";

export interface CaseFluxoMinimo {
  etapas?: ReadonlyArray<{ capitulo: number }>;
  fluxos?: readonly string[];
  documento?: { src: string };
}

/**
 * Problemas de um case em formato fluxo (lista vazia = ok), dado o número de capítulos (H2) do corpo, os slugs que
 * existem em `src/data/fluxos/` e um teste de existência para o arquivo do documento (caminho servido, ex.: /documentos/x.webp).
 */
export function problemasDoCaseFluxo(
  dados: CaseFluxoMinimo,
  capitulos: number,
  fluxosDisponiveis: ReadonlySet<string>,
  documentoExiste: (src: string) => boolean,
): string[] {
  const problemas: string[] = [];
  const etapas = dados.etapas ?? [];
  if (etapas.length < ETAPAS_FLUXO_MIN) problemas.push(`fluxo pede ao menos ${ETAPAS_FLUXO_MIN} etapas; veio ${etapas.length}`);
  for (const e of etapas) if (e.capitulo > capitulos) problemas.push(`etapa aponta para o capítulo ${e.capitulo}, e há ${capitulos}`);
  const fluxos = dados.fluxos ?? [];
  if (fluxos.length === 0) problemas.push("fluxo pede ao menos 1 fluxo para explorar");
  for (const f of fluxos) if (!fluxosDisponiveis.has(f)) problemas.push(`fluxo inexistente em src/data/fluxos: ${f}`);
  const repetidos = fluxos.filter((f, i) => fluxos.indexOf(f) !== i);
  if (repetidos.length) problemas.push(`fluxo repetido: ${repetidos.join(", ")}`);
  if (dados.documento && !documentoExiste(dados.documento.src)) problemas.push(`documento inexistente: ${dados.documento.src}`);
  return problemas;
}

const MESES: Record<string, number> = {
  jan: 1,
  fev: 2,
  mar: 3,
  abr: 4,
  mai: 5,
  jun: 6,
  jul: 7,
  ago: 8,
  set: 9,
  out: 10,
  nov: 11,
  dez: 12,
};

/**
 * Início do `periodo` de um case em PT ("2015 a 2026", "fev/2025 a dez/2026") como AAAAMM, para ordenar os cases do
 * mais antigo ao mais novo (pedido do Pedro, 2026-12-09). Ano sem mês conta como janeiro. Formato fora disso: erro.
 */
export function inicioDoPeriodo(periodo: string): number {
  const m = /^\s*(?:([a-z]{3})\/)?(\d{4})\b/.exec(periodo);
  if (!m) throw new Error(`período sem início reconhecível: ${periodo}`);
  const mes = m[1] ? MESES[m[1]] : 1;
  if (mes === undefined) throw new Error(`mês desconhecido no período: ${periodo}`);
  return Number(m[2]) * 100 + mes;
}
