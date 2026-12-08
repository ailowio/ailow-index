import { readdirSync, statSync } from "node:fs";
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

test("sem rolagem horizontal na home e no CV (390 e 1440)", async ({ page }) => {
  for (const rota of ["/", "/cv/", "/cases/"]) {
    await page.goto(rota);
    const estouro = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(estouro, rota).toBeLessThanOrEqual(0);
  }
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
