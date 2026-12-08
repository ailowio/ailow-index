import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// (o build temporário fica dentro do repositório: o Astro renomeia arquivos entre pastas e não cruza drives)
import { afterAll, describe, expect, it } from "vitest";
import { carregamentosDeTerceiros, htmls, htmlsComIndexacaoAberta, htmlsComPreencherCru, sitemaps } from "./varredura";

/**
 * Prova no build de verdade do segundo site (W1-b/c/d/f): um `astro build` isolado com a config do subdomínio,
 * em pasta temporária (nada de dist-pedro/ no meio do `npm test`).
 */
const raiz = resolve(import.meta.dirname, "../..");
const temp = join(raiz, "test", ".tmp-build-pedro");
rmSync(temp, { recursive: true, force: true });
const outDir = join(temp, "dist-pedro");

const r = spawnSync(process.execPath, [join(raiz, "scripts", "build-pedro-teste.mjs")], {
  cwd: raiz,
  encoding: "utf8",
  timeout: 180_000,
  env: {
    ...process.env,
    ASTRO_TELEMETRY_DISABLED: "1",
    PEDRO_OUT_DIR: outDir,
    PEDRO_CACHE_DIR: join(temp, "cache"),
  },
});

afterAll(() => rmSync(temp, { recursive: true, force: true }));

const rota = (p: string) => join(outDir, p, "index.html");
const ler = (p: string) => readFileSync(rota(p), "utf8");

const SLUGS = [
  "sgi-financeiro-nfe-conciliacao",
  "pulse-iot-industrial",
  "ailow-cloud-saas",
  "agentes-ia-operacao",
  "gestao-aquisicao-relayout",
];
const FAMILIAS = ["fde", "iiot", "produto", "automacao"];
const ROTAS_PT = [
  "",
  "cases",
  ...SLUGS.map((s) => `cases/${s}`),
  ...FAMILIAS.map((f) => `para/${f}`),
  "cv",
  // W6: uma variante do CV por família (/cv/[familia]), só em PT.
  ...FAMILIAS.map((f) => `cv/${f}`),
  "stack",
  "stack/todas",
  "trajetoria",
  "diario",
  "midia",
];
// T08 (Rodada 2, R3a): a EN tem as 4 famílias de vaga, as 4 variantes do CV e a Stack. Trajetória, Mídia e Diário EN
// entram com a R3b (a paridade completa é conferida em rodada2-paginas-a.test.ts).
const ROTAS_EN = [
  "en",
  "en/cases",
  ...SLUGS.map((s) => `en/cases/${s}`),
  ...FAMILIAS.map((f) => `en/para/${f}`),
  "en/cv",
  ...FAMILIAS.map((f) => `en/cv/${f}`),
  "en/stack",
  "en/stack/todas",
];

describe("build do subdomínio pedro", () => {
  it("termina com sucesso", () => {
    expect(`${r.stdout}\n${r.stderr}`).not.toMatch(/\[ERROR\]|Error:/);
    expect(r.status).toBe(0);
  });

  it("gera todas as rotas do esqueleto (PT e EN)", () => {
    for (const p of [...ROTAS_PT, ...ROTAS_EN]) expect(existsSync(rota(p)), p).toBe(true);
  });

  it("não gera rota fora do esqueleto (a lista de rotas é exata)", () => {
    expect(htmls(outDir)).toHaveLength(ROTAS_PT.length + ROTAS_EN.length);
  });

  it("100% das páginas com noindex, nofollow; 0 sitemap; robots.txt com Disallow: /", () => {
    expect(htmlsComIndexacaoAberta(outDir)).toEqual([]);
    expect(sitemaps(outDir)).toEqual([]);
    const robots = readFileSync(join(outDir, "robots.txt"), "utf8");
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Disallow: \/$/m);
    expect(robots).not.toMatch(/sitemap/i);
  });

  it("0 {{PREENCHER cru no dist-pedro", () => {
    expect(htmlsComPreencherCru(outDir)).toEqual([]);
  });

  // 2026-12-08: o Pedro respondeu as pendências; o site sai sem nenhum selo "pendente" (o componente segue
  // coberto pelos testes do marcador em test/pedro/preencher*.test.ts).
  it("nenhuma página publicada mostra o selo pendente", () => {
    for (const f of htmls(outDir)) expect(readFileSync(f, "utf8"), f).not.toContain('class="pendente"');
  });

  it("CANÁRIO: a varredura de PREENCHER reprova um dist com marcador cru", () => {
    const d = mkdtempSync(join(tmpdir(), "pedro-preencher-"));
    try {
      mkdirSync(join(d, "x"));
      writeFileSync(join(d, "x", "index.html"), "<p>{{PREENCHER: algo}}</p>");
      expect(htmlsComPreencherCru(d)).toHaveLength(1);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });

  it("zero requisição a terceiros ao carregar (ADR 005)", () => {
    expect(carregamentosDeTerceiros(outDir)).toEqual([]);
  });

  it("contato (LinkedIn, CV, e-mail confirmado em 2026-12-08) em toda página", () => {
    for (const f of htmls(outDir)) {
      const html = readFileSync(f, "utf8");
      expect(html, f).toContain("https://www.linkedin.com/in/pedro-fernand/");
      expect(html, f).toMatch(/href="\/(?:en\/)?cv\/?"/);
      // E-mail confirmado pelo Pedro em 2026-12-08: link mailto em toda página, sem selo pendente.
      expect(html, f).toContain('href="mailto:pedrovictorfer@gmail.com"');
    }
  });

  it("home: JSON-LD Person, Open Graph próprio e canonical no subdomínio", () => {
    const html = ler("");
    expect(html).toContain('"@type":"Person"');
    expect(html).toContain('property="og:image" content="https://pedro.ailow.com.br/og/pedro.png"');
    expect(html).toContain('rel="canonical" href="https://pedro.ailow.com.br/"');
    expect(existsSync(join(outDir, "og", "pedro.png"))).toBe(true);
  });

  it("assinatura 'Pedro Fernandes' e rodapé 'Fundador da Ailow' com link para o apex", () => {
    const html = ler("");
    expect(html).toContain("Pedro Fernandes");
    expect(html).toMatch(/Fundador da Ailow →\s*<a href="https:\/\/ailow\.com\.br">ailow\.com\.br<\/a>/);
  });

  it("PT em pt-BR; EN em en, com hreflang cruzado e sem o selo de revisão (aprovada pelo Pedro em 2026-12-08)", () => {
    expect(ler("")).toContain('<html lang="pt-BR"');
    expect(ler("")).toContain('hreflang="en" href="https://pedro.ailow.com.br/en/"');
    for (const p of ROTAS_EN) {
      const html = ler(p);
      expect(html, p).toContain('<html lang="en"');
      expect(html, p).toContain('hreflang="pt-BR"');
      expect(html, p).not.toContain("Pedro’s review pending");
    }
  });

  it("/diario só lista entradas confirmadas visíveis ao pedro e nenhuma pendente/fora", () => {
    const html = ler("diario");
    expect(html).toMatch(/class="pr-numero"/);
    expect(html).not.toMatch(/verificacao|MARCADOR-/);
  });
});
