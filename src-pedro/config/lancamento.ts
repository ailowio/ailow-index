/**
 * D-P02: o subdomínio nasce NÃO indexável (3 camadas: meta, X-Robots-Tag no nginx/Traefik, robots.txt).
 * Constante versionada, não variável de ambiente: ligar a indexação é um PR do Pedro, não um deploy.
 * Teste: test/pedro/lancamento.test.ts + varredura do dist-pedro.
 */
export const PEDRO_PUBLIC_LAUNCH = false;

/** Valor do `<meta name="robots">`; `null` quando o lançamento público está ligado (a página indexa). */
export function metaRobots(lancado: boolean): string | null {
  return lancado ? null : "noindex, nofollow";
}

/** robots.txt do subdomínio. Sem sitemap em qualquer estado (decisão da W1: só o PR de lançamento cria um). */
export function robotsTxtPedro(lancado: boolean): string {
  return lancado ? "User-agent: *\nAllow: /\n" : "User-agent: *\nDisallow: /\n";
}
