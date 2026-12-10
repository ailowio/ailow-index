import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { temaDoTitulo } from "../../src-pedro/lib/diario";

/**
 * Rodada 3, S5 (Q18, Q24): o diário com resumo, sumário, seções por mês, índice por tema e filtros. Medido no
 * navegador contra o build de produção (L-0025): sem JS tudo aparece e os filtros não; com JS, tema (botões com
 * aria-pressed, teclado) e período (select) escondem o resto e o aria-live diz quantas ficaram; âncora para uma
 * entrada escondida limpa os filtros; as provas das páginas EN abrem o diário EN; 0 rolagem lateral em 360 px nos
 * 2 temas. O esperado vem do disco (src/content/prs), fonte independente do build.
 * Screenshots só com S5_SCREENSHOTS=1 (pasta fora do repositório).
 */
const RAIZ = join(import.meta.dirname, "..", "..");
const pasta = join(RAIZ, "src", "content", "prs");
const campo = (md: string, nome: string) => new RegExp(`^${nome}:\\s*(.*)$`, "m").exec(md)?.[1]?.trim().replace(/^"|"$/g, "") ?? "";
const FEED = readdirSync(pasta)
  .filter((n) => n.endsWith(".md"))
  .map((n) => readFileSync(join(pasta, n), "utf8"))
  .filter((md) => campo(md, "verificacao") === "confirmado")
  .filter((md) => campo(md, "visibilidade") === "" || /\bpedro\b/.test(campo(md, "visibilidade")))
  .map((md) => ({ numero: Number(campo(md, "numero")), data: campo(md, "data"), tema: temaDoTitulo(campo(md, "titulo")) }));
const TOTAL = FEED.length;
const contar = (f: (e: (typeof FEED)[number]) => boolean) => FEED.filter(f).length;
const ROTAS = [
  ["/diario/", "pt"],
  ["/en/diario/", "en"],
] as const;
const NOME_SGI = { pt: "SGI", en: "SGI" } as const;
const TODOS = { pt: "Todos", en: "All" } as const;
const TEMAS_VISUAIS = ["escuro", "claro"] as const;

const visiveis = (page: Page) => page.locator(".diario-lista > li:visible");
const botaoTema = (page: Page, nome: string) => page.locator("[data-filtros]").getByRole("button", { name: nome, exact: true });

async function fixarTema(page: Page, t: (typeof TEMAS_VISUAIS)[number]) {
  await page.addInitScript((x) => {
    try {
      localStorage.setItem("ailow-tema", x);
    } catch {}
  }, t);
}

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const [rota] of ROTAS) {
    test(`${rota}: tudo visível (resumo, sumário, todas as entradas e seções); os filtros não aparecem`, async ({ page }) => {
      await page.goto(rota);
      await expect(page.locator("[data-filtros]")).toBeHidden();
      await expect(page.locator(".diario-resumo")).toBeVisible();
      await expect(page.locator("nav#sumario")).toBeVisible();
      expect(TOTAL).toBeGreaterThan(100);
      await expect(visiveis(page)).toHaveCount(TOTAL);
      await expect(page.locator(".diario-mes:visible")).toHaveCount(await page.locator(".diario-mes").count());
      await expect(page.locator('[data-resumo="entregas"]')).toHaveText(String(TOTAL));
    });
  }
});

for (const [rota, idioma] of ROTAS) {
  test(`${rota}: filtro por tema e por período, com aria-pressed e o total anunciado no aria-live`, async ({ page }) => {
    await page.goto(rota);
    const filtros = page.locator("[data-filtros]");
    await expect(filtros).toBeVisible();
    const status = filtros.locator('[aria-live="polite"]');
    await expect(botaoTema(page, TODOS[idioma])).toHaveAttribute("aria-pressed", "true");

    await botaoTema(page, NOME_SGI[idioma]).click();
    const sgi = contar((e) => e.tema === "sgi");
    expect(sgi).toBeGreaterThan(10);
    await expect(visiveis(page)).toHaveCount(sgi);
    const temas = await visiveis(page).evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("data-tema")))]);
    expect(temas).toEqual(["sgi"]);
    await expect(botaoTema(page, NOME_SGI[idioma])).toHaveAttribute("aria-pressed", "true");
    await expect(botaoTema(page, TODOS[idioma])).toHaveAttribute("aria-pressed", "false");
    expect(await filtros.locator('button[aria-pressed="true"]').count()).toBe(1);
    await expect(status).toContainText(`${sgi} `);
    await expect(status).toContainText(String(TOTAL));
    // Seção de mês sem entrada visível some (dezembro de 2026 não tem SGI? conferido pelo próprio dado).
    for (const mes of [...new Set(FEED.map((e) => e.data))]) {
      const tem = FEED.some((e) => e.data === mes && e.tema === "sgi");
      await expect(page.locator(`#mes-${mes}`), mes).toBeVisible({ visible: tem });
    }

    await page.locator("#filtro-periodo").selectOption("2025");
    const sgi2025 = contar((e) => e.tema === "sgi" && e.data.startsWith("2025"));
    await expect(visiveis(page)).toHaveCount(sgi2025);
    await expect(status).toContainText(`${sgi2025} `);

    await botaoTema(page, TODOS[idioma]).click();
    await page.locator("#filtro-periodo").selectOption("2026-12");
    await expect(visiveis(page)).toHaveCount(contar((e) => e.data === "2026-12"));

    await page.locator("#filtro-periodo").selectOption("");
    await expect(visiveis(page)).toHaveCount(TOTAL);
    await expect(status).toContainText(`${TOTAL} `);
  });

  test(`${rota}: os filtros funcionam pelo teclado (Enter e Espaço)`, async ({ page }) => {
    await page.goto(rota);
    const sgi = botaoTema(page, NOME_SGI[idioma]);
    await sgi.focus();
    await page.keyboard.press("Enter");
    await expect(sgi).toHaveAttribute("aria-pressed", "true");
    await expect(visiveis(page)).toHaveCount(contar((e) => e.tema === "sgi"));
    const todos = botaoTema(page, TODOS[idioma]);
    await todos.focus();
    await page.keyboard.press("Space");
    await expect(todos).toHaveAttribute("aria-pressed", "true");
    await expect(visiveis(page)).toHaveCount(TOTAL);
  });

  test(`${rota}: âncora para uma entrada escondida pelo filtro limpa os filtros e mostra a entrada`, async ({ page }) => {
    await page.goto(rota);
    await botaoTema(page, NOME_SGI[idioma]).click();
    const alvo = FEED.find((e) => e.tema === "engenharia");
    expect(alvo).toBeTruthy();
    const id = `pr-${String(alvo?.numero).padStart(3, "0")}`;
    await expect(page.locator(`#${id}`)).toBeHidden();
    await page.locator(`.diario-indice a[href="#${id}"]`).click();
    await expect(page.locator(`#${id}`)).toBeVisible();
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(botaoTema(page, TODOS[idioma])).toHaveAttribute("aria-pressed", "true");
    await expect(visiveis(page)).toHaveCount(TOTAL);
  });

  test(`${rota}: sumário e resumo levam às seções (âncoras existem e mostram o que dizem)`, async ({ page }) => {
    await page.goto(rota);
    const hrefs = await page.locator("nav#sumario a").evaluateAll((as) => as.map((a) => a.getAttribute("href") as string));
    expect(hrefs.length).toBeGreaterThan(10);
    for (const h of hrefs) await expect(page.locator(h), h).toHaveCount(1);
    const recentes = page.locator(".diario-numeros a").last();
    await recentes.click();
    const mes = (await recentes.getAttribute("href")) as string;
    await expect(page.locator(mes)).toBeInViewport();
    await expect(page.locator(`${mes} .diario-lista > li`)).toHaveCount(Number(await page.locator('[data-resumo="recentes"]').textContent()));
  });

  test(`${rota}: axe sem violação com um filtro aplicado`, async ({ page }) => {
    await page.goto(rota);
    await botaoTema(page, NOME_SGI[idioma]).click();
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  for (const t of TEMAS_VISUAIS) {
    test(`${rota}: 360 px, tema ${t}: 0 rolagem lateral, com e sem filtro`, async ({ page }) => {
      await fixarTema(page, t);
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(rota);
      await page.evaluate(() => document.fonts.ready);
      const largura = () => page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
      let m = await largura();
      expect(m.s, "sem filtro").toBeLessThanOrEqual(m.c);
      const fora = await page.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter((e) => (e as HTMLElement).offsetParent !== null && e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((e) => `${e.tagName}.${(e as HTMLElement).className}`)
          .slice(0, 5),
      );
      expect(fora).toEqual([]);
      if (process.env.S5_SCREENSHOTS === "1") {
        const dir = "D:/apps/.playwright-mcp/auditoria/pedro-r3/s5";
        mkdirSync(dir, { recursive: true });
        await page.screenshot({ path: join(dir, `diario-${idioma}-360-${t}-topo.png`) });
      }
      await botaoTema(page, NOME_SGI[idioma]).click();
      m = await largura();
      expect(m.s, "com filtro").toBeLessThanOrEqual(m.c);
      if (process.env.S5_SCREENSHOTS === "1") {
        await page.locator("[data-filtros]").scrollIntoViewIfNeeded();
        await page.screenshot({ path: `D:/apps/.playwright-mcp/auditoria/pedro-r3/s5/diario-${idioma}-360-${t}-filtro.png` });
      }
    });
  }
}

test("as provas das páginas EN abrem o diário EN; as PT, o diário PT", async ({ page }) => {
  for (const [rota, prefixo] of [
    ["/en/cv/", "/en/diario#pr-"],
    ["/en/stack/", "/en/diario#pr-"],
    ["/cv/", "/diario#pr-"],
  ] as const) {
    await page.goto(rota);
    const provas = page.locator(`main a[href*="diario#pr-"]`);
    expect(await provas.count(), rota).toBeGreaterThan(3);
    const hrefs = await provas.evaluateAll((as) => as.map((a) => a.getAttribute("href") as string));
    expect(hrefs.filter((h) => !h.startsWith(prefixo)), rota).toEqual([]);
  }
  await page.goto("/en/stack/");
  const primeira = page.locator('main a[href^="/en/diario#pr-"]').first();
  const href = (await primeira.getAttribute("href")) as string;
  await primeira.click();
  await expect(page).toHaveURL(/\/en\/diario\/?#pr-\d{3}$/);
  await expect(page.locator(`#${href.split("#")[1]}`)).toBeVisible();
});
