import { describe, expect, it } from "vitest";
import { GRUPOS_STACK, esquemaCertificados, esquemaVariantes } from "../../src-pedro/conteudo/esquemas";
import {
  destacarNumero,
  formatarMesAno,
  lerCvEstrutura,
  lerItemExperiencia,
  recortarParaVariante,
} from "../../src-pedro/lib/cv-estrutura";
import { lerArquivo, lerJson, lerTexto } from "./conteudo-fs";

/** Rodada 2 (P01, P02, P04, T10, D-R13): a estrutura que a UI do CV desenha vem só do Markdown do conteúdo. */
const corpo = (idioma: "pt" | "en") => lerTexto(`cv.${idioma}.md`).replace(/^---[\s\S]*?\n---\r?\n/, "");

describe.each(["pt", "en"] as const)("CV %s: estrutura lida do Markdown", (idioma) => {
  const cv = lerCvEstrutura(corpo(idioma), idioma);

  it("tem pelo menos 25 competências, em grupos", () => {
    expect(cv.competencias.length).toBeGreaterThanOrEqual(5);
    expect(cv.competencias.flatMap((g) => g.itens).length).toBeGreaterThanOrEqual(25);
    for (const g of cv.competencias) expect(g.itens.length, g.titulo).toBeGreaterThan(0);
  });

  it("cada experiência tem problema, o que fiz e resultado, e pelo menos 3 itens por cargo", () => {
    expect(cv.experiencia.length).toBeGreaterThanOrEqual(2);
    for (const c of cv.experiencia) {
      expect(c.itens.length, c.titulo).toBeGreaterThanOrEqual(3);
      for (const it of c.itens) {
        expect(it.problema.length).toBeGreaterThan(10);
        expect(it.fiz.length).toBeGreaterThan(10);
        expect(it.resultado.length).toBeGreaterThan(5);
        expect(it.caso?.slug).toBeTruthy();
      }
    }
  });

  it("formação, mídia e idiomas existem", () => {
    expect(cv.formacao.length).toBeGreaterThanOrEqual(3);
    expect(cv.midia.length).toBeGreaterThanOrEqual(1);
    expect(cv.idiomas.length).toBe(1);
    expect(cv.resumo.length).toBeGreaterThanOrEqual(1);
  });
});

describe("item de experiência", () => {
  const ok = "**Problema:** a. **O que fiz:** b. **Resultado:** p95 de 155 a 222 ms. ([case](/cases/x-y))";
  it("separa os 3 passos e o case", () => {
    expect(lerItemExperiencia(ok, "pt")).toEqual({ problema: "a.", fiz: "b.", resultado: "p95 de 155 a 222 ms.", caso: { href: "/cases/x-y", slug: "x-y" } });
  });
  it("CANÁRIO: faltando o Resultado, ou com rótulo do outro idioma, reprova", () => {
    expect(() => lerItemExperiencia("**Problema:** a. **O que fiz:** b.", "pt")).toThrow();
    expect(() => lerItemExperiencia(ok, "en")).toThrow();
    expect(() => lerItemExperiencia("**Problema:** a. **O que fiz:** **Resultado:** c.", "pt")).toThrow();
  });
});

describe("número em destaque", () => {
  it("prefere versão, ms, % e contagem com unidade; cai na data completa", () => {
    expect(destacarNumero("p95 de 155 a 222 ms.")?.numero).toBe("155 a 222 ms");
    expect(destacarNumero("Ailow Cloud v1.0.0 em produção em 13/11/2026")?.numero).toBe("v1.0.0");
    expect(destacarNumero("ainda em andamento desde 19/11/2026")?.numero).toBe("19/11/2026");
    expect(destacarNumero("dez módulos na v2, 10 módulos")?.numero).toBe("10 módulos");
  });
  it("sem número que sirva, devolve null", () => {
    expect(destacarNumero("quadro nos princípios das NR-10 e NR-12")).toBeNull();
  });
});

describe("mês/ano dos certificados", () => {
  it("PT abreviado com barra e EN abreviado com espaço", () => {
    expect(formatarMesAno("2026-11", "pt")).toBe("nov/2026");
    expect(formatarMesAno("2025-05", "en")).toBe("May 2025");
  });
});

describe("certificados (P02)", () => {
  const cert = esquemaCertificados.parse(lerJson("certificados.json"));
  it("são 10, sem código de credencial, com a prova do LinkedIn", () => {
    expect(cert.itens).toHaveLength(10);
    expect(JSON.stringify(cert)).not.toMatch(/credential|credencial/i);
  });
});

describe("variantes do CV (D-R13)", () => {
  const variantes = esquemaVariantes.parse(lerJson("cv/variantes.json"));
  const cert = esquemaCertificados.parse(lerJson("certificados.json"));
  const base = lerCvEstrutura(corpo("pt"), "pt");

  for (const v of Object.values(variantes)) {
    describe(v.familia, () => {
      const r = recortarParaVariante(base, v);
      it("só guarda experiências dos cases em destaque (mais o 1º item de cada cargo) e menos itens que o base", () => {
        const total = (c: typeof base) => c.experiencia.reduce((n, x) => n + x.itens.length, 0);
        expect(total(r)).toBeLessThan(total(base));
        expect(r.experiencia).toHaveLength(base.experiencia.length);
        for (const c of r.experiencia)
          c.itens.forEach((it, i) => {
            if (i > 0) expect(v.cases_destaque, it.caso?.slug).toContain(it.caso?.slug);
          });
      });
      it("tem as competências do foco, em menos grupos que o base", () => {
        expect(r.competencias.length).toBe(v.grupos_competencias.length);
        expect(r.competencias.length).toBeLessThan(base.competencias.length);
      });
      it("cita só certificados que existem, e menos que os 10", () => {
        const ids = new Set(cert.itens.map((c) => c.id));
        for (const id of v.certificados) expect(ids.has(id), id).toBe(true);
        expect(v.certificados.length).toBeLessThan(10);
      });
    });
  }

  it("CANÁRIO: grupo de competências inexistente reprova", () => {
    expect(() => recortarParaVariante(base, { cases_destaque: [], grupos_competencias: [9] })).toThrow();
  });
});

describe("stack (P03, P06): 6 grupos, cada item com como uso, problema e prova", () => {
  for (const idioma of ["pt", "en"] as const) {
    const itens = lerJson<{ grupo: string; como_uso: string; problema: string; evidencia: string; nivel: string }[]>(`stack.${idioma}.json`);
    it(`${idioma}: usa os 6 grupos e todos os itens têm os campos`, () => {
      expect(new Set(itens.map((i) => i.grupo))).toEqual(new Set(GRUPOS_STACK[idioma]));
      for (const i of itens) {
        expect(i.como_uso.length).toBeGreaterThan(10);
        expect(i.problema.length).toBeGreaterThan(10);
        expect(i.evidencia).toBeTruthy();
      }
    });
  }
  it("lerArquivo segue funcionando para o cv (sanidade do helper)", () => {
    expect(lerArquivo("cv.pt.md").dados).toBeTruthy();
  });
});
