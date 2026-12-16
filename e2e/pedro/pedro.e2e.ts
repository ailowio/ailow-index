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
  ...FAMILIAS_PT.map((f) => `/en/para/${f}/`),
  "/en/cv/",
  ...FAMILIAS_PT.map((f) => `/en/cv/${f}/`),
  "/en/stack/",
  "/en/stack/todas/",
  "/en/trajetoria/",
  "/en/midia/",
  "/en/diario/",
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
  // 2026-12-15 (prompt do Pedro): título novo e as duas ações da abertura (Ver projetos, Falar comigo).
  await expect(page.locator("h1")).toHaveText("Gestor que desenvolve tecnologia.");
  expect(((await page.locator("h1").textContent()) ?? "").toLowerCase()).not.toContain("chão de fábrica");
  const provas = page.locator("#titulo-provas ~ ul > li a[href^='/cases/']");
  await expect(provas).toHaveCount(3);
  // Meça o fim das ações da abertura (a ação principal da primeira tela) contra a altura da janela de um celular comum.
  await expect(page.locator(".acoes-home a")).toHaveText(["Ver projetos", "Falar comigo"]);
  const fim = await page.evaluate(() => {
    const itens = [...document.querySelectorAll(".acoes-home > a")];
    return Math.max(...itens.map((el) => el.getBoundingClientRect().bottom));
  });
  console.log(`[W6] fim das ações da home em 390 px: ${Math.round(fim)} px (limite 844)`);
  expect(fim).toBeGreaterThan(0);
  expect(fim).toBeLessThanOrEqual(844);
  // Os 3 CTAs (CV, LinkedIn, e-mail) existem; o e-mail foi confirmado pelo Pedro em 2026-12-08 e vira mailto.
  await expect(page.locator(".contato-lista > li")).toHaveCount(3);
  await expect(page.locator(".contato-email a[href='mailto:pedrovictorfer@gmail.com']")).toHaveCount(1);
});

test("nenhum {{PREENCHER cru nem selo pendente em nenhuma rota (respostas do Pedro, 2026-12-08)", async ({ page }) => {
  for (const rota of ROTAS) {
    await page.goto(rota);
    expect(await page.locator("body").textContent(), rota).not.toContain("{{PREENCHER");
    expect(await page.content(), rota).not.toContain("{{PREENCHER");
    await expect(page.locator(".pendente"), rota).toHaveCount(0);
  }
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

/** `formato` do frontmatter do case em PT, lido do disco (fonte independente do build). */
function formatoDoCase(slug: string): string | undefined {
  const texto = readFileSync(join(import.meta.dirname, "..", "..", "content", "pedro", "cases", `${slug}.pt.md`), "utf8");
  return /^formato:\s*"?([a-z]+)"?/m.exec(texto)?.[1];
}

// 2026-12-09 (decisões do Pedro): o case de gestão virou `narrativo` e o case 02 virou `fluxo`, com capítulos próprios.
// As 8 seções fixas continuam obrigatórias para os cases sem `formato`; os outros pedem de 5 a 10 capítulos.
test("cases: 5 na lista, e cada case tem as 8 seções na ordem (ou capítulos próprios), o selo de status e as evidências com prova", async ({ page }) => {
  await page.goto("/cases/");
  await expect(page.locator("main li.card h2 a")).toHaveCount(5);
  for (const slug of SLUGS) {
    await page.goto(`/cases/${slug}/`);
    const h2 = await page.locator("article .corpo h2").allInnerTexts();
    if (formatoDoCase(slug) === undefined) {
      expect(h2.map((t) => t.toLowerCase()), slug).toEqual(
        ["Contexto", "Problema", "Restrições", "Decisões e trade-offs", "Arquitetura", "O que quebrou e como corrigi", "Resultado", "Stack"].map((t) => t.toLowerCase()),
      );
    } else {
      expect(h2.length, slug).toBeGreaterThanOrEqual(5);
      expect(h2.length, slug).toBeLessThanOrEqual(10);
    }
    await expect(page.locator(".meta-case dt")).toHaveCount(4);
    expect(await page.locator("section.evidencias li").count(), slug).toBeGreaterThan(0);
  }
});

// 2026-12-15 (prompt do Pedro): o plano com prazo saiu da página pública; ficam os limites técnicos honestos.
test("para: cada especialidade lista competências com cobertura, os cases e os limites atuais", async ({ page }) => {
  for (const f of FAMILIAS_PT) {
    await page.goto(`/para/${f}/`);
    expect(await page.locator("ul.requisitos > li").count(), f).toBeGreaterThan(3);
    await expect(page.locator("ul.requisitos .cobertura").first()).toBeVisible();
    expect(await page.locator("section.cases-da-familia li").count(), f).toBeGreaterThan(0);
    await expect(page.locator("main h2", { hasText: "Limites atuais" })).toHaveCount(1);
  }
});

// Rodada 3 (D-R3-08): a contagem fixa (18, D-R11) virou "um cartão por item de content/pedro/stack.pt.json"; a
// faixa 10–40 continua travada no Vitest (test/pedro/rodada3-stack.test.ts e o esquema).
test("stack: um cartão por item da stack, com nível e prova; lista completa tem todas as ferramentas do site", async ({ page }) => {
  await page.goto("/stack/");
  const itens = (JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "content", "pedro", "stack.pt.json"), "utf8")) as unknown[]).length;
  expect(itens).toBeGreaterThanOrEqual(10);
  await expect(page.locator(".stack-cartao")).toHaveCount(itens);
  await expect(page.locator(".stack-cartao a[href^='/diario#pr-']").first()).toBeVisible();
  await page.goto("/stack/todas/");
  const total = (JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "src", "data", "ferramentas.json"), "utf8")) as unknown[]).length;
  await expect(page.locator("main ul.lista-simples > li")).toHaveCount(total);
});

test("trajetória: marcos do repositório e o MBA com as datas do LinkedIn (fev/2024–abr/2025)", async ({ page }) => {
  await page.goto("/trajetoria/");
  expect(await page.locator("ol.marcos > li").count()).toBeGreaterThanOrEqual(8);
  await expect(page.locator("ol.marcos > li", { hasText: "MBA em Gestão Empresarial" })).toContainText("fev/2024–abr/2025");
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

// Rodada 3 (S2a, Q10/Q12): ordem do contratante (experiência antes de competências) e a foto também no papel
// (D-R3-S2a-05 em docs/pedro/DECISOES.md).
test("cv: coluna única na ordem do contratante, uma foto, e variantes recortam ao foco (D-R13)", async ({ page }) => {
  await page.goto("/cv/");
  const ordem = ["resumo", "experiencia", "competencias", "formacao"];
  expect(await page.locator("article.cv .cv-secao").evaluateAll((els) => els.map((e) => e.getAttribute("data-secao")))).toEqual(ordem);
  expect(await page.locator("article.cv h2").allTextContents()).toEqual(["Resumo", "Experiência", "Competências", "Formação, capacitações e idiomas"]);
  await expect(page.locator("article.cv table")).toHaveCount(0);
  await expect(page.locator("article.cv img")).toHaveCount(1);
  const itens = await page.locator("article.cv .cv-item").count();
  const certs = await page.locator("article.cv .cv-certificado").count();
  await page.goto("/cv/iiot/");
  expect(await page.locator("article.cv .cv-secao").evaluateAll((els) => els.map((e) => e.getAttribute("data-secao")))).toEqual(ordem);
  await expect(page.locator("article.cv .cv-destaques a")).toHaveCount(3);
  // Variante: mesmos fatos, recortados ao foco da família (menos experiências, competências e certificados).
  expect(await page.locator("article.cv .cv-item").count()).toBeLessThan(itens);
  expect(await page.locator("article.cv .cv-certificado").count()).toBeLessThan(certs);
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
    { rota: "/", pdf: "/cv/pedro-fernandes-cv-pt.pdf", rotulo: /^Baixar CV \(PDF\) · \d+ KB$/ },
    { rota: "/cv/", pdf: "/cv/pedro-fernandes-cv-pt.pdf", rotulo: /^Baixar PDF \(\d+ KB\)$/ },
    { rota: "/cv/iiot/", pdf: "/cv/pedro-fernandes-cv-pt-iiot.pdf", rotulo: /^Baixar PDF \(\d+ KB\)$/ },
    { rota: "/en/", pdf: "/cv/pedro-fernandes-cv-en.pdf", rotulo: /^Download CV \(PDF\) · \d+ KB$/ },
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

test("CV: o MBA traz as datas do LinkedIn, sem selo pendente", async ({ page }) => {
  await page.goto("/cv/");
  const mba = page.locator("article.cv li", { hasText: "MBA em Gestão Empresarial" });
  await expect(mba).toContainText("FGV, fev/2024–abr/2025.");
  await expect(mba.locator(".pendente")).toHaveCount(0);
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
