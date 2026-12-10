import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { carregarFluxos } from "../../src/fluxos/carregar";
import {
  CAPITULOS_NARRATIVO,
  ETAPAS_FLUXO_MIN,
  ICONES_LINHA,
  LINHA_DO_TEMPO_MIN,
  RESUMO_CASE_MAX,
  SECOES_CASE,
  esquemaCase,
  esquemaStack,
  esquemaVariantes,
} from "../../src-pedro/conteudo/esquemas";
import { SLUGS_CASES } from "../../src-pedro/config/site";
import { inicioDoPeriodo, problemasDoCaseFluxo } from "../../src-pedro/lib/case-fluxo";
import { h2sDoMarkdown, problemasDaLinhaDoTempo, problemasDeSecoesCase } from "../../src-pedro/lib/corpo";
import { arquivosMd, esquemaDe, idiomaDe, lerArquivo, lerJson } from "./conteudo-fs";

const raiz = resolve(import.meta.dirname, "../..");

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
    // 2026-12-09, pedido do Pedro: um case pode trocar o template fixo por capítulos próprios (`formato: narrativo`).
    // Sem o campo, a ordem fechada da W4 continua obrigatória.
    it(`${rel}: template fixo (Contexto → … → Stack) ou, se narrativo, de ${CAPITULOS_NARRATIVO.min} a ${CAPITULOS_NARRATIVO.max} capítulos únicos`, () => {
      const { corpo, dados } = lerArquivo(rel);
      expect(problemasDeSecoesCase(h2sDoMarkdown(corpo), idiomaDe(rel), dados.formato as string | undefined)).toEqual([]);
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

  it("gestao-aquisicao-relayout é narrativo nas duas línguas, com o mesmo número de capítulos", () => {
    const pt = lerArquivo("cases/gestao-aquisicao-relayout.pt.md");
    const en = lerArquivo("cases/gestao-aquisicao-relayout.en.md");
    expect(pt.dados.formato).toBe("narrativo");
    expect(en.dados.formato).toBe("narrativo");
    expect(h2sDoMarkdown(en.corpo)).toHaveLength(h2sDoMarkdown(pt.corpo).length);
  });

  it("case narrativo: linha do tempo com ícones conhecidos e cada marco apontando para um capítulo que existe", () => {
    for (const rel of cases.filter((r) => lerArquivo(r).dados.formato === "narrativo")) {
      const { dados, corpo } = lerArquivo(rel);
      const r = esquemaCase.safeParse(dados);
      expect(r.success, rel).toBe(true);
      const itens = r.success ? (r.data.linha_do_tempo ?? []) : [];
      expect(problemasDaLinhaDoTempo(itens, h2sDoMarkdown(corpo).length), rel).toEqual([]);
    }
  });

  it("canário: linha do tempo curta, capítulo inexistente e ícone desconhecido reprovam", () => {
    const item = { quando: "nov/2024", titulo: "t", texto: "x", icone: ICONES_LINHA[0], capitulo: 1 };
    const seis = Array.from({ length: LINHA_DO_TEMPO_MIN }, () => item);
    expect(problemasDaLinhaDoTempo(seis, 5)).toEqual([]);
    expect(problemasDaLinhaDoTempo(seis.slice(1), 5).join()).toMatch(/marcos/);
    expect(problemasDaLinhaDoTempo([...seis.slice(1), { ...item, capitulo: 6 }], 5).join()).toMatch(/capítulo 6/);
    const { dados } = lerArquivo("cases/gestao-aquisicao-relayout.pt.md");
    expect(esquemaCase.safeParse({ ...dados, linha_do_tempo: [{ ...item, icone: "foguete" }] }).success).toBe(false);
  });

  // 2026-12-09, áudio do Pedro ("Relato Case 02 n8n"): o case 02 (agentes-ia-operacao) passa a ter formato próprio,
  // `fluxo`. Antes este teste travava "os outros 4" no template fixo; agora são os outros 3.
  it("os outros 3 cases seguem no template fixo (formato novo não vaza sem decisão)", () => {
    const outros = cases.filter((r) => !r.includes("gestao-aquisicao-relayout") && !r.includes("agentes-ia-operacao"));
    expect(outros).toHaveLength(6);
    for (const rel of outros) expect(lerArquivo(rel).dados.formato, rel).toBeUndefined();
  });

  it("agentes-ia-operacao é formato fluxo nas duas línguas, com as mesmas etapas, fluxos, documento e capítulos", () => {
    const pt = lerArquivo("cases/agentes-ia-operacao.pt.md");
    const en = lerArquivo("cases/agentes-ia-operacao.en.md");
    expect(pt.dados.formato).toBe("fluxo");
    expect(en.dados.formato).toBe("fluxo");
    expect(h2sDoMarkdown(en.corpo)).toHaveLength(h2sDoMarkdown(pt.corpo).length);
    const so = (d: Record<string, unknown>) => ({
      etapas: (d.etapas as Array<Record<string, unknown>>).map((e) => [e.categoria, e.capitulo, e.estado]),
      fluxos: d.fluxos,
      documento: (d.documento as Record<string, unknown>).src,
    });
    expect(so(en.dados)).toEqual(so(pt.dados));
  });

  it("case fluxo: etapas apontam para capítulos que existem, fluxos existem em src/data/fluxos e o documento existe", () => {
    const fluxos = new Set(carregarFluxos(raiz).map((f) => f.slug));
    const existe = (src: string) => existsSync(join(raiz, "public-pedro", src));
    const emFluxo = cases.filter((r) => lerArquivo(r).dados.formato === "fluxo");
    expect(emFluxo.length).toBeGreaterThanOrEqual(2);
    for (const rel of emFluxo) {
      const { dados, corpo } = lerArquivo(rel);
      const r = esquemaCase.safeParse(dados);
      expect(r.success, rel).toBe(true);
      if (r.success) expect(problemasDoCaseFluxo(r.data, h2sDoMarkdown(corpo).length, fluxos, existe), rel).toEqual([]);
    }
  });

  it("canário: poucas etapas, capítulo inexistente, fluxo inexistente ou repetido, documento ausente e categoria desconhecida reprovam", () => {
    const etapa = { capitulo: 1 };
    const seis = Array.from({ length: ETAPAS_FLUXO_MIN }, () => etapa);
    const ok = { etapas: seis, fluxos: ["a"], documento: { src: "/documentos/x.webp" } };
    const tem = new Set(["a"]);
    const sim = () => true;
    expect(problemasDoCaseFluxo(ok, 5, tem, sim)).toEqual([]);
    expect(problemasDoCaseFluxo({ ...ok, etapas: seis.slice(1) }, 5, tem, sim).join()).toMatch(/etapas/);
    expect(problemasDoCaseFluxo({ ...ok, etapas: [...seis, { capitulo: 6 }] }, 5, tem, sim).join()).toMatch(/capítulo 6/);
    expect(problemasDoCaseFluxo({ ...ok, fluxos: ["b"] }, 5, tem, sim).join()).toMatch(/inexistente.*b/);
    expect(problemasDoCaseFluxo({ ...ok, fluxos: ["a", "a"] }, 5, tem, sim).join()).toMatch(/repetido/);
    expect(problemasDoCaseFluxo({ ...ok, fluxos: [] }, 5, tem, sim).join()).toMatch(/ao menos 1 fluxo/);
    expect(problemasDoCaseFluxo(ok, 5, tem, () => false).join()).toMatch(/documento inexistente/);
    const { dados } = lerArquivo("cases/agentes-ia-operacao.pt.md");
    const etapas = dados.etapas as Array<Record<string, unknown>>;
    expect(esquemaCase.safeParse({ ...dados, etapas: [{ ...etapas[0], categoria: "foguete" }] }).success).toBe(false);
    expect(esquemaCase.safeParse({ ...dados, documento: { ...(dados.documento as object), src: "/x.png" } }).success).toBe(false);
  });

  it("os cases estão em ordem cronológica, do mais antigo ao mais novo (início do período em PT)", () => {
    const inicios = SLUGS_CASES.map((s) => inicioDoPeriodo(lerArquivo(`cases/${s}.pt.md`).dados.periodo as string));
    expect(inicios).toEqual([...inicios].sort((a, b) => a - b));
    expect(SLUGS_CASES[0]).toBe("gestao-aquisicao-relayout");
    expect(SLUGS_CASES[1]).toBe("agentes-ia-operacao");
  });

  it("canário: período sem início reconhecível reprova e meses ordenam certo", () => {
    expect(inicioDoPeriodo("2015 a 2026")).toBe(201501);
    expect(inicioDoPeriodo("fev/2025 a dez/2026")).toBe(202502);
    expect(inicioDoPeriodo("dez/2025 a nov/2026")).toBeGreaterThan(inicioDoPeriodo("fev/2025"));
    expect(() => inicioDoPeriodo("desde sempre")).toThrow(/período/);
    expect(() => inicioDoPeriodo("xyz/2025")).toThrow(/mês/);
  });

  it("canário: narrativo com poucos capítulos, capítulo repetido, formato desconhecido e template quebrado reprovam", () => {
    const quatro = ["a", "b", "c", "d"];
    expect(problemasDeSecoesCase(quatro, "pt", "narrativo").join()).toMatch(/capítulos/);
    expect(problemasDeSecoesCase(["a", "b", "c", "d", "a"], "pt", "narrativo").join()).toMatch(/repetido/);
    expect(problemasDeSecoesCase(Array.from({ length: CAPITULOS_NARRATIVO.max + 1 }, (_, i) => `c${i}`), "pt", "narrativo").join()).toMatch(/capítulos/);
    expect(problemasDeSecoesCase(["a", "b", "c", "d", "e"], "pt", "narrativo")).toEqual([]);
    expect(problemasDeSecoesCase([...SECOES_CASE.pt], "pt", undefined)).toEqual([]);
    expect(problemasDeSecoesCase(["a", "b", "c", "d", "e"], "pt", undefined).join()).toMatch(/template/);
    expect(esquemaCase.safeParse({ ...lerArquivo(cases[0] as string).dados, formato: "livre" }).success).toBe(false);
  });
});

describe("para: famílias, stack e variantes do CV", () => {
  it("as 4 famílias existem em PT e em EN (D-P09; paridade total na Rodada 2, T08)", () => {
    const para = arquivos.filter((r) => r.startsWith("para/"));
    for (const f of ["fde", "iiot", "produto", "automacao"]) expect(para).toContain(`para/${f}.pt.md`);
    for (const f of ["fde", "iiot", "automacao", "produto"]) expect(para).toContain(`para/${f}.en.md`);
    for (const rel of para) expect(lerArquivo(rel).dados.familia).toBe(rel.split("/")[1]?.split(".")[0]);
  });

  // R3-S8 (D-R3-S8-01): teto subiu de 20 para 40 (decisão do orquestrador); a prova por item vem de rodada3-stack.test.ts.
  it("stack.pt.json: de 10 a 40 itens com nível e evidência", () => {
    const stack = esquemaStack.parse(lerJson("stack.pt.json"));
    expect(stack.length).toBeGreaterThanOrEqual(10);
    expect(stack.length).toBeLessThanOrEqual(40);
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
