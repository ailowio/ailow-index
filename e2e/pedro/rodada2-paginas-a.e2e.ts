import { expect, test } from "@playwright/test";

/**
 * Rodada 2, R3a (critério 9 e A09/P02): sem rolagem horizontal em 360 e 390 px nos 2 temas, foto do CV com dimensões
 * declaradas (sem CLS) e certificados visíveis. ESCRITO, ainda não rodado na sessão R3a (as portas 4329/4330 são da R3b).
 */
const ROTAS = ["/cv/", "/en/cv/", "/stack/", "/en/stack/", "/cv/fde/"];

for (const largura of [360, 390]) {
  for (const tema of ["escuro", "claro"]) {
    test(`sem rolagem horizontal em ${largura} px, tema ${tema}`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 800 });
      await page.addInitScript((t) => localStorage.setItem("ailow-tema", t), tema);
      for (const rota of ROTAS) {
        await page.goto(rota, { waitUntil: "networkidle" });
        const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(m.sw, `${rota} ${tema} ${largura}`).toBeLessThanOrEqual(m.cw);
      }
    });
  }
}

test("CV: foto com width/height e sem deslocamento, 10 certificados visíveis com o link do LinkedIn", async ({ page }) => {
  await page.goto("/cv/", { waitUntil: "networkidle" });
  const foto = page.locator("img.cv-foto");
  await expect(foto).toHaveAttribute("width", "480");
  await expect(foto).toHaveAttribute("height", "480");
  const caixa = await foto.boundingBox();
  expect(caixa?.width).toBeGreaterThan(40);
  expect(Math.abs((caixa?.width ?? 0) - (caixa?.height ?? 1))).toBeLessThanOrEqual(1);
  const certs = page.locator(".cv-certificado");
  await expect(certs).toHaveCount(10);
  await expect(certs.first()).toBeVisible();
  await expect(page.locator('.cv-prova a[href$="/details/certifications/"]')).toBeVisible();
});

// Rodada 3 (S2a, Q12): o Pedro pediu a foto no CV, página e PDF; no papel ela entra pequena, sem tabela
// (D-R3-S2a-05 em docs/pedro/DECISOES.md).
test("CV: impressão com a foto e sem tabela", async ({ page }) => {
  await page.goto("/cv/", { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("img.cv-foto")).toBeVisible();
  await expect(page.locator("article.cv table")).toHaveCount(0);
});

// R3-S8 (D-R3-S8-02): 7 grupos (Vídeo e mídia entrou); a contagem acompanha GRUPOS_STACK.
test("Stack: 7 grupos, índice com âncoras e cartões completos", async ({ page }) => {
  await page.goto("/stack/", { waitUntil: "networkidle" });
  await expect(page.locator(".stack-grupo")).toHaveCount(7);
  await expect(page.locator(".stack-indice a")).toHaveCount(7);
  for (const c of await page.locator(".stack-cartao").all()) {
    await expect(c.locator(".nivel")).toBeVisible();
    await expect(c.locator(".stack-prova")).toContainText(/Prova|Proof/);
  }
});
