import { describe, expect, it } from "vitest";
import { arquivosMd, lerTexto } from "./conteudo-fs";
import { contarPreencher, evidenciasDoTexto, numerosDoTexto, problemasDeParidade } from "./paridade-en";

/** W5: cada arquivo EN é a tradução do PT, sem fato novo, sem número diferente e com a revisão do Pedro pendente. */
const pares = arquivosMd()
  .filter((r) => r.endsWith(".en.md"))
  .map((en) => ({ en, pt: en.replace(/\.en\.md$/, ".pt.md") }));

describe("paridade PT/EN", () => {
  it("cobre home, cv, para/fde, para/iiot e os 5 cases", () => {
    expect(pares.map((p) => p.en.replace(/\.en\.md$/, "")).sort()).toEqual(
      [
        "cases/agentes-ia-operacao",
        "cases/ailow-cloud-saas",
        "cases/gestao-aquisicao-relayout",
        "cases/pulse-iot-industrial",
        "cases/sgi-financeiro-nfe-conciliacao",
        "cv",
        "home",
        "para/fde",
        "para/iiot",
      ].sort(),
    );
  });

  for (const { pt, en } of pares) {
    it(`${en}: mesmas evidências, mesmos números, mesma contagem de PREENCHER, revisão pendente`, () => {
      expect(problemasDeParidade(lerTexto(pt), lerTexto(en))).toEqual([]);
    });
  }

  describe("canário: a paridade reprova a divergência plantada", () => {
    const pt = '---\nevidencias: ["a-b"]\nrevisao_pedro: pendente\n---\nEntreguei 12 itens em out/2025. {{PREENCHER: x}}\n';
    const en = '---\nevidencias: ["a-b"]\nrevisao_pedro: pendente\n---\nI shipped 12 items in Oct 2025. {{PREENCHER: x}}\n';

    it("o par fiel passa (mês por extenso conta como o mesmo número)", () => {
      expect(problemasDeParidade(pt, en)).toEqual([]);
    });

    it("número trocado, evidência trocada, PREENCHER a menos e revisão ausente reprovam", () => {
      expect(problemasDeParidade(pt, en.replace("12", "13")).join()).toMatch(/números diferem/);
      expect(problemasDeParidade(pt, en.replace('"a-b"', '"c-d"')).join()).toMatch(/evidências diferem/);
      expect(problemasDeParidade(pt, en.replace("{{PREENCHER: x}}", "")).join()).toMatch(/PREENCHER/);
      expect(problemasDeParidade(pt, en.replace("revisao_pedro: pendente\n", "")).join()).toMatch(/revisao_pedro/);
    });

    it("helpers: números, ids e marcadores", () => {
      expect([...numerosDoTexto("26 a 29/10/2026")].sort()).toEqual(["10", "2026", "26", "29"]);
      expect(evidenciasDoTexto('---\nevidencia: "x-1"\n---\n')).toEqual(['"x-1"']);
      expect(contarPreencher("{{PREENCHER: a}} {{PREENCHER}}")).toBe(2);
    });
  });
});
