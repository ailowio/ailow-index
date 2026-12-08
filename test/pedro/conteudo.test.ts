import { describe, expect, it } from "vitest";
import {
  RESUMO_CASE_MAX,
  SECOES_CASE,
  esquemaCase,
  esquemaStack,
  esquemaVariantes,
} from "../../src-pedro/conteudo/esquemas";
import { SLUGS_CASES } from "../../src-pedro/config/site";
import { h2sDoMarkdown } from "../../src-pedro/lib/corpo";
import { arquivosMd, esquemaDe, idiomaDe, lerArquivo, lerJson } from "./conteudo-fs";

/** W4/W6: o frontmatter de todo arquivo de `content/pedro/` cumpre o formato fechado (o mesmo esquema do build). */
const arquivos = arquivosMd();
const cases = arquivos.filter((r) => r.startsWith("cases/"));

describe("content/pedro: frontmatter de todos os arquivos", () => {
  it("há conteúdo a validar (home, cases, para, cv, trajetória e mídia)", () => {
    expect(arquivos.length).toBe(26);
    for (const prefixo of ["home.", "cases/", "para/", "cv.", "trajetoria.", "midia."]) {
      expect(arquivos.some((r) => r.startsWith(prefixo)), prefixo).toBe(true);
    }
  });

  for (const rel of arquivos) {
    it(`${rel}: frontmatter válido e corpo não vazio`, () => {
      const { dados, corpo } = lerArquivo(rel);
      const r = esquemaDe(rel).safeParse(dados);
      expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)).toEqual([]);
      expect(corpo.trim().length).toBeGreaterThan(0);
    });
  }

  it("nenhum arquivo, PT ou EN, carrega revisao_pedro (sem selo de revisão pendente; D-R12)", () => {
    for (const rel of arquivos) {
      const { dados } = lerArquivo(rel);
      expect(dados.revisao_pedro, rel).toBeUndefined();
    }
  });
});

describe("cases: H2 na ordem fechada e resumo curto", () => {
  it("os 5 cases existem nas duas línguas (slugs da SPEC)", () => {
    for (const slug of SLUGS_CASES) {
      expect(cases, slug).toContain(`cases/${slug}.pt.md`);
      expect(cases, slug).toContain(`cases/${slug}.en.md`);
    }
    expect(cases).toHaveLength(SLUGS_CASES.length * 2);
  });

  for (const rel of cases) {
    it(`${rel}: Contexto → Problema → Restrições → Decisões → Arquitetura → O que quebrou → Resultado → Stack`, () => {
      const { corpo } = lerArquivo(rel);
      expect(h2sDoMarkdown(corpo)).toEqual([...SECOES_CASE[idiomaDe(rel)]]);
    });

    it(`${rel}: resumo com no máximo ${RESUMO_CASE_MAX} caracteres`, () => {
      const resumo = lerArquivo(rel).dados.resumo as string;
      expect(resumo.length).toBeLessThanOrEqual(RESUMO_CASE_MAX);
    });
  }

  it("canário: H2 fora da ordem e resumo de 221 caracteres reprovam", () => {
    const { corpo, dados } = lerArquivo(cases[0] as string);
    const trocado = corpo.replace("## Problema", "## XProblema");
    expect(h2sDoMarkdown(trocado)).not.toEqual([...SECOES_CASE.pt]);
    expect(h2sDoMarkdown("## A\n```\n## B\n```\n## C")).toEqual(["A", "C"]);
    expect(esquemaCase.safeParse({ ...dados, resumo: "x".repeat(RESUMO_CASE_MAX + 1) }).success).toBe(false);
    expect(esquemaCase.safeParse({ ...dados, resumo: "x".repeat(RESUMO_CASE_MAX) }).success).toBe(true);
  });
});

describe("para: famílias, stack e variantes do CV", () => {
  it("as 4 famílias existem em PT e em EN (D-P09; paridade total na Rodada 2, T08)", () => {
    const para = arquivos.filter((r) => r.startsWith("para/"));
    for (const f of ["fde", "iiot", "produto", "automacao"]) expect(para).toContain(`para/${f}.pt.md`);
    for (const f of ["fde", "iiot", "automacao", "produto"]) expect(para).toContain(`para/${f}.en.md`);
    for (const rel of para) expect(lerArquivo(rel).dados.familia).toBe(rel.split("/")[1]?.split(".")[0]);
  });

  it("stack.pt.json: de 10 a 20 itens com nível e evidência", () => {
    const stack = esquemaStack.parse(lerJson("stack.pt.json"));
    expect(stack.length).toBeGreaterThanOrEqual(10);
    expect(stack.length).toBeLessThanOrEqual(20);
  });

  it("cv/variantes.json: 4 variantes, ordem de seções válida, mesmos fatos (só ordem e ênfase)", () => {
    const variantes = esquemaVariantes.parse(lerJson("cv/variantes.json"));
    expect(Object.keys(variantes).sort()).toEqual(["A", "B", "C", "D"]);
    expect(Object.values(variantes).map((v) => v.familia).sort()).toEqual(["automacao", "fde", "iiot", "produto"]);
  });

  it("canário: ordem com seção repetida e stack com 9 itens reprovam", () => {
    const v = lerJson<Record<string, unknown>>("cv/variantes.json");
    const quebrada = { ...v, A: { ...(v.A as object), ordem_secoes: ["resumo", "resumo", "experiencia", "formacao"] } };
    expect(esquemaVariantes.safeParse(quebrada).success).toBe(false);
    expect(esquemaStack.safeParse(esquemaStack.parse(lerJson("stack.pt.json")).slice(0, 9)).success).toBe(false);
  });
});
