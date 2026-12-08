/**
 * CONTEÚDO PROVISÓRIO (W1-f). Será trocado na W6 por `content/pedro/` (D-P08, coleções em content.config.ts).
 * Regra da casa: aqui não há fato inventado. O que só o Pedro (ou a W4) pode escrever é `{{PREENCHER: ...}}`,
 * que o build transforma no selo "pendente". Rótulos de navegação são estrutura do site, não afirmação.
 */
import { FAMILIAS, SLUGS_CASES } from "../config/site";

export type Familia = (typeof FAMILIAS)[number];
export type SlugCase = (typeof SLUGS_CASES)[number];

const p = (descricao: string) => `{{PREENCHER: ${descricao}}}`;

export const HOME = {
  headline: p("headline da home (posicionamento escolhido na W4)"),
  subheadline: p("subheadline da home"),
  provas: [1, 2, 3].map((n) => ({
    titulo: p(`prova ${n}: título`),
    evidencia: p(`prova ${n}: número com fonte (evidence.json)`),
  })),
};

export const CASES: Record<SlugCase, { titulo: string; resumo: string }> = Object.fromEntries(
  SLUGS_CASES.map((s) => [s, { titulo: p(`título do case ${s}`), resumo: p(`resumo do case ${s} (até 220 caracteres)`) }]),
) as Record<SlugCase, { titulo: string; resumo: string }>;

/** Seções de um case, na ordem da SPEC (W4). */
export const SECOES_CASE = [
  "Contexto",
  "Problema",
  "Restrições",
  "Decisões e trade-offs",
  "Arquitetura",
  "O que quebrou e como corrigi",
  "Resultado",
  "Stack",
] as const;

export const FAMILIA: Record<Familia, { titulo: string; porQueEu: string }> = Object.fromEntries(
  FAMILIAS.map((f) => [f, { titulo: p(`título da família ${f}`), porQueEu: p(`por que eu para ${f}: 3 bullets com evidência`) }]),
) as Record<Familia, { titulo: string; porQueEu: string }>;

export const CV = {
  resumo: p("resumo do CV (3 a 4 frases)"),
  experiencia: p("experiência: Copel (sócio-gestor) e Ailow (fundador), com datas e entregas"),
  formacao: p("formação e idiomas"),
};

export const STACK_NUCLEO = p("núcleo da stack: 10 a 15 tecnologias com nível e prova");
export const TRAJETORIA = p("introdução da trajetória; os fatos vêm de src/data/trajetoria.ts na W6");
export const MIDIA = p("introdução da mídia; os fatos vêm de src/data/na-tv.ts na W6");
