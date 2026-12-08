import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

/**
 * E2E do subdomínio pedro.ailow.com.br (W1-e, PLANO "E2E pedro"): o dist-pedro servido na 4330 por
 * scripts/servir-estatico.mjs, em 390 px e 1440 px (projetos pedro-390 e pedro-1440 do playwright.config.ts).
 * Por rota: responde 200, axe sem violações nos 2 temas, 0 erro de console, 0 requisição a terceiros (ADR 005)
 * e meta robots noindex (D-P02).
 */
const TEMAS = ["escuro", "claro"] as const;

const SLUGS = [
  "sgi-financeiro-nfe-conciliacao",
  "pulse-iot-industrial",
  "ailow-cloud-saas",
  "agentes-ia-operacao",
  "gestao-aquisicao-relayout",
];
const FAMILIAS_PT = ["fde", "iiot", "produto", "automacao"];
const ROTAS = [
  "/",
  "/cases/",
  ...SLUGS.map((s) => `/cases/${s}/`),
  ...FAMILIAS_PT.map((f) => `/para/${f}/`),
  "/cv/",
  ...FAMILIAS_PT.map((f) => `/cv/${f}/`),
  "/stack/",
  "/stack/todas/",
  "/trajetoria/",
  "/diario/",
  "/midia/",
  "/en/",
  "/en/cases/",
  ...SLUGS.map((s) => `/en/cases/${s}/`),
  "/en/para/fde/",
  "/en/para/iiot/",
  "/en/cv/",
];

/** Rotas de todas as páginas HTML do dist-pedro (fonte independente da lista acima). */
function rotasDoDist(): string[] {
  const dist = join(import.meta.dirname, "..", "..", "dist-pedro");
  const saida: string[] = [];
  const andar = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) andar(p);
      else if (nome === "index.html") {
        const rel = relative(dist, dir).split(sep).join("/");
        saida.push(rel ? `/${rel}/` : "/");
      }
    }
  };
  andar(dist);
  return saida.sort();
}

test("a lista de rotas do teste cobre todas as páginas do dist-pedro (nenhuma escapa do E2E)", () => {
  expect(rotasDoDist()).toEqual([...ROTAS].sort());
});

/** Coletores de erro de console e de requisição fora da origem (os mesmos dos testes e do canário). */
function observar(page: Page, baseURL: string) {
  const erros: string[] = [];
  const terceiros: string[] = [];
  const origem = new URL(baseURL).origin;
  page.on("console", (m) => {
    if (m.type() === "error") erros.push(m.text());
  });
  page.on("pageerror", (e) => erros.push(String(e)));
  page.on("request", (req) => {
    const u = req.url();
    if (u.startsWith("data:") || u.startsWith("blob:") || u.startsWith("about:")) return;
    if (new URL(u).origin !== origem) terceiros.push(u);
  });
  return { erros, terceiros };
}

// Canário (L-0006): se os coletores e o axe não enxergarem uma falha plantada, os testes abaixo não provam nada.
test("canário: os coletores pegam erro de console, terceiro, meta noindex ausente e violação do axe", async ({ page, baseURL }) => {
  const { erros, terceiros } = observar(page, baseURL as string);
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    console.error("canario-console");
    fetch("https://terceiro-canario.invalid/x").catch(() => {});
    document.querySelector('meta[name="robots"]')?.remove();
    document.body.insertAdjacentHTML("beforeend", '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">');
  });
  await page.waitForTimeout(300);
  expect(erros.some((e) => e.includes("canario-console"))).toBe(true);
  expect(terceiros.some((u) => u.includes("terceiro-canario.invalid"))).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.map((v) => v.id)).toContain("image-alt");
});

for (const rota of ROTAS) {
  for (const tema of TEMAS) {
    test.describe(`${rota} (${tema})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.addInitScript((t) => {
          try {
            localStorage.setItem("ailow-tema", t);
          } catch {}
        }, tema);
      });

      test("responde 200, sem erro de console e sem requisição a terceiros", async ({ page, baseURL }) => {
        const { erros, terceiros } = observar(page, baseURL as string);
        const resposta = await page.goto(rota, { waitUntil: "networkidle" });
        expect(resposta?.status()).toBe(200);
        expect(erros).toEqual([]);
        expect(terceiros).toEqual([]);
      });

      test("meta robots noindex, nofollow", async ({ page }) => {
        await page.goto(rota);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
      });

      test("axe sem violações", async ({ page }) => {
        await page.goto(rota, { waitUntil: "networkidle" });
        await expect(page.locator("html")).toHaveAttribute("data-tema", tema);
        const r = await new AxeBuilder({ page }).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      });
    });
  }
}

test("sem rolagem horizontal em nenhuma rota (390 e 1440; tabelas do plano viram blocos)", async ({ page }) => {
  for (const rota of ROTAS) {
    await page.goto(rota);
    const estouro = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(estouro, rota).toBeLessThanOrEqual(0);
  }
});

// ---------- W6: conteúdo ligado às páginas ----------

test("home: headline do conteúdo, 3 provas com link para o case e CTAs acima da dobra em 390 x 844 (L-0015)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Builder que leva sistemas do chão de fábrica à produção");
  const provas = page.locator("#titulo-provas ~ ul > li a[href^='/cases/']");
  await expect(provas).toHaveCount(3);
  // Meça o fim dos CTAs (a última caixa do bloco de contato) contra a altura da janela de um celular comum.
  const fim = await page.evaluate(() => {
    const itens = [...document.querySelectorAll(".contato-lista > li")];
    return Math.max(...itens.map((el) => el.getBoundingClientRect().bottom));
  });
  console.log(`[W6] fim dos CTAs da home em 390 px: ${Math.round(fim)} px (limite 844)`);
  expect(fim).toBeGreaterThan(0);
  expect(fim).toBeLessThanOrEqual(844);
  // Os 3 CTAs (CV, LinkedIn, e-mail) existem e o e-mail é o selo pendente (D-P10).
  await expect(page.locator(".contato-lista > li")).toHaveCount(3);
  await expect(page.locator(".contato-email .pendente")).toHaveCount(1);
});

test("nenhum {{PREENCHER cru em nenhuma rota: o marcador vira o selo pendente", async ({ page }) => {
  let selos = 0;
  for (const rota of ROTAS) {
    await page.goto(rota);
    expect(await page.locator("body").textContent(), rota).not.toContain("{{PREENCHER");
    expect(await page.content(), rota).not.toContain("{{PREENCHER");
    selos += await page.locator(".pendente").count();
  }
  expect(selos).toBeGreaterThan(10);
});

test('"autodidata" / "self-taught": no máximo 1 ocorrência no dist-pedro inteiro (regra 9)', () => {
  const dist = join(import.meta.dirname, "..", "..", "dist-pedro");
  let total = 0;
  const andar = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) andar(p);
      else if (nome.endsWith(".html")) total += (readFileSync(p, "utf8").match(/autodidata|self-taught/gi) ?? []).length;
    }
  };
  andar(dist);
  expect(total).toBeLessThanOrEqual(1);
});

test("cases: 5 na lista, e cada case tem as 8 seções na ordem, o selo de status e as evidências com prova", async ({ page }) => {
  await page.goto("/cases/");
  await expect(page.locator("main li.card h2 a")).toHaveCount(5);
  for (const slug of SLUGS) {
    await page.goto(`/cases/${slug}/`);
    const h2 = await page.locator("article .corpo h2").allInnerTexts();
    expect(h2.map((t) => t.toLowerCase()), slug).toEqual(
      ["Contexto", "Problema", "Restrições", "Decisões e trade-offs", "Arquitetura", "O que quebrou e como corrigi", "Resultado", "Stack"].map((t) => t.toLowerCase()),
    );
    await expect(page.locator(".meta-case dt")).toHaveCount(4);
    expect(await page.locator("section.evidencias li").count(), slug).toBeGreaterThan(0);
  }
});

test("para: cada família lista requisitos com cobertura, os cases e o plano do que falta", async ({ page }) => {
  for (const f of FAMILIAS_PT) {
    await page.goto(`/para/${f}/`);
    expect(await page.locator("ul.requisitos > li").count(), f).toBeGreaterThan(3);
    await expect(page.locator("ul.requisitos .cobertura").first()).toBeVisible();
    expect(await page.locator("section.cases-da-familia li").count(), f).toBeGreaterThan(0);
    await expect(page.locator("main h2", { hasText: "O que ainda falta e o plano" })).toHaveCount(1);
  }
});

test("stack: 15 itens com nível e prova; lista completa tem todas as ferramentas do site", async ({ page }) => {
  await page.goto("/stack/");
  await expect(page.locator("ul.stack-lista > li")).toHaveCount(15);
  await expect(page.locator("ul.stack-lista > li a[href^='/diario#pr-']").first()).toBeVisible();
  await page.goto("/stack/todas/");
  const total = (JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "src", "data", "ferramentas.json"), "utf8")) as unknown[]).length;
  await expect(page.locator("main ul.lista-simples > li")).toHaveCount(total);
});

test("trajetória: marcos do repositório e o ano do MBA como selo pendente (D-E03)", async ({ page }) => {
  await page.goto("/trajetoria/");
  expect(await page.locator("ol.marcos > li").count()).toBeGreaterThanOrEqual(8);
  await expect(page.locator("ol.marcos > li", { hasText: "MBA em Gestão Empresarial" }).locator(".pendente")).toHaveCount(1);
});

test("mídia: sem requisição a terceiros e sem iframe antes do toque (ADR 005)", async ({ page, baseURL }) => {
  const { erros, terceiros } = observar(page, baseURL as string);
  await page.goto("/midia/", { waitUntil: "networkidle" });
  expect(await page.locator("main li.registro").count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(terceiros).toEqual([]);
  expect(erros).toEqual([]);
  // Se houver fachada, nada do YouTube existe até o toque.
  const html = await page.content();
  if (await page.locator(".fachada-youtube").count()) expect(html).not.toContain("youtube-nocookie.com/embed");
});

test("cv: coluna única na ordem do P04, sem foto nem imagem, e variantes mudam só resumo e destaques", async ({ page }) => {
  await page.goto("/cv/");
  const ordem = ["resumo", "competencias", "experiencia", "formacao"];
  expect(await page.locator("article.cv .cv-secao").evaluateAll((els) => els.map((e) => e.getAttribute("data-secao")))).toEqual(ordem);
  expect(await page.locator("article.cv h2").allTextContents()).toEqual(["Resumo", "Competências", "Experiência", "Formação e idiomas"]);
  await expect(page.locator("article.cv img, article.cv table")).toHaveCount(0);
  const secao = (nome: string) => page.locator(`article.cv .cv-secao[data-secao="${nome}"]`).textContent();
  const base = { experiencia: await secao("experiencia"), competencias: await secao("competencias"), formacao: await secao("formacao"), resumo: await secao("resumo") };
  await page.goto("/cv/iiot/");
  expect(await page.locator("article.cv .cv-secao").evaluateAll((els) => els.map((e) => e.getAttribute("data-secao")))).toEqual(ordem);
  await expect(page.locator("article.cv .cv-destaques a")).toHaveCount(3);
  // Mesmos fatos: experiência, competências e formação são idênticas; muda o resumo (com os destaques).
  expect(await secao("experiencia")).toBe(base.experiencia);
  expect(await secao("competencias")).toBe(base.competencias);
  expect(await secao("formacao")).toBe(base.formacao);
  expect(await secao("resumo")).not.toBe(base.resumo);
});

test("print do CV: navegação, contato e rodapé somem; o corpo permanece", async ({ page }) => {
  await page.goto("/cv/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".nav")).toBeHidden();
  await expect(page.locator(".contato")).toBeHidden();
  await expect(page.locator(".rodape-pedro")).toBeHidden();
  await expect(page.locator("article.cv")).toBeVisible();
});

test("EN: lang, hreflang cruzado, sem selo de revisão (aprovada em 2026-12-08) e links para o CV em inglês", async ({ page }) => {
  for (const rota of ["/en/", "/en/cases/", "/en/cases/pulse-iot-industrial/", "/en/para/fde/", "/en/para/iiot/", "/en/cv/"]) {
    await page.goto(rota);
    await expect(page.locator("html"), rota).toHaveAttribute("lang", "en");
    await expect(page.locator(".selo-revisao"), rota).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]'), rota).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]'), rota).toHaveCount(1);
  }
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", "https://pedro.ailow.com.br/en/");
  await page.goto("/en/");
  await expect(page.locator(".contato-lista a[href='/en/cv']")).toHaveCount(1);
});

test("W8: link de download do PDF (home e /cv; PT e EN) com `download`, KB no texto e arquivo application/pdf", async ({ page, request }) => {
  const casos = [
    { rota: "/", pdf: "/cv/pedro-fernandes-cv-pt.pdf", rotulo: /^Baixar PDF \(\d+ KB\)$/ },
    { rota: "/cv/", pdf: "/cv/pedro-fernandes-cv-pt.pdf", rotulo: /^Baixar PDF \(\d+ KB\)$/ },
    { rota: "/cv/iiot/", pdf: "/cv/pedro-fernandes-cv-pt-iiot.pdf", rotulo: /^Baixar PDF \(\d+ KB\)$/ },
    { rota: "/en/", pdf: "/cv/pedro-fernandes-cv-en.pdf", rotulo: /^Download PDF \(\d+ KB\)$/ },
    { rota: "/en/cv/", pdf: "/cv/pedro-fernandes-cv-en.pdf", rotulo: /^Download PDF \(\d+ KB\)$/ },
  ];
  for (const c of casos) {
    await page.goto(c.rota);
    const link = page.locator("a[data-cv-pdf]").first();
    await expect(link, c.rota).toHaveAttribute("href", c.pdf);
    await expect(link, c.rota).toHaveAttribute("download", "");
    await expect(link, c.rota).toHaveText(c.rotulo);
    const r = await request.get(c.pdf);
    expect(r.status(), c.pdf).toBe(200);
    expect(r.headers()["content-type"], c.pdf).toContain("application/pdf");
    expect((await r.body()).subarray(0, 5).toString("latin1"), c.pdf).toBe("%PDF-");
  }
});

test("W8: o selo 'pendente' do MBA e a pontuação seguinte ficam na mesma linha", async ({ page }) => {
  await page.goto("/cv/");
  const medidas = await page.evaluate(() => {
    const li = [...document.querySelectorAll("article.cv li")].find((l) => l.textContent?.includes("MBA em Gestão Empresarial"));
    const selo = li?.querySelector(".pendente");
    const depois = selo?.nextSibling;
    if (!selo || !depois || depois.nodeType !== Node.TEXT_NODE) return null;
    const r = document.createRange();
    r.setStart(depois, 0);
    r.setEnd(depois, 1);
    const ponto = r.getBoundingClientRect();
    return { primeiro: depois.textContent?.[0], seloFundo: selo.getBoundingClientRect().bottom, pontoTopo: ponto.top };
  });
  expect(medidas, "selo do MBA seguido de texto").not.toBeNull();
  expect(medidas?.primeiro).toBe(".");
  // o ponto começa acima do fundo do selo = mesma linha (se quebrasse, o topo do ponto ficaria abaixo do fundo)
  expect(medidas?.pontoTopo ?? Number.POSITIVE_INFINITY).toBeLessThan(medidas?.seloFundo ?? 0);
});

test("robots.txt proíbe tudo e não há sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const texto = await robots.text();
  expect(texto).toMatch(/^Disallow: \/$/m);
  expect(texto).not.toMatch(/sitemap/i);
  for (const s of ["/sitemap.xml", "/sitemap-index.xml"]) expect((await request.get(s)).status(), s).toBe(404);
});

test("rota inexistente é 404", async ({ request }) => {
  expect((await request.get("/nao-existe-pedro/")).status()).toBe(404);
});
