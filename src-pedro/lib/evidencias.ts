import type { Idioma } from "../config/site";
import type { Evidencia } from "../conteudo/esquemas";

/** Funções puras sobre evidências (a única fonte de fatos e números do conteúdo, W2/W3). */

export interface LinkProva {
  /** Rótulo curto da prova ("Diário #025", "PR público", …) ainda sem tradução: a chave diz o tipo. */
  tipo: "feed" | "publica" | "dado" | "spec";
  /** Número do feed, quando `tipo === "feed"`. */
  numero?: number;
  /** Destino navegável; `undefined` quando a prova não tem página própria neste site. */
  href?: string;
}

/** Prefixo das rotas do idioma (o EN mora em /en, D-P09). */
const prefixo = (idioma: Idioma) => (idioma === "en" ? "/en" : "");

/**
 * Âncora de uma entrada do diário do subdomínio (a mesma de `pages/diario.astro` e `pages/en/diario.astro`).
 * Rodada 3, S5: a página EN aponta para o diário EN (antes ia para o PT).
 */
export const ancoraDiario = (numero: number, idioma: Idioma = "pt"): string =>
  `${prefixo(idioma)}/diario#pr-${String(numero).padStart(3, "0")}`;

/**
 * Para onde a prova de uma evidência aponta, no idioma da página. `feed:#NNN` só vira link se a entrada aparece no
 * `/diario` do subdomínio (`visiveis`); `dado:` aponta para a página que mostra o dado; `spec:` não tem página.
 */
export function provaDe(prova: string, visiveis: ReadonlySet<number>, idioma: Idioma = "pt"): LinkProva {
  const feed = /^feed:#(\d+)$/.exec(prova);
  if (feed) {
    const numero = Number(feed[1]);
    return visiveis.has(numero) ? { tipo: "feed", numero, href: ancoraDiario(numero, idioma) } : { tipo: "feed", numero };
  }
  if (prova.startsWith("https://")) return { tipo: "publica", href: prova };
  if (prova.startsWith("dado:src/data/trajetoria")) return { tipo: "dado", href: `${prefixo(idioma)}/trajetoria` };
  if (prova.startsWith("dado:")) return { tipo: "dado" };
  return { tipo: "spec" };
}

/** Números de entrada do feed citados pelas evidências. */
export function numerosDoFeed(evidencias: readonly Pick<Evidencia, "prova">[]): number[] {
  return evidencias.flatMap((e) => {
    const m = /^feed:#(\d+)$/.exec(e.prova);
    return m ? [Number(m[1])] : [];
  });
}

/** Ids citados que não existem no inventário (lista vazia = tudo resolve). */
export function idsInexistentes(citados: readonly string[], existentes: ReadonlySet<string>): string[] {
  return [...new Set(citados)].filter((id) => !existentes.has(id)).sort();
}

/** Mapa id → evidência. */
export const porId = (evidencias: readonly Evidencia[]): Map<string, Evidencia> => new Map(evidencias.map((e) => [e.id, e]));
