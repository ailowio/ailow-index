// Lighthouse CI do subdomínio pedro (W8, ADR 009): mesmo padrão do lighthouserc.cjs, sobre o dist-pedro.
// Celular (perfil padrão do Lighthouse), 3 execuções por rota, a nota passa se a MELHOR das 3 cumprir a meta
// (agregação "optimistic"), upload só para o sistema de arquivos (nada sai do runner).
// SEO fica FORA das metas de propósito: o subdomínio é noindex (D-P02) e o Lighthouse derruba a nota de SEO por isso.
// A SPEC pede > 90 em desempenho e acessibilidade; a meta aqui é 0,90 (o mesmo piso do site). Acessibilidade 1 é bônus.
// Rodada 3 (S9, D-R3-S9): /trajetoria/ (animações da S6, com script inline) e /diario/ (filtros da S5) entram no CI.
const ROTAS = ["/", "/cases/pulse-iot-industrial/", "/para/fde/", "/cv/", "/trajetoria/", "/diario/"];

const CATEGORIAS = {
  "categories:performance": ["error", { minScore: 0.9 }],
  "categories:accessibility": ["error", { minScore: 0.9 }],
  "categories:best-practices": ["error", { minScore: 0.9 }],
};

const assertMatrix = ROTAS.map((rota) => ({
  matchingUrlPattern: rota === "/" ? "^https?://[^/]+/(index\\.html)?$" : `^https?://[^/]+${rota.replace(/\/$/, "")}/(index\\.html)?$`,
  assertions: {
    ...CATEGORIAS,
    // Zero terceiros antes do toque (ADR 005).
    "resource-summary:third-party:count": ["error", { maxNumericValue: 0 }],
  },
}));

module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist-pedro",
      url: ROTAS.map((r) => `${r}index.html`),
      numberOfRuns: 3,
      settings: { chromeFlags: "--headless=new --no-sandbox" },
    },
    assert: { assertMatrix },
    upload: { target: "filesystem", outputDir: ".lighthouseci/relatorios-pedro" },
  },
};
