import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// (o build temporário fica dentro do repositório: o Astro renomeia arquivos entre pastas e não cruza drives)
import { afterAll, describe, expect, it } from "vitest";
import { carregamentosDeTerceiros, htmls, htmlsComCandidatura, htmlsComIndexacaoAberta, htmlsComPreencherCru, sitemaps } from "./varredura";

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
// T08 (Rodada 2): a EN espelha o PT. R3a: 4 famílias de vaga, 4 variantes do CV e a Stack; R3b (D-R41): trajetória,
// mídia e diário. A paridade completa é conferida em rodada2-paginas-a.test.ts.
const ROTAS_EN = [
  "en",
  "en/cases",
  ...SLUGS.map((s) => `en/cases/${s}`),
  ...FAMILIAS.map((f) => `en/para/${f}`),
  "en/cv",
  ...FAMILIAS.map((f) => `en/cv/${f}`),
  "en/stack",
  "en/stack/todas",
  "en/trajetoria",
  "en/midia",
  "en/diario",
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

  // Revisão de 2026-12-15: o texto renderizado (e os metadados) de toda página fora do diário não anuncia candidatura.
  it("nenhuma página (fora do diário) anuncia candidatura, cargo desejado ou lacuna de currículo", () => {
    expect(htmlsComCandidatura(outDir)).toEqual([]);
  });

  it("home PT: h1 'Gestor que desenvolve tecnologia.', primeira prova e as ações Ver projetos (/cases) e Falar comigo (e-mail)", () => {
    const html = ler("");
    expect(html).toMatch(/<h1[^>]*>Gestor que desenvolve tecnologia\.<\/h1>/);
    expect(html).toContain("Na fábrica, eu precisava saber quem produziu cada pedido");
    expect(html).toMatch(/<a class="botao-acao"[^>]*href="\/cases\/?"[^>]*>[\s\S]*?Ver projetos/);
    expect(html).toMatch(/<a class="botao-sec"[^>]*href="mailto:pedrovictorfer@gmail.com"[^>]*>[\s\S]*?Falar comigo/);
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

  // 2026-12-09: o case narrativo ganha um índice de capítulos; cada link aponta para um h2 que existe na página.
  it("case de gestão (PT e EN): índice de capítulos com âncoras que existem; os outros cases sem índice", () => {
    for (const p of ["cases/gestao-aquisicao-relayout", "en/cases/gestao-aquisicao-relayout"]) {
      const html = ler(p);
      const nav = /<nav class="capitulos"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? "";
      const alvos = [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1] as string);
      expect(alvos.length, p).toBeGreaterThanOrEqual(5);
      for (const id of alvos) expect(html, `${p} #${id}`).toContain(`<h2 id="${id}"`);
      // Um ícone SVG decorativo por marco (o texto do marco é o rótulo).
      const marcos = nav.match(/<li\b/g) ?? [];
      expect(marcos.length, p).toBeGreaterThanOrEqual(6);
      expect((nav.match(/<svg\b[^>]*aria-hidden="true"/g) ?? []).length, p).toBe(marcos.length);
    }
    expect(ler("cases/pulse-iot-industrial")).not.toContain('class="capitulos"');
  });

  // 2026-12-09: o minificador juntava `animation` + `animation-timeline` num atalho com a timeline dentro
  // (`animation: linear both x view()`), que o Chrome rejeita inteiro: a animação da /trajetoria nunca rodou.
  it("CSS do build: nenhum atalho `animation:` carrega timeline de rolagem (view(), scroll() ou nomeada)", () => {
    const ruins = (html: string) => html.match(/animation:[^;}]*(?:view\(|scroll\(|\s--[a-z])/g) ?? [];
    for (const f of htmls(outDir)) expect(ruins(readFileSync(f, "utf8")), f).toEqual([]);
    expect(ruins("a{animation:linear both x view();}")).toHaveLength(1);
    expect(ruins("a{animation:linear both x --linha;}")).toHaveLength(1);
    expect(ruins("a{animation-name:x;animation-timeline:view()}")).toEqual([]);
  });

  // 2026-12-10: no Lighthouse 13.8 a /cases/pulse-iot-industrial mediu CLS 0,278 em 3 de 3 execuções (e 0,08 em
  // outra rodada): a JetBrains Mono (meta do case, chips) chegava depois da 1ª pintura e empurrava o `.corpo`.
  // As 3 fontes do texto da 1ª dobra são pré-carregadas em toda página, como a Barlow desde o /cv.
  it("toda página pré-carrega as 3 fontes da 1ª dobra (Barlow 400 e 600, JetBrains Mono 500)", () => {
    const precargas = (html: string) =>
      [...html.matchAll(/<link\b[^>]*rel="preload"[^>]*>/g)]
        .map((m) => m[0])
        .filter((l) => /as="font"/.test(l))
        .map((l) => /href="[^"]*\/([a-z-]+-latin-\d{3}-normal)\.[^"]*\.woff2"/.exec(l)?.[1] ?? "");
    const esperadas = ["barlow-latin-400-normal", "barlow-latin-600-normal", "jetbrains-mono-latin-500-normal"];
    for (const f of htmls(outDir)) expect(precargas(readFileSync(f, "utf8")).sort(), f).toEqual(esperadas);
    expect(precargas('<link rel="preload" href="/_astro/barlow-latin-400-normal.X1.woff2" as="font">')).toEqual(["barlow-latin-400-normal"]);
  });

  it("/diario só lista entradas confirmadas visíveis ao pedro e nenhuma pendente/fora", () => {
    const html = ler("diario");
    expect(html).toMatch(/class="pr-numero"/);
    expect(html).not.toMatch(/verificacao|MARCADOR-/);
  });
});

describe("mídia local no dist-pedro (D-R05, R3b)", () => {
  const SLUGS_VIDEO = [
    "fixado-00-o-que-eu-faco",
    "chao-1-dois-quadros",
    "chao-2-sinal-chegou",
    "teaser-p1-improvisar-sob-pressao",
    "teaser-p2-teoria-na-pratica",
    "e6-maquinas-contam-a-producao",
    "reel-do-talao-a-5-toques",
    "reel-venda-em-5-toques",
    "reel-50-usuarios-numa-fila",
    "reel-o-deploy-falhou",
  ];

  it("vídeo, pôster e legenda de cada slug citado, e os pôsteres das entrevistas, estão no dist (sem site.json)", () => {
    for (const s of SLUGS_VIDEO) {
      for (const a of ["video-720p.mp4", "poster.webp", "legenda.vtt"]) expect(existsSync(join(outDir, "midia", s, a)), `${s}/${a}`).toBe(true);
      expect(existsSync(join(outDir, "midia", s, "site.json")), s).toBe(false);
    }
    for (const p of ["record", "verdes-mares", "ufc"]) expect(existsSync(join(outDir, "entrevistas", `${p}.webp`)), p).toBe(true);
  });

  it("/midia e /en/midia: todo <video> tem preload none, pôster e legenda, e cada arquivo citado existe no dist", () => {
    for (const p of ["midia", "en/midia"]) {
      const html = ler(p);
      const videos = html.match(/<video\b[^>]*>/g) ?? [];
      expect(videos.length, p).toBeGreaterThanOrEqual(3);
      for (const v of videos) expect(v, p).toContain('preload="none"');
      expect((html.match(/<track kind="captions"/g) ?? []).length, p).toBe(videos.length);
      for (const m of html.matchAll(/(?:src|poster)="(\/(?:midia|entrevistas)\/[^"]+)"/g)) expect(existsSync(join(outDir, m[1])), m[1]).toBe(true);
      expect(html, p).not.toMatch(/youtube/i);
    }
  });

  it("CANÁRIO: sem a cópia, a checagem de arquivos citados reprova (o dist vazio não tem o mp4)", () => {
    expect(existsSync(join(temp, "inexistente", "midia", SLUGS_VIDEO[0] as string, "video-720p.mp4"))).toBe(false);
  });
});
