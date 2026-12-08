/**
 * D-P07: `{{PREENCHER: descrição}}` marca o que só o Pedro pode confirmar. Nunca renderiza cru:
 * vira o selo "pendente" (componente Pendente.astro; no Markdown, o plugin rehype-preencher.ts).
 * Funções puras, testáveis em Node.
 */

export type Parte = { tipo: "texto"; texto: string } | { tipo: "pendente"; descricao: string };

export const DESCRICAO_PADRAO = "informação a preencher";

/** Cria uma regex nova a cada uso (a global guarda estado em `lastIndex`). */
export const padraoPreencher = () => /\{\{PREENCHER(?::\s*([^}]*?))?\s*\}\}/g;

export function contemPreencher(texto: string): boolean {
  return padraoPreencher().test(texto);
}

/** Quebra o texto em trechos comuns e marcadores pendentes, na ordem em que aparecem. */
export function partes(texto: string): Parte[] {
  const saida: Parte[] = [];
  let fim = 0;
  for (const m of texto.matchAll(padraoPreencher())) {
    const inicio = m.index ?? 0;
    if (inicio > fim) saida.push({ tipo: "texto", texto: texto.slice(fim, inicio) });
    saida.push({ tipo: "pendente", descricao: m[1]?.trim() || DESCRICAO_PADRAO });
    fim = inicio + m[0].length;
  }
  if (fim < texto.length) saida.push({ tipo: "texto", texto: texto.slice(fim) });
  return saida;
}

/** Para contextos sem HTML (title, meta, JSON-LD): o marcador vira "(pendente)". */
export function textoPlano(texto: string): string {
  return texto.replace(padraoPreencher(), "(pendente)");
}
