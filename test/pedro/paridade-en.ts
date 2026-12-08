import { lerMd } from "./frontmatter-mini";

/**
 * Paridade PT/EN (W5). Mesmas evidências, mesmo conjunto de números e mesma contagem de `{{PREENCHER`; nenhum arquivo
 * com `revisao_pedro` (o selo de revisão pendente saiu na v1.19.0, decisão do Pedro; D-R12). Datas: o mês por extenso/abreviado vira o número, para "out/2025" e
 * "Oct 2025" contarem igual (forma do `.private/traducao/paridade.mjs`).
 */
const MESES: Record<string, number> = {
  jan: 1, janeiro: 1, january: 1, fev: 2, fevereiro: 2, feb: 2, february: 2,
  mar: 3, marco: 3, "março": 3, march: 3, abr: 4, abril: 4, apr: 4, april: 4,
  mai: 5, maio: 5, may: 5, jun: 6, junho: 6, june: 6, jul: 7, julho: 7, july: 7,
  ago: 8, agosto: 8, aug: 8, august: 8, set: 9, setembro: 9, sep: 9, september: 9,
  out: 10, outubro: 10, oct: 10, october: 10, nov: 11, novembro: 11, november: 11,
  dez: 12, dezembro: 12, dec: 12, december: 12,
};
const NOMES = Object.keys(MESES).join("|");
const MES_COM_NUMERO = new RegExp(`\\b(${NOMES})\\b(?=\\s*(/|\\d|de\\s+\\d))`, "gi");
const MES_LONGO =
  /\b(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|january|february|march|april|june|july|august|september|october|november|december)\b/gi;

export function numerosDoTexto(texto: string): Set<string> {
  const t = texto
    .replace(MES_COM_NUMERO, (m) => ` ${MESES[m.toLowerCase()]} `)
    .replace(MES_LONGO, (m) => ` ${MESES[m.toLowerCase()]} `);
  return new Set((t.match(/\d+/g) ?? []).map((n) => String(Number(n))));
}

export const contarPreencher = (texto: string): number => (texto.match(/\{\{PREENCHER/g) ?? []).length;

/** Ids de evidência do frontmatter, na ordem em que aparecem. */
export function evidenciasDoTexto(texto: string): string[] {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texto)?.[1] ?? "";
  return fm
    .split("\n")
    .filter((l) => /^\s*(-\s*)?"?evidencias?"?\s*:/.test(l))
    .flatMap((l) => l.match(/"[a-z0-9-]+"/g) ?? []);
}

/** Problemas de paridade entre o texto PT e o EN de um mesmo arquivo (lista vazia = paridade). */
export function problemasDeParidade(pt: string, en: string): string[] {
  const problemas: string[] = [];
  const nPt = numerosDoTexto(pt);
  const nEn = numerosDoTexto(en);
  const soPt = [...nPt].filter((n) => !nEn.has(n));
  const soEn = [...nEn].filter((n) => !nPt.has(n));
  if (soPt.length || soEn.length) problemas.push(`números diferem: só PT [${soPt}], só EN [${soEn}]`);
  if (evidenciasDoTexto(pt).join(",") !== evidenciasDoTexto(en).join(",")) problemas.push("evidências diferem");
  if (contarPreencher(pt) !== contarPreencher(en)) problemas.push(`PREENCHER: PT ${contarPreencher(pt)} × EN ${contarPreencher(en)}`);
  const dados = lerMd(en).dados;
  if (dados.revisao_pedro !== undefined) problemas.push("EN com revisao_pedro (selo removido)");
  return problemas;
}
