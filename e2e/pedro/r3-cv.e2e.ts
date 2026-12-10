import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Rodada 3, sessão S2a (Q09 a Q12, Q20): o CV reescrito no build de verdade. A frase largada não sobra em lugar nenhum
 * do dist-pedro; toda prova de experiência abre (rota 200 e âncora do diário existente); formação, cursos e
 * certificados com a mesma contagem em PT e EN; foto nova na tela e no papel; nenhuma rolagem horizontal a 360 px.
 */
const ROTAS_CV = ["/cv/", "/en/cv/", ...["fde", "iiot", "produto", "automacao"].flatMap((f) => [`/cv/${f}/`, `/en/cv/${f}/`])];
const PAPEL = /tirad[oa] do papel|tirar do papel|tirar um SaaS do papel|SaaS off paper|take a SaaS off/i;

/** Todo HTML do dist-pedro (a mesma pasta que o servidor do E2E serve). */
function htmls(dir = join(import.meta.dirname, "..", "..", "dist-pedro")): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : n.endsWith(".html") ? [p] : [];
  });
}

test("Q11: 'problema tirado do papel' (e o equivalente EN) não aparece em nenhuma página do dist-pedro", () => {
  const arquivos = htmls();
  expect(arquivos.length).toBeGreaterThan(30);
  const achados = arquivos.filter((f) => PAPEL.test(readFileSync(f, "utf8")));
  expect(achados).toEqual([]);
  // Canário: a regra pega o texto antigo do CV.
  expect(PAPEL.test("tirar do papel um SaaS com um cliente")).toBe(true);
});

for (const rota of ["/cv/", "/en/cv/"]) {
  test(`Q11: ${rota} toda prova de experiência abre (rota 200; âncora do diário existe)`, async ({ page, request }) => {
    await page.goto(rota);
    const hrefs = await page.locator("article.cv .cv-item .cv-case a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    const itens = await page.locator("article.cv .cv-item").count();
    expect(itens).toBe(11);
    expect(hrefs.length).toBeGreaterThanOrEqual(itens * 2);
    const ancoras = new Map<string, string>();
    for (const href of new Set(hrefs)) {
      if (href.startsWith("https://")) continue;
      const [caminho, ancora] = href.split("#");
      const r = await request.get(caminho as string);
      expect(r.status(), href).toBe(200);
      if (ancora) {
        if (!ancoras.has(caminho as string)) ancoras.set(caminho as string, await r.text());
        expect(ancoras.get(caminho as string), href).toContain(`id="${ancora}"`);
      }
    }
  });
}

test("Q20: formação, cursos e certificados com a mesma contagem em PT e EN (10 certificados + cursos + formação)", async ({ page }) => {
  const contar = async (rota: string) => {
    await page.goto(rota);
    return {
      formacao: await page.locator("article.cv .cv-formacao-item").count(),
      cursos: await page.locator("article.cv .cv-curso").count(),
      certificados: await page.locator("article.cv .cv-certificado").count(),
    };
  };
  const pt = await contar("/cv/");
  const en = await contar("/en/cv/");
  expect(pt.certificados).toBe(10);
  expect(pt.cursos).toBeGreaterThanOrEqual(5);
  expect(pt.formacao).toBeGreaterThanOrEqual(3);
  expect(en).toEqual(pt);
});

test("Q10: a página do CV abre na ordem do contratante, com os números do topo", async ({ page }) => {
  await page.goto("/cv/");
  expect(await page.locator("article.cv .cv-secao").evaluateAll((els) => els.map((e) => e.getAttribute("data-secao")))).toEqual([
    "resumo",
    "experiencia",
    "competencias",
    "formacao",
  ]);
  await expect(page.locator("article.cv .cv-numero-cartao")).toHaveCount(6);
  await expect(page.locator("article.cv .cv-cargo-contexto").first()).toContainText("nasceu de uma necessidade da Copel");
});

test("Q12: foto nova na tela (WebP 480) e no papel (JPEG do <source media=print>)", async ({ page }) => {
  await page.goto("/cv/", { waitUntil: "networkidle" });
  const foto = page.locator("img.cv-foto");
  await expect(foto).toHaveAttribute("src", "/pedro-foto/pedro-cv-480.webp");
  expect(await foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(480);
  await page.emulateMedia({ media: "print" });
  await expect(foto).toBeVisible();
  await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.currentSrc)).toMatch(/\/pedro-foto\/pedro-cv-240\.jpg$/);
});

for (const tema of ["escuro", "claro"]) {
  test(`critério 6: nenhuma rolagem horizontal a 360 px nas rotas de CV (PT/EN, base e variantes), tema ${tema}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript((t) => localStorage.setItem("ailow-tema", t), tema);
    for (const rota of ROTAS_CV) {
      await page.goto(rota, { waitUntil: "networkidle" });
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      expect(m.sw, `${rota} ${tema}`).toBeLessThanOrEqual(m.cw);
      // Nenhum cartão de número nem item de experiência passa da coluna.
      const fora = await page.locator("article.cv .cv-numero-cartao, article.cv .cv-item, article.cv .cv-certificado").evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5).length,
      );
      expect(fora, `${rota} ${tema}`).toBe(0);
    }
  });
}
