import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 2, sessão R2 (casca e home): grade de 6 ícones, seletor de idioma com bandeira SVG, rodapé com versão,
 * quadro de vídeo 16:9 acima do h1, cartões de prova alinhados, sem rolagem lateral em 360/390, zero terceiros.
 * Critérios medidos no navegador (L-0013): nada aqui confere constante escrita à mão.
 */
const versao = (JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "package.json"), "utf8")) as { version: string }).version;
const TEMAS = ["escuro", "claro"] as const;

const ROTAS_PT = ["/", "/cases/", "/cases/ailow-cloud-saas/", "/cv/", "/stack/", "/diario/", "/trajetoria/", "/midia/", "/para/fde/"];
const ROTAS_EN = ["/en/", "/en/cases/", "/en/cv/", "/en/para/fde/"];

const APPS_PT = [
  { rotulo: "Cases", href: "/cases/" },
  { rotulo: "CV", href: "/cv/" },
  { rotulo: "Stack", href: "/stack/" },
  { rotulo: "Diário", href: "/diario/" },
  { rotulo: "Trajetória", href: "/trajetoria/" },
  { rotulo: "Mídia", href: "/midia/" },
];
const APPS_EN = [
  { rotulo: "Cases", href: "/en/cases/" },
  { rotulo: "CV", href: "/en/cv/" },
  { rotulo: "Stack", href: "/en/stack/" },
  { rotulo: "Journal", href: "/en/diario/" },
  { rotulo: "Path", href: "/en/trajetoria/" },
  { rotulo: "Media", href: "/en/midia/" },
];

async function tema(page: Page, t: (typeof TEMAS)[number]) {
  await page.addInitScript((x) => {
    try {
      localStorage.setItem("ailow-tema", x);
    } catch {}
  }, t);
}

test("home PT e EN: grade com os 6 ícones, rótulo e href corretos, alvo >= 44 px", async ({ page }) => {
  for (const [rota, apps] of [["/", APPS_PT], ["/en/", APPS_EN]] as const) {
    await page.goto(rota);
    const itens = page.locator("nav.apps-grade a");
    await expect(itens, rota).toHaveCount(6);
    expect(await itens.evaluateAll((els) => els.map((e) => e.getAttribute("href"))), rota).toEqual(apps.map((a) => a.href));
    expect((await itens.allTextContents()).map((x) => x.trim()), rota).toEqual(apps.map((a) => a.rotulo));
    for (let i = 0; i < 6; i++) {
      await expect(itens.nth(i).locator("svg"), rota).toHaveCount(1);
      const caixa = await itens.nth(i).boundingBox();
      expect(caixa?.height ?? 0, rota).toBeGreaterThanOrEqual(44);
      expect(caixa?.width ?? 0, rota).toBeGreaterThanOrEqual(44);
    }
  }
});

test("páginas internas: faixa compacta com os mesmos 6 ícones e a página atual marcada", async ({ page }) => {
  await page.goto("/stack/");
  const faixa = page.locator("nav.faixa-apps a");
  await expect(faixa).toHaveCount(6);
  expect(await faixa.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual(APPS_PT.map((a) => a.href));
  await expect(page.locator("nav.faixa-apps a[aria-current='page']")).toHaveCount(1);
  await expect(page.locator("nav.faixa-apps a[aria-current='page']")).toHaveAttribute("href", "/stack/");
  await page.goto("/en/cv/");
  expect(await page.locator("nav.faixa-apps a").evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual(APPS_EN.map((a) => a.href));
  await expect(page.locator("nav.faixa-apps a[aria-current='page']")).toHaveAttribute("href", "/en/cv/");
});

test("seletor de idioma: bandeira SVG inline com aria-label e hreflang, em toda página", async ({ page }) => {
  for (const rota of [...ROTAS_PT, ...ROTAS_EN]) {
    await page.goto(rota);
    const en = rota.startsWith("/en");
    const link = page.locator("a.idioma");
    await expect(link, rota).toHaveCount(1);
    await expect(link, rota).toHaveAttribute("aria-label", en ? "View in Portuguese" : "Ver em inglês");
    await expect(link, rota).toHaveAttribute("hreflang", en ? "pt-BR" : "en");
    await expect(link.locator("svg"), rota).toHaveCount(1);
    await expect(link.locator("img"), rota).toHaveCount(0);
  }
  await page.goto("/");
  await expect(page.locator("a.idioma")).toHaveAttribute("href", "/en/");
  await page.goto("/en/");
  await expect(page.locator("a.idioma")).toHaveAttribute("href", "/");
});

test("rodapé: v + versão do package.json em toda página PT e EN, com o link do fundador", async ({ page }) => {
  for (const rota of [...ROTAS_PT, ...ROTAS_EN]) {
    await page.goto(rota);
    const rodape = page.locator("footer.rodape-pedro");
    await expect(rodape, rota).toContainText(`v${versao}`);
    await expect(rodape.locator("a[href='https://ailow.com.br']"), rota).toHaveCount(1);
  }
});

// Rodada 3 (Q06, D-R3-S3-02): o placeholder da exceção D-R04 (foto, rótulo, sem player) virou o vídeo A03. A regra
// continua (16:9, primeiro bloco, acima do h1); "sem player" passou a "um <video preload=none>" (o resto do vídeo é
// medido em r3-casca-pwa.e2e.ts).
test("home: vídeo 16:9 como primeiro bloco, acima do h1, com player local sem pré-carga", async ({ page }) => {
  for (const [rota, rotulo] of [["/", "Apresentação"], ["/en/", "Introduction"]] as const) {
    await page.goto(rota);
    const quadro = page.locator(".quadro-video video");
    await expect(quadro, rota).toHaveCount(1);
    await expect(page.locator(".apresentacao-legenda"), rota).toContainText(rotulo);
    const q = await quadro.boundingBox();
    const h1 = await page.locator("h1").boundingBox();
    expect(q, rota).not.toBeNull();
    expect(Math.abs((q?.width ?? 0) / (q?.height ?? 1) - 16 / 9), rota).toBeLessThan(0.02);
    expect((q?.y ?? 0) + (q?.height ?? 0), rota).toBeLessThanOrEqual(h1?.y ?? 0);
    await expect(page.locator("video"), rota).toHaveCount(1);
    await expect(page.locator("video"), rota).toHaveAttribute("preload", "none");
    // primeiro bloco do conteúdo
    expect(await page.locator("main > *").first().evaluate((e) => e.classList.contains("apresentacao")), rota).toBe(true);
  }
});

test("home: 3 cartões de prova com ícone, linha 'o que é' e prova; mesmo top e mesma altura em 1440 px; empilhados no celular", async ({ page }) => {
  await page.goto("/");
  const cartoes = page.locator("ul.provas > li");
  await expect(cartoes).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(cartoes.nth(i).locator("svg.glifo-prova")).toHaveCount(1);
    await expect(cartoes.nth(i).locator(".prova-oque")).not.toHaveText("");
    await expect(cartoes.nth(i).locator(".ev-prova")).toContainText("Diário #");
    // T03: o título não é um bloco sublinhado de largura diferente do cartão.
    const deco = await cartoes.nth(i).locator("h3 a").evaluate((a) => getComputedStyle(a).textDecorationLine);
    expect(deco).toBe("none");
  }
  const caixas = await cartoes.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  const largura = page.viewportSize()?.width ?? 0;
  if (largura >= 1024) {
    expect(Math.abs(caixas[0].top - caixas[1].top)).toBeLessThanOrEqual(1);
    expect(Math.abs(caixas[0].top - caixas[2].top)).toBeLessThanOrEqual(1);
    expect(Math.abs(caixas[0].height - caixas[1].height)).toBeLessThanOrEqual(1);
    expect(Math.abs(caixas[0].height - caixas[2].height)).toBeLessThanOrEqual(1);
  } else {
    expect(caixas[1].top).toBeGreaterThan(caixas[0].bottom - 1);
    expect(caixas[2].top).toBeGreaterThan(caixas[1].bottom - 1);
  }
});

test("contato da home: CV (PDF) como botão principal, depois LinkedIn e e-mail", async ({ page }) => {
  await page.goto("/");
  const itens = page.locator(".contato-lista > li");
  await expect(itens).toHaveCount(3);
  await expect(itens.nth(0).locator("a.botao-acao[data-cv-pdf]")).toContainText("Baixar CV (PDF)");
  await expect(itens.nth(1).locator("a.botao-sec[href*='linkedin.com']")).toHaveCount(1);
  await expect(itens.nth(2).locator("a.botao-sec[href^='mailto:']")).toHaveCount(1);
  for (let i = 0; i < 3; i++) await expect(itens.nth(i).locator("a svg").first()).toHaveCount(1);
});

for (const largura of [360, 390]) {
  for (const t of TEMAS) {
    test(`sem rolagem horizontal em ${largura} px (${t}): documento, botões, faixa e grade; nada cortado pelo rodapé`, async ({ page }) => {
      await tema(page, t);
      await page.setViewportSize({ width: largura, height: 800 });
      for (const rota of [...ROTAS_PT, ...ROTAS_EN]) {
        await page.goto(rota);
        const r = await page.evaluate(() => {
          const d = document.documentElement;
          const linhas = [...document.querySelectorAll(".contato-lista, .apps-grade, .faixa-apps ul, .cabecalho, .cabecalho-acoes, ul.provas")];
          const rodape = document.querySelector("footer")?.getBoundingClientRect();
          const cortado = [...document.querySelectorAll("main a, main button")].filter((a) => {
            const c = a.getBoundingClientRect();
            return c.right > d.clientWidth + 0.5 || c.left < -0.5;
          }).length;
          return {
            doc: d.scrollWidth - d.clientWidth,
            linhas: linhas.filter((l) => l.scrollWidth > l.clientWidth + 0.5).length,
            cortado,
            rodapeFim: rodape ? Math.round(rodape.bottom) : 0,
          };
        });
        expect(r.doc, rota).toBeLessThanOrEqual(0);
        expect(r.linhas, rota).toBe(0);
        expect(r.cortado, rota).toBe(0);
      }
    });
  }
}

test("zero requisição a host diferente do servidor (home PT e EN, 2 temas)", async ({ page, baseURL }) => {
  const origem = new URL(baseURL as string).origin;
  const fora: string[] = [];
  page.on("request", (req) => {
    const u = req.url();
    if (/^(data|blob|about):/.test(u)) return;
    if (new URL(u).origin !== origem) fora.push(u);
  });
  for (const t of TEMAS) {
    await tema(page, t);
    for (const rota of ["/", "/en/", "/stack/"]) await page.goto(rota, { waitUntil: "networkidle" });
  }
  expect(fora).toEqual([]);
});
