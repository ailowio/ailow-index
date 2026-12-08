import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Rodada 2, R4 (QA): critérios de aceite 1, 5, 6, 8, 9 e 11 do PLANO medidos no navegador/dist (L-0017).
 * As rotas vêm do dist-pedro, nunca de lista escrita à mão.
 */
const dist = join(import.meta.dirname, "..", "..", "dist-pedro");

function rotasDoDist(): string[] {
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

const ROTAS = rotasDoDist();

test("critério 1: toda rota PT tem a equivalente EN e vice-versa; o menu EN tem os mesmos 6 itens", async ({ page }) => {
  expect(ROTAS.length).toBeGreaterThan(20);
  const pt = ROTAS.filter((r) => !r.startsWith("/en/"));
  const en = ROTAS.filter((r) => r.startsWith("/en/")).map((r) => (r === "/en/" ? "/" : r.slice(3)));
  expect(en.sort()).toEqual(pt.sort());
  await page.goto("/");
  const nPt = await page.locator(".apps-grade a").count();
  await page.goto("/en/");
  expect(await page.locator(".apps-grade a").count()).toBe(nPt);
  expect(nPt).toBe(6);
});

for (const tema of ["escuro", "claro"]) {
  test(`critério 9: sem rolagem horizontal em 360 px (${tema}) em TODA rota do dist-pedro`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript((t) => localStorage.setItem("ailow-tema", t), tema);
    const estouros: string[] = [];
    for (const rota of ROTAS) {
      await page.goto(rota);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw) estouros.push(`${rota} ${m.sw}>${m.cw}`);
    }
    expect(estouros).toEqual([]);
  });
}

test("critério 11: h1 da home sem 'chão de fábrica' (PT) nem 'shop floor' (EN)", async ({ page }) => {
  await page.goto("/");
  const pt = ((await page.locator("h1").textContent()) ?? "").toLowerCase();
  expect(pt).not.toMatch(/chão de fábrica|chao de fabrica/);
  expect(pt.length).toBeGreaterThan(10);
  await page.goto("/en/");
  const en = ((await page.locator("h1").textContent()) ?? "").toLowerCase();
  expect(en).not.toMatch(/shop floor|factory floor/);
  expect(en.length).toBeGreaterThan(10);
});

for (const rota of ["/cv/", "/en/cv/"]) {
  test(`critério 5: ${rota} com 10 certificados, >= 25 competências em grupos e cada experiência com >= 3 itens`, async ({ page }) => {
    await page.goto(rota);
    await expect(page.locator(".cv-certificado")).toHaveCount(10);
    expect(await page.locator(".cv-grupo").count()).toBeGreaterThan(1);
    expect(await page.locator(".cv-chips > li").count()).toBeGreaterThanOrEqual(25);
    const porCargo = await page.locator(".cv-cargo").evaluateAll((els) => els.map((e) => e.querySelectorAll(".cv-item").length));
    expect(porCargo.length).toBeGreaterThan(0);
    // Cada item de experiência traz problema, o que fiz e resultado (3 passos).
    const passos = await page.locator(".cv-item").evaluateAll((els) => els.map((e) => e.querySelectorAll(".cv-passo").length));
    expect(passos.length).toBeGreaterThan(0);
    expect(Math.min(...passos)).toBeGreaterThanOrEqual(3);
  });
}

for (const rota of ["/stack/", "/en/stack/"]) {
  test(`critério 6: ${rota} com cada item com nível, como uso, problema e link de prova`, async ({ page }) => {
    await page.goto(rota);
    const cartoes = page.locator(".stack-cartao");
    expect(await cartoes.count()).toBeGreaterThanOrEqual(15);
    for (const c of await cartoes.all()) {
      await expect(c.locator(".nivel")).toHaveCount(1);
      expect(await c.locator(".stack-rotulo").count()).toBeGreaterThanOrEqual(2);
      expect(await c.locator(".stack-prova a").count()).toBeGreaterThanOrEqual(1);
    }
  });
}

test("critério 8: mídia com >= 3 vídeos locais com preload none, pôster e track; zero terceiros", async ({ page, baseURL }) => {
  const origem = new URL(baseURL as string).origin;
  const fora: string[] = [];
  page.on("request", (r) => {
    const u = r.url();
    if (!/^(data|blob|about):/.test(u) && new URL(u).origin !== origem) fora.push(u);
  });
  await page.goto("/midia/", { waitUntil: "networkidle" });
  const videos = page.locator("video");
  expect(await videos.count()).toBeGreaterThanOrEqual(3);
  for (const v of await videos.all()) {
    await expect(v).toHaveAttribute("preload", "none");
    await expect(v).toHaveAttribute("poster", /.+/);
    expect(await v.locator("track").count()).toBeGreaterThanOrEqual(1);
  }
  expect(fora).toEqual([]);
});
