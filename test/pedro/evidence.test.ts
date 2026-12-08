import { describe, expect, it } from "vitest";
import { esquemaEvidencia, esquemaEvidencias, esquemaStack, type Evidencia } from "../../src-pedro/conteudo/esquemas";
import { idsInexistentes, numerosDoFeed, provaDe } from "../../src-pedro/lib/evidencias";
import { arquivosMd, entradasDoFeed, idsCitados, lerArquivo, lerJson } from "./conteudo-fs";

/**
 * W2/W3 + W6: `content/pedro/evidence.json` é a única fonte de fatos e números do conteúdo. Aqui: o schema dos
 * campos e enums da SPEC (Fase 2), toda prova de feed apontando para entrada `confirmado` e todo id citado no
 * conteúdo existindo no inventário. Cada verificação tem um canário (L-0006): ela reprova um dado plantado.
 */
const evidencias = esquemaEvidencias.parse(lerJson("evidence.json"));
const confirmadas = new Set(entradasDoFeed().filter((e) => e.verificacao === "confirmado").map((e) => e.numero));

describe("evidence.json: schema (SPEC Fase 2)", () => {
  it("todas as evidências cumprem o schema e os ids são únicos", () => {
    expect(evidencias.length).toBeGreaterThan(0);
    expect(new Set(evidencias.map((e) => e.id)).size).toBe(evidencias.length);
  });

  it("canário: enum fora da lista, prova vazia e métrica vazia reprovam", () => {
    const base = evidencias[0] as Evidencia;
    expect(esquemaEvidencia.safeParse({ ...base, area: "Outra" }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, status: "ok" }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, prova: "" }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, metrica: "" }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, familias: ["E"] }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, forca_evidencia: 6 }).success).toBe(false);
    expect(esquemaEvidencia.safeParse({ ...base, inventado: 1 }).success).toBe(false);
  });
});

describe("evidence.json: toda prova de feed aponta para entrada confirmada", () => {
  it("cada feed:#NNN existe em src/content/prs com verificacao: confirmado", () => {
    const faltando = numerosDoFeed(evidencias).filter((n) => !confirmadas.has(n));
    expect(faltando).toEqual([]);
    expect(numerosDoFeed(evidencias).length).toBeGreaterThan(0);
  });

  it("canário: prova de feed inexistente ou não confirmada é detectada", () => {
    const falsa = [{ prova: "feed:#999" }, { prova: "feed:#1" }];
    expect(numerosDoFeed(falsa).filter((n) => !confirmadas.has(n))).toContain(999);
    const pendentes = entradasDoFeed().filter((e) => e.verificacao !== "confirmado");
    expect(pendentes.length).toBeGreaterThan(0);
    const dePendente = [{ prova: `feed:#${(pendentes[0] as { numero: number }).numero}` }];
    expect(numerosDoFeed(dePendente).filter((n) => !confirmadas.has(n))).toHaveLength(1);
  });

  it("toda prova de feed é visível no /diario do subdomínio (vira link)", () => {
    const visiveis = new Set(entradasDoFeed().filter((e) => e.verificacao === "confirmado" && e.visibilidade.includes("pedro")).map((e) => e.numero));
    const semLink = evidencias.filter((e) => /^feed:/.test(e.prova) && !provaDe(e.prova, visiveis).href).map((e) => e.id);
    expect(semLink).toEqual([]);
  });
});

describe("conteúdo: toda evidência citada existe no evidence.json", () => {
  const existentes = new Set(evidencias.map((e) => e.id));
  const arquivos = arquivosMd().filter((r) => r !== "evidence.json");

  it("home, cases, para, midia, stack e (se houver) cv só citam ids existentes", () => {
    const citados: string[] = [];
    for (const rel of arquivos) citados.push(...idsCitados(lerArquivo(rel).dados));
    citados.push(...esquemaStack.parse(lerJson("stack.pt.json")).map((s) => s.evidencia));
    expect(citados.length).toBeGreaterThan(50);
    expect(idsInexistentes(citados, existentes)).toEqual([]);
  });

  it("canário: um id citado e inexistente é apontado", () => {
    expect(idsInexistentes(["sgi-v1-0-0", "id-que-nao-existe"], existentes)).toEqual(["id-que-nao-existe"]);
  });
});
