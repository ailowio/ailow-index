/** Identidade e contato do subdomínio (SPEC §1; D-P10). Fonte única: nenhuma página escreve estes valores à mão. */
export const SITE_PEDRO = {
  nome: "Pedro Fernandes",
  url: "https://pedro.ailow.com.br",
  apexUrl: "https://ailow.com.br",
  idioma: "pt-BR",
} as const;

export const CONTATO = {
  linkedin: "https://www.linkedin.com/in/pedro-fernand/",
  // D-P10 / A3: o e-mail não está publicado (sem MX confirmado); vira selo pendente até o Pedro confirmar.
  email: "pedrovictorfer@gmail.com",
} as const;

export type Idioma = "pt" | "en";

export const OG_PEDRO = {
  caminho: "/og/pedro.png",
  largura: 1200,
  altura: 630,
  alt: "Pedro Fernandes, Fortaleza-CE. Fundador da Ailow.",
} as const;

// Ordem cronológica, do mais antigo ao mais novo, pelo início do período (pedido do Pedro, 2026-12-09; travada em
// test/pedro/conteudo.test.ts). A lista de /cases segue esta ordem.
export const SLUGS_CASES = [
  "gestao-aquisicao-relayout",
  "agentes-ia-operacao",
  "sgi-financeiro-nfe-conciliacao",
  "pulse-iot-industrial",
  "ailow-cloud-saas",
] as const;

export type SlugCase = (typeof SLUGS_CASES)[number];

export const FAMILIAS = ["fde", "iiot", "produto", "automacao"] as const;
/** T08 (Rodada 2): a EN cobre as 4 famílias, como o PT. */
export const FAMILIAS_EN = FAMILIAS;
