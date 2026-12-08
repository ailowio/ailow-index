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
  email: "{{PREENCHER: e-mail de contato confirmado}}",
} as const;

export type Idioma = "pt" | "en";

export const OG_PEDRO = {
  caminho: "/og/pedro.png",
  largura: 1200,
  altura: 630,
  alt: "Pedro Fernandes, Fortaleza-CE. Fundador da Ailow.",
} as const;

export const SLUGS_CASES = [
  "sgi-financeiro-nfe-conciliacao",
  "pulse-iot-industrial",
  "ailow-cloud-saas",
  "agentes-ia-operacao",
  "gestao-aquisicao-relayout",
] as const;

export type SlugCase = (typeof SLUGS_CASES)[number];

export const FAMILIAS = ["fde", "iiot", "produto", "automacao"] as const;
/** D-P09: a EN cobre só estas famílias. */
export const FAMILIAS_EN = ["fde", "iiot"] as const;
