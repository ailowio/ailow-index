import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 3, sessão S4 (fala de 10/12, Q15 e Q16): no laboratório do case do n8n, cada fluxo abre AJUSTADO À TELA
 * (o desenho inteiro cabe na área visível do quadro, sem arrastar nem dar zoom), ao carregar e ao trocar de fluxo,
 * e o seletor dos fluxos fica colado ao quadro (logo acima, na mesma moldura). Medido no build de produção (L-0017).
 */
const ROTAS = ["/cases/agentes-ia-operacao/", "/en/cases/agentes-ia-operacao/"];
const TAMANHOS = [
  { width: 360, height: 800 },
  { width: 1280, height: 800 },
];
/** Distância máxima, em px, entre a base do seletor e o topo do quadro. */
const COLADO_PX = 24;

interface Medida {
  nos: number;
  /** Área visível do quadro (caixa de conteúdo da .tela, sem borda nem barra de rolagem). */
  area: { l: number; t: number; r: number; b: number };
  /** Caixa que envolve todos os nós (bloco + rótulo). */
  caixa: { l: number; t: number; r: number; b: number };
  /** Base do seletor até o topo do quadro, em px (negativo = o seletor invade o quadro). */
  vao: number;
}

function medir(page: Page, id: string): Promise<Medida> {
  return page.locator(`#${id}`).evaluate((painel) => {
    const tela = painel.querySelector(".tela") as HTMLElement;
    const r = tela.getBoundingClientRect();
    const l = r.left + tela.clientLeft;
    const t = r.top + tela.clientTop;
    const nos = [...painel.querySelectorAll(".canvas .no")].map((n) => n.getBoundingClientRect());
    const nav = (painel.closest("[data-laboratorio]") as HTMLElement).querySelector(".lab-abas") as HTMLElement;
    return {
      nos: nos.length,
      area: { l, t, r: l + tela.clientWidth, b: t + tela.clientHeight },
      caixa: {
        l: Math.min(...nos.map((n) => n.left)),
        t: Math.min(...nos.map((n) => n.top)),
        r: Math.max(...nos.map((n) => n.right)),
        b: Math.max(...nos.map((n) => n.bottom)),
      },
      vao: r.top - nav.getBoundingClientRect().bottom,
    };
  });
}

function cabe(m: Medida, rotulo: string) {
  expect(m.nos, `${rotulo}: nós`).toBeGreaterThan(0);
  expect(m.caixa.l, `${rotulo}: ponta esquerda`).toBeGreaterThanOrEqual(m.area.l - 1);
  expect(m.caixa.t, `${rotulo}: topo`).toBeGreaterThanOrEqual(m.area.t - 1);
  expect(m.caixa.r, `${rotulo}: ponta direita`).toBeLessThanOrEqual(m.area.r + 1);
  expect(m.caixa.b, `${rotulo}: base`).toBeLessThanOrEqual(m.area.b + 1);
}

for (const rota of ROTAS) {
  for (const tamanho of TAMANHOS) {
    test(`${rota} ${tamanho.width} px: todo fluxo abre inteiro no quadro, ao carregar e ao trocar, com o seletor colado`, async ({
      page,
    }) => {
      await page.setViewportSize(tamanho);
      await page.goto(rota, { waitUntil: "networkidle" });
      const abas = await page.locator(".lab-abas [data-aba]").evaluateAll((as) => as.map((a) => (a.getAttribute("href") ?? "").slice(1)));
      expect(abas.length).toBe(5);

      // Ao carregar: o fluxo da 1ª aba.
      const primeiro = await medir(page, abas[0]);
      cabe(primeiro, `${abas[0]} ao carregar`);
      expect(primeiro.vao, "seletor colado ao quadro").toBeGreaterThanOrEqual(0);
      expect(primeiro.vao, "seletor colado ao quadro").toBeLessThanOrEqual(COLADO_PX);

      // Ao trocar de fluxo: cada aba (inclusive os grandes, LINA com 70 nós e PCP com 45).
      for (const id of [...abas.slice(1), abas[0]]) {
        await page.locator(`.lab-abas [data-aba][href="#${id}"]`).click();
        await expect(page.locator(`#${id}`)).toBeVisible();
        const m = await medir(page, id);
        cabe(m, `${id} ao trocar`);
        expect(m.vao, `${id}: seletor colado ao quadro`).toBeGreaterThanOrEqual(0);
        expect(m.vao, `${id}: seletor colado ao quadro`).toBeLessThanOrEqual(COLADO_PX);
      }
    });
  }

  for (const tamanho of TAMANHOS) {
    test(`${rota} ${tamanho.width} px: entrar pelo endereço de um fluxo mostra o seletor e o fluxo inteiro juntos`, async ({ page }) => {
      await page.setViewportSize(tamanho);
      await page.goto(`${rota}#fluxo-lina-atendimento-whatsapp`, { waitUntil: "load" });
      await expect(page.locator(".lab-abas")).toBeInViewport({ ratio: 1 });
      await expect(page.locator("#fluxo-lina-atendimento-whatsapp .tela")).toBeInViewport({ ratio: 1 });
      cabe(await medir(page, "fluxo-lina-atendimento-whatsapp"), "entrada pelo endereço");
    });
  }

  // Corrida do CI do main (a750bd5): o Chrome pode refazer a rolagem nativa da âncora DEPOIS do `load` do script,
  // levando o painel ao topo e o seletor para fora da tela. Simula essa rolagem nativa de forma determinística: ela
  // também tem de parar no topo da moldura (scroll-margin do painel), com seletor e desenho juntos.
  for (const tamanho of TAMANHOS) {
    test(`${rota} ${tamanho.width} px: a rolagem nativa da âncora, mesmo depois do load, mostra o seletor junto do fluxo`, async ({
      page,
    }) => {
      await page.setViewportSize(tamanho);
      await page.goto(`${rota}#fluxo-lina-atendimento-whatsapp`, { waitUntil: "load" });
      await page.evaluate(() => {
        scrollTo(0, 0);
        document.getElementById("fluxo-lina-atendimento-whatsapp")?.scrollIntoView();
      });
      await expect(page.locator(".lab-abas")).toBeInViewport({ ratio: 1 });
      await expect(page.locator("#fluxo-lina-atendimento-whatsapp .tela")).toBeInViewport({ ratio: 1 });
    });
  }

  test(`${rota}: o zoom aproxima e "Ajustar à tela" volta ao fluxo inteiro`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${rota}#fluxo-lina-atendimento-whatsapp`, { waitUntil: "networkidle" });
    const painel = page.locator("#fluxo-lina-atendimento-whatsapp");
    const largura = () => painel.locator("svg.canvas").evaluate((s) => s.getBoundingClientRect().width);
    const antes = await largura();
    await painel.locator("[data-mais]").click();
    await painel.locator("[data-mais]").click();
    expect(await largura()).toBeGreaterThan(antes * 1.4);
    // Aproximado, as pontas saem da área (é para isso que serve o zoom).
    const perto = await medir(page, "fluxo-lina-atendimento-whatsapp");
    expect(perto.caixa.r).toBeGreaterThan(perto.area.r);
    await painel.locator("[data-ajustar]").click();
    cabe(await medir(page, "fluxo-lina-atendimento-whatsapp"), "depois de Ajustar à tela");
  });
}
