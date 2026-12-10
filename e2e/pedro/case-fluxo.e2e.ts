import { expect, test } from "@playwright/test";

/**
 * Case 02 em formato fluxo (2026-12-09, áudio "Relato Case 02 n8n"): a história como um fluxo de nós que levam aos
 * capítulos, o print da VPS como documento e o laboratório com os fluxos reais do ailow.com.br, um por aba.
 * Axe, console e terceiros desta rota ficam no pedro.e2e.ts (que cobre toda página do dist-pedro).
 */
const ROTAS = ["/cases/agentes-ia-operacao/", "/en/cases/agentes-ia-operacao/"];

for (const rota of ROTAS) {
  test(`${rota}: cada nó da história leva a um capítulo que existe`, async ({ page }) => {
    await page.goto(rota, { waitUntil: "networkidle" });
    const nos = page.locator(".fluxo-case .etapa a");
    await expect(nos).toHaveCount(11);
    const alvos = await nos.evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    for (const alvo of alvos) {
      expect(alvo, "nó sem link").toMatch(/^#.+/);
      await expect(page.locator(`h2${alvo}`), alvo).toHaveCount(1);
    }
    await nos.nth(5).click();
    await expect(page).toHaveURL(new RegExp(`${alvos[5]}$`));
    await expect(page.locator(`h2${alvos[5]}`)).toBeInViewport();
  });

  test(`${rota}: o documento da VPS carrega com dimensões declaradas`, async ({ page }) => {
    await page.goto(rota, { waitUntil: "networkidle" });
    const img = page.locator(".documento-case img");
    await expect(img).toHaveAttribute("width", "525");
    await expect(img).toHaveAttribute("height", "202");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(525);
  });

  test(`${rota}: laboratório abre um fluxo por vez, troca pela aba e pelo link do capítulo`, async ({ page }) => {
    await page.goto(rota, { waitUntil: "networkidle" });
    const visiveis = () =>
      page.locator(".lab-painel").evaluateAll((ps) => ps.filter((p) => getComputedStyle(p).display !== "none").map((p) => p.id));
    await expect(page.locator(".lab-painel")).toHaveCount(5);
    expect(await visiveis()).toEqual(["fluxo-pcp-no-asana"]);

    // S9 (D-R3-S9-09): a troca acontece no `hashchange`, depois do clique; `expect.poll` espera por ela (mesma
    // expectação). Lido uma vez só, o teste reprovava ~1 em 5 rodadas com a máquina carregada.
    await page.locator('[data-aba][href="#fluxo-transcritor-de-audio"]').click();
    await expect.poll(visiveis).toEqual(["fluxo-transcritor-de-audio"]);
    await expect(page.locator('[data-aba][href="#fluxo-transcritor-de-audio"]')).toHaveAttribute("aria-current", "true");
    await expect(page.locator('[data-aba][aria-current="true"]')).toHaveCount(1);

    // O link no capítulo da LINA abre a aba dela e rola até ela.
    await page.locator('.corpo-capitulos a[href="#fluxo-lina-atendimento-whatsapp"]').click();
    await expect.poll(visiveis).toEqual(["fluxo-lina-atendimento-whatsapp"]);
    await expect(page.locator("#fluxo-lina-atendimento-whatsapp h3").first()).toBeInViewport();

    // Tocar num bloco do explorador aberto mostra o que ele faz; Esc fecha.
    const painel = page.locator("#fluxo-lina-atendimento-whatsapp .painel-no");
    await page.locator("#fluxo-lina-atendimento-whatsapp .no").first().click();
    await expect(painel).toBeVisible();
    await expect(painel.locator(".oqf")).not.toBeEmpty();
    await page.keyboard.press("Escape");
    await expect(painel).toBeHidden();
  });

  test(`${rota}: entrar com o endereço de um fluxo abre a aba dele`, async ({ page }) => {
    await page.goto(`${rota}#fluxo-agente-producao-teares`, { waitUntil: "networkidle" });
    await expect(page.locator("#fluxo-agente-producao-teares")).toBeVisible();
    await expect(page.locator("#fluxo-pcp-no-asana")).toBeHidden();
  });

  for (const largura of [360, 390]) {
    for (const tema of ["escuro", "claro"]) {
      test(`${rota}: sem rolagem horizontal em ${largura} px, tema ${tema}, nem fora do canvas`, async ({ page }) => {
        await page.setViewportSize({ width: largura, height: 800 });
        await page.addInitScript((t) => localStorage.setItem("ailow-tema", t), tema);
        await page.goto(rota, { waitUntil: "networkidle" });
        const m = await page.evaluate(() => {
          const cw = document.documentElement.clientWidth;
          const fora = [...document.querySelectorAll(".fluxo-historia *, .laboratorio *, .documento-case *")]
            .filter((e) => !e.closest(".tela") && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > cw + 1)
            .map((e) => e.className || e.tagName);
          return { sw: document.documentElement.scrollWidth, cw, fora };
        });
        expect(m.sw).toBeLessThanOrEqual(m.cw);
        expect(m.fora).toEqual([]);
      });
    }
  }
}

test("/cases/: a lista segue a ordem cronológica (gestão, n8n, SGI, Pulse, Cloud)", async ({ page }) => {
  await page.goto("/cases/", { waitUntil: "networkidle" });
  const hrefs = await page.locator(".lista-cards h2 a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual([
    "/cases/gestao-aquisicao-relayout/",
    "/cases/agentes-ia-operacao/",
    "/cases/sgi-financeiro-nfe-conciliacao/",
    "/cases/pulse-iot-industrial/",
    "/cases/ailow-cloud-saas/",
  ]);
});
