import { type Page, expect, test } from "@playwright/test";
import { carregarFluxos } from "../src/fluxos/carregar";

/**
 * Rodada 3, S9 (D-R3-S9-06; pendência 1 da S4): ajustado à tela, o desenho nunca passa do tamanho nativo. Um fluxo
 * pequeno (Transcritor, 888 px) era ampliado ~1,4x em 1280 px e ~1,6x em 1440, com rótulos maiores que o texto da
 * página. Agora a escala é no máximo 1:1 e o desenho fica centrado no quadro; os fluxos grandes continuam
 * encolhendo para caber (a regra da S4 segue no r3-explorador-ajustado.e2e.ts).
 */
async function medir(page: Page) {
  return page.locator(".explorador").evaluate((r) => {
    const tela = r.querySelector(".tela") as HTMLElement;
    const s = r.querySelector("svg.canvas") as SVGSVGElement;
    const bt = tela.getBoundingClientRect();
    const bs = s.getBoundingClientRect();
    return {
      escala: s.clientWidth / Number(s.getAttribute("width")),
      larguraNativa: Number(s.getAttribute("width")),
      quadro: tela.clientWidth,
      esquerda: bs.left - (bt.left + tela.clientLeft),
      direita: bt.left + tela.clientLeft + tela.clientWidth - bs.right,
    };
  });
}

for (const f of carregarFluxos()) {
  test(`/explorar/${f.slug}: ajustado à tela, nunca maior que 1:1 e centrado (largura do projeto e 1440)`, async ({ page }) => {
    const largura = page.viewportSize()?.width ?? 1280;
    for (const w of [largura, 1440]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(`/explorar/${f.slug}`);
      const m = await medir(page);
      expect(m.escala, `${w} px`).toBeLessThanOrEqual(1.005);
      // Centrado: as sobras dos dois lados iguais (±2 px).
      expect(Math.abs(m.esquerda - m.direita), `${w} px`).toBeLessThanOrEqual(2);
      // O que cabe inteiro na largura ocupa a largura nativa; o que não cabe ocupa o quadro (ajuste da S4).
      if (m.larguraNativa <= m.quadro) expect(m.escala, `${w} px`).toBeGreaterThan(0.99);
    }
  });
}

test("o zoom continua: '+' passa de 1:1 num fluxo pequeno e 'Ajustar à tela' volta a 1:1", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/explorar/transcritor-de-audio");
  await page.locator("[data-mais]").click();
  expect((await medir(page)).escala).toBeGreaterThan(1.2);
  await page.locator("[data-ajustar]").click();
  expect((await medir(page)).escala).toBeCloseTo(1, 2);
});
