import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { GRUPOS_STACK } from "../../src-pedro/conteudo/esquemas";
import { lerJson } from "./conteudo-fs";
import { htmls } from "./varredura";

/**
 * Rodada 2, sessão R3a (P01..P06, T08, T10, A09): prova no build de verdade (outDir próprio) do CV, da Stack e da
 * paridade de rotas PT/EN. O build é isolado como o de build-pedro.test.ts, em outra pasta temporária.
 */
const raiz = resolve(import.meta.dirname, "../..");
const temp = join(raiz, "test", ".tmp-build-pedro-a");
rmSync(temp, { recursive: true, force: true });
const outDir = join(temp, "dist-pedro");
const r = spawnSync(process.execPath, [join(raiz, "scripts", "build-pedro-teste.mjs")], {
  cwd: raiz,
  encoding: "utf8",
  timeout: 180_000,
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1", PEDRO_OUT_DIR: outDir, PEDRO_CACHE_DIR: join(temp, "cache") },
});
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const html = (rota: string) => readFileSync(join(outDir, rota, "index.html"), "utf8");
const conta = (texto: string, re: RegExp) => (texto.match(re) ?? []).length;

/** Rotas ("/x/") do dist: toda `index.html`, sem o idioma. */
const rotas = () => htmls(outDir).map((f) => `/${relative(outDir, f).split("\\").join("/").replace(/index\.html$/, "")}`);

/** Critério 1 do PLANO: paridade total. A R3b criou Trajetória, Mídia e Diário EN; nenhuma rota fica pendente. */
const PENDENTES_R3B: string[] = [];

describe("build da R3a", () => {
  it("termina com sucesso", () => {
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
  });
});

describe("T08: paridade de rotas PT e EN", () => {
  const todas = r.status === 0 ? rotas() : [];
  const pt = todas.filter((x) => !x.startsWith("/en/"));
  const en = todas.filter((x) => x.startsWith("/en/")).map((x) => x.replace(/^\/en/, ""));
  // A home EN é "/en/" e vira "/" ao tirar o prefixo.
  it("toda rota PT tem a EN", () => {
    expect(pt.filter((x) => !en.includes(x)).sort()).toEqual(PENDENTES_R3B);
  });
  it("toda rota EN tem a PT", () => {
    expect(en.filter((x) => !pt.includes(x))).toEqual([]);
  });
  it("nenhuma rota fica pendente de EN", () => {
    expect(PENDENTES_R3B).toEqual([]);
  });
  it("CANÁRIO: a comparação reprova quando falta uma rota EN", () => {
    const semStack = en.filter((x) => x !== "/stack/");
    expect(pt.filter((x) => !semStack.includes(x)).length).toBeGreaterThan(PENDENTES_R3B.length);
  });
});

describe.each([
  // Rodada 3 (S2a, Q10): ordem do contratante (experiência antes de competências) e a seção final com as capacitações
  // (D-R3-S2a-05 em docs/pedro/DECISOES.md).
  { idioma: "pt", rota: "cv", h2: ["Resumo", "Experiência", "Competências", "Formação, capacitações e idiomas"] },
  { idioma: "en", rota: "en/cv", h2: ["Summary", "Experience", "Skills", "Education, training and languages"] },
])("CV base $idioma", ({ rota, h2 }) => {
  const h = r.status === 0 ? html(rota) : "";
  it("cabeçalho com foto de dimensões declaradas, PDF, LinkedIn e e-mail", () => {
    // Rodada 3 (S2a, Q12): foto nova do CV, mesmas dimensões declaradas (D-R3-S2a-05).
    expect(h).toMatch(/<img class="cv-foto"[^>]*src="\/pedro-foto\/pedro-cv-480\.webp"[^>]*width="480"[^>]*height="480"/);
    expect(h).toContain("data-cv-pdf");
    expect(h).toContain("https://www.linkedin.com/in/pedro-fernand/");
    expect(h).toContain('href="mailto:');
  });
  it("as 4 seções H2 do CV, na ordem", () => {
    const tit = [...h.matchAll(/<article class="cv"[\s\S]*<\/article>/g)][0]?.[0] ?? "";
    expect([...tit.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1])).toEqual(h2);
  });
  it("10 certificados e o link de prova do LinkedIn", () => {
    expect(conta(h, /class="cv-certificado"/g)).toBe(10);
    expect(h).toContain("https://www.linkedin.com/in/pedro-fernand/details/certifications/");
  });
  it("pelo menos 25 competências em pelo menos 5 grupos", () => {
    expect(conta(h, /class="cv-grupo"/g)).toBeGreaterThanOrEqual(5);
    const chips = [...h.matchAll(/<ul class="cv-chips[^"]*">([\s\S]*?)<\/ul>/g)].map((m) => conta(m[1] ?? "", /<li/g));
    expect(chips.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(25);
  });
  it("toda experiência mostra Problema, O que fiz e Resultado, e o número em destaque quando há", () => {
    const itens = conta(h, /class="cv-item"/g);
    expect(itens).toBe(11);
    expect(conta(h, /class="cv-passo cv-passo-problema"/g)).toBe(itens);
    expect(conta(h, /class="cv-passo cv-passo-fiz"/g)).toBe(itens);
    expect(conta(h, /class="cv-passo cv-passo-resultado"/g)).toBe(itens);
    expect(conta(h, /class="cv-numero"/g)).toBeGreaterThanOrEqual(8);
    expect(conta(h, /class="cv-case"/g)).toBe(itens);
  });
});

describe.each(["pt", "en"] as const)("variantes do CV (%s)", (idioma) => {
  const base = r.status === 0 ? html(idioma === "en" ? "en/cv" : "cv") : "";
  for (const f of ["fde", "iiot", "produto", "automacao"]) {
    it(`${f}: recorte do foco, menos experiência e menos certificados que o base, 3 destaques`, () => {
      const h = html(`${idioma === "en" ? "en/" : ""}cv/${f}`);
      expect(conta(h, /class="cv-item"/g)).toBeLessThan(conta(base, /class="cv-item"/g));
      expect(conta(h, /class="cv-certificado"/g)).toBeLessThan(10);
      expect(conta(h, /class="cv-certificado"/g)).toBeGreaterThanOrEqual(4);
      expect(conta(h, /class="cv-destaques"[\s\S]*?<\/p>/g)).toBe(1);
      expect(conta(h.match(/class="cv-destaques"[\s\S]*?<\/p>/)?.[0] ?? "", /<a /g)).toBe(3);
      expect(h).toContain('class="cv-aviso"');
      expect(h).toContain(`hreflang="${idioma === "en" ? "pt-BR" : "en"}"`);
    });
  }
});

describe.each([
  { idioma: "pt", rota: "stack" },
  { idioma: "en", rota: "en/stack" },
])("Stack $idioma", ({ rota }) => {
  const h = r.status === 0 ? html(rota) : "";
  // R3-S8 (D-R3-S8-02): a contagem fixa (6) virou "um grupo por entrada de GRUPOS_STACK" (agora 7, com Vídeo e mídia).
  it("um grupo por GRUPOS_STACK, com índice de âncoras", () => {
    const n = GRUPOS_STACK[idiomaDe(rota)].length;
    expect(n).toBeGreaterThanOrEqual(7);
    expect(conta(h, /class="stack-grupo"/g)).toBe(n);
    expect(conta(h.match(/<nav class="stack-indice"[\s\S]*?<\/nav>/)?.[0] ?? "", /href="#grupo-\d"/g)).toBe(n);
  });
  it("cada cartão tem nível, como uso, problema e prova com link", () => {
    const cartoes = [...h.matchAll(/<li class="stack-cartao">([\s\S]*?)<\/li>/g)].map((m) => m[1] ?? "");
    const itens = lerJson<unknown[]>(`stack.${idiomaDe(rota)}.json`);
    expect(cartoes).toHaveLength(itens.length);
    for (const c of cartoes) {
      expect(c).toMatch(/class="nivel nivel-(producao|com-apoio|estudou)"/);
      expect(conta(c, /class="stack-rotulo"/g)).toBe(2);
      expect(c).toMatch(/class="stack-prova"[\s\S]*<a href=/);
    }
  });
  it("a lista completa continua (decisão D-R35) e liga de volta", () => {
    const todas = html(`${rota}/todas`);
    expect(todas).toContain(`href="${rota === "stack" ? "" : "/en"}/stack/"`);
  });
});

const idiomaDe = (rota: string) => (rota.startsWith("en/") ? "en" : "pt");

describe("D-R12: nenhum selo de revisão pendente", () => {
  it("nenhuma página traz o texto do selo", () => {
    for (const f of htmls(outDir)) expect(readFileSync(f, "utf8"), f).not.toMatch(/Revisão do Pedro pendente|review pending/);
  });
});
