import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RAIZ } from "./conteudo-fs";

/**
 * 2026-12-11, pedido do Pedro ("tinha texto se sobrepondo" nos PDFs do CV). Medido com PyMuPDF: 5 dos 6 PDFs tinham
 * linhas sobrepostas na página 2 (o cargo seguinte desenhado por cima do fim do anterior). Causa: no papel, o artigo,
 * as seções, o cargo e a lista de itens continuavam em CSS grid; quando um item com `break-inside: avoid` pula de
 * página dentro de um grid, o Chromium posiciona o irmão seguinte por cima. No print, esses contêineres são blocos
 * comuns e o espaçamento vira margem.
 */

const css = readFileSync(join(RAIZ, "src-pedro", "styles", "cv.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const inicio = css.indexOf("@media print");
const print = css.slice(inicio);

/** Declarações de uma regra cujo seletor é exatamente `seletor`, dentro do bloco de impressão. */
function regra(seletor: string): string {
  const escapado = seletor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`(?:^|[{},;]\\s*)${escapado}\\s*\\{([^}]*)\\}`, "m").exec(print);
  return m?.[1] ?? "";
}

describe("CV no papel: contêineres que atravessam a quebra de página são blocos", () => {
  it("há bloco de impressão no cv.css", () => {
    expect(inicio).toBeGreaterThan(0);
  });

  for (const seletor of ["article.cv", "article.cv .cv-secao", "article.cv .cv-cargo", "article.cv .cv-linha"]) {
    it(`${seletor}: display block no print`, () => {
      expect(regra(seletor)).toMatch(/display:\s*block/);
    });
  }

  it("o espaço entre filhos vira margem (o gap não vale em bloco)", () => {
    for (const seletor of ["article.cv > * + *", "article.cv .cv-secao > * + *", "article.cv .cv-cargo > * + *", "article.cv .cv-linha > * + *"]) {
      expect(regra(seletor), seletor).toMatch(/margin-block-start:\s*[\d.]+mm/);
    }
  });
});
