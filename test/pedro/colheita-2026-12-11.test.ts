import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { manifestoLongo } from "../../src-pedro/conteudo/midia-longa";
import { entradasDoFeed, lerArquivo, lerJson, lerTexto, RAIZ } from "./conteudo-fs";

/**
 * Colheita de 2026-12-11 (skill atualizar-portfolio), itens 1 a 5 autorizados pelo Pedro no chat:
 * o Sebrae Comunica 2026 (10/12/2026, Copel homenageada) entra no feed (#129), nas evidências, na trajetória, no CV
 * (PT e EN) e na /midia, com o vídeo aprovado (v6) como peça longa na categoria nova "reconhecimentos".
 * Fatos: estágio no Sebrae de 2017 a 2019 (resposta do Pedro); prova pública = o post do Instagram.
 */

const ID = "midia-sebrae-comunica-2026";
const POST = "https://www.instagram.com/p/DgyK4TIAm_N/";
const md = readFileSync(join(RAIZ, "src", "content", "prs", "129-copel-homenageada-no-sebrae-comunica-2026.md"), "utf8");
const campo = (nome: string) => new RegExp(`^${nome}:\\s*(.*)$`, "m").exec(md)?.[1]?.trim() ?? "";

describe("#129: Copel homenageada no Sebrae Comunica 2026", () => {
  it("é a próxima entrada livre depois da #128, confirmada, só no site do Pedro e com o post como prova pública", () => {
    expect(campo("numero")).toBe("129");
    expect(campo("data")).toBe('"2026-12"');
    expect(campo("verificacao")).toBe("confirmado");
    expect(campo("visibilidade")).toBe("[pedro]");
    expect(campo("canonical")).toBe("pedro");
    expect(campo("prova")).toContain(POST);
    expect(Math.max(...entradasDoFeed().map((e) => e.numero))).toBe(129);
  });

  it("conta o fato com a data, o eixo e o estágio de 2017 a 2019", () => {
    expect(md).toMatch(/10 de dezembro de 2026/);
    expect(md).toMatch(/Reconhecimentos do Território/);
    expect(md).toMatch(/2017 a 2019/);
  });
});

describe("evidência e páginas que a citam", () => {
  const evidencias = lerJson<Array<{ id: string; prova: string; data: string; area: string }>>("evidence.json");

  it("a evidência existe, é de mídia e aponta para a #129", () => {
    const e = evidencias.find((x) => x.id === ID);
    expect(e).toMatchObject({ prova: "feed:#129", data: "2026-12", area: "Midia" });
  });

  for (const idioma of ["pt", "en"] as const) {
    it(`${idioma}: a trajetória termina no marco de 10/12/2026 com a evidência`, () => {
      const marcos = lerArquivo(`trajetoria.${idioma}.md`).dados.marcos as Array<Record<string, string>>;
      expect(marcos.at(-1)).toMatchObject({ data: "2026-12-10", evidencia: ID, prova: "feed:#129" });
    });

    it(`${idioma}: o CV abre "Mídia e palestras" com o Sebrae Comunica 2026`, () => {
      const cv = lerTexto(`cv.${idioma}.md`);
      const secao = cv.split(/^### (?:Mídia e palestras|Media and talks)$/m)[1] ?? "";
      expect(secao.trim().split("\n")[0]).toMatch(/^- .*Sebrae Comunica 2026/);
    });

    it(`${idioma}: a /midia cita a evidência e põe o vídeo na categoria reconhecimentos`, () => {
      const dados = lerArquivo(`midia.${idioma}.md`).dados as {
        evidencias: string[];
        longas: Array<{ peca: string; categoria: string; selo_ia: boolean }>;
      };
      expect(dados.evidencias).toContain(ID);
      expect(dados.longas.find((l) => l.peca === "sebrae-comunica-2026")).toMatchObject({
        categoria: "reconhecimentos",
        selo_ia: false,
      });
    });
  }

  it("a peça longa é 9:16, do dia do evento, com legenda PT e EN e ligada à #129", () => {
    const p = manifestoLongo.pecas.find((x) => x.slug === "sebrae-comunica-2026");
    expect(p).toMatchObject({ formato: "9:16", data: "2026-12-10", fatos: ["#129"] });
    expect(p?.legendas.map((l) => l.idioma)).toEqual(["pt", "en"]);
  });
});

describe("estado da colheita", () => {
  it("a última análise avança para o fim da janela desta rodada", () => {
    const estado = JSON.parse(readFileSync(join(RAIZ, "docs", "pedro", "colheita", "estado.json"), "utf8"));
    expect(estado.ultima_analise).toBe("2026-12-11T18:29:17Z");
  });
});
