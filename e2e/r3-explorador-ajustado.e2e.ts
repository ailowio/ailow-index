import { expect, test } from "@playwright/test";
import { carregarFluxos } from "../src/fluxos/carregar";

/**
 * Rodada 3, sessão S4 (Q15): o Explorador é o mesmo componente no ailow.com.br e no case do n8n do pedro.ailow;
 * aqui também cada fluxo abre ajustado à tela: todos os nós dentro da área visível do quadro, sem arrastar.
 */
for (const f of carregarFluxos()) {
  test(`/explorar/${f.slug}: abre com o fluxo inteiro dentro do quadro`, async ({ page }) => {
    await page.goto(`/explorar/${f.slug}`);
    const m = await page.locator(".explorador").evaluate((r) => {
      const tela = r.querySelector(".tela") as HTMLElement;
      const b = tela.getBoundingClientRect();
      const l = b.left + tela.clientLeft;
      const t = b.top + tela.clientTop;
      const nos = [...r.querySelectorAll(".canvas .no")].map((n) => n.getBoundingClientRect());
      return {
        area: { l, t, r: l + tela.clientWidth, b: t + tela.clientHeight },
        caixa: {
          l: Math.min(...nos.map((n) => n.left)),
          t: Math.min(...nos.map((n) => n.top)),
          r: Math.max(...nos.map((n) => n.right)),
          b: Math.max(...nos.map((n) => n.bottom)),
        },
      };
    });
    expect(m.caixa.l).toBeGreaterThanOrEqual(m.area.l - 1);
    expect(m.caixa.t).toBeGreaterThanOrEqual(m.area.t - 1);
    expect(m.caixa.r).toBeLessThanOrEqual(m.area.r + 1);
    expect(m.caixa.b).toBeLessThanOrEqual(m.area.b + 1);
  });
}
