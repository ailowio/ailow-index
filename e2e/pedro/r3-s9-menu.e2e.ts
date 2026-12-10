import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 3, S9 (D-R3-S9-02, L-0015): o menu de ícones do topo ("faixa" das páginas internas e grade da home) nunca
 * quebra uma palavra. Em 360 px a faixa partia "TRAJETÓRIA" em "TRAJETÓRI / A". Medido no navegador, PT e EN,
 * 2 temas, em 320 e 360 px (e na largura do projeto): cada rótulo ocupa uma linha só e cabe na própria caixa, a
 * lista não rola por dentro e a página não rola para o lado. Canário: o coletor acusa um rótulo estreitado à força.
 */
const ROTAS = ["/", "/en/", "/cv/", "/en/cv/", "/trajetoria/", "/en/trajetoria/"] as const;
const TEMAS = ["escuro", "claro"] as const;

interface Medida {
  rotulos: Array<{ texto: string; linhas: number; sobra: number }>;
  lista: { sw: number; cw: number };
  pagina: { sw: number; cw: number };
}

async function medirMenu(page: Page): Promise<Medida> {
  return page.evaluate(() => {
    const nav = document.querySelector("nav.faixa-apps, nav.apps-grade");
    if (!nav) throw new Error("menu de apps ausente");
    const rotulos = [...nav.querySelectorAll<HTMLElement>(".app-rotulo")].map((e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      const linhas = new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
      return { texto: e.textContent ?? "", linhas, sobra: e.scrollWidth - e.clientWidth };
    });
    const ul = nav.querySelector("ul") as HTMLElement;
    return {
      rotulos,
      lista: { sw: ul.scrollWidth, cw: ul.clientWidth },
      pagina: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth },
    };
  });
}

function problemas(m: Medida): string[] {
  return [
    ...m.rotulos.filter((r) => r.linhas !== 1 || r.sobra > 0).map((r) => `"${r.texto}" em ${r.linhas} linhas (sobra ${r.sobra} px)`),
    ...(m.lista.sw > m.lista.cw ? [`lista rola por dentro: ${m.lista.sw} > ${m.lista.cw}`] : []),
    ...(m.pagina.sw > m.pagina.cw ? [`página rola para o lado: ${m.pagina.sw} > ${m.pagina.cw}`] : []),
  ];
}

for (const rota of ROTAS) {
  for (const tema of TEMAS) {
    test(`menu do topo sem palavra quebrada: ${rota} (${tema}) em 320, 360 e na largura do projeto`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("ailow-tema", t), tema);
      const largura = page.viewportSize()?.width ?? 390;
      for (const w of [320, 360, largura]) {
        await page.setViewportSize({ width: w, height: 800 });
        await page.goto(rota);
        const m = await medirMenu(page);
        expect(m.rotulos.length, `${rota} ${w}`).toBe(6);
        expect(problemas(m), `${rota} ${tema} ${w} px`).toEqual([]);
      }
    });
  }
}

test("canário: um rótulo estreitado à força é acusado pelo coletor", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/cv/");
  await page.addStyleTag({ content: ".faixa-apps .app-rotulo{inline-size:1.5rem!important;white-space:normal!important;overflow-wrap:anywhere!important}" });
  const m = await medirMenu(page);
  expect(problemas(m).length).toBeGreaterThan(0);
});
