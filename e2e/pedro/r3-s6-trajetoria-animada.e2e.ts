import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 3, sessão S6 (Q26): animações da /trajetoria. Critérios medidos no navegador (L-0013):
 * (a) com prefers-reduced-motion: reduce, nenhuma animação ou transição roda na seção dos marcos e tudo está visível;
 * (b) sem reduced-motion, os marcos de fora da tela começam escondidos e acabam visíveis (opacity 1) depois da
 *     rolagem, a linha se desenha com a rolagem e chega ao fim;
 * (c) sem JavaScript, todo o conteúdo aparece.
 * Mais: o marco mais recente tem destaque, os números com prova têm realce e o teclado nunca cai num marco escondido.
 * Cada coletor tem canário (L-0006).
 */
const ROTAS = [
  ["/trajetoria/", "Mais recente"],
  ["/en/trajetoria/", "Latest"],
] as const;

/** Animações e transições (CSS ou Web Animations) vivas dentro da seção dos marcos, inclusive em pseudo-elementos. */
async function animacoesNaSecao(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const secao = document.querySelector(".secao-marcos");
    if (!secao) return ["sem .secao-marcos"];
    return document
      .getAnimations()
      .filter((a) => {
        const alvo = (a.effect as KeyframeEffect | null)?.target;
        return !!alvo && secao.contains(alvo);
      })
      .map((a) => {
        const nome = "animationName" in a ? (a as CSSAnimation).animationName : "transitionProperty" in a ? (a as CSSTransition).transitionProperty : "waapi";
        return `${nome} (${a.playState})`;
      });
  });
}

/** Nomes de animação CSS declarados em qualquer elemento da seção (e nos ::before/::after). */
async function animacoesDeclaradas(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const secao = document.querySelector(".secao-marcos");
    if (!secao) return ["sem .secao-marcos"];
    const saida: string[] = [];
    for (const el of [secao, ...secao.querySelectorAll("*")]) {
      for (const pseudo of [null, "::before", "::after"]) {
        const nome = getComputedStyle(el, pseudo).animationName;
        if (nome !== "none") saida.push(`${el.className || el.tagName}${pseudo ?? ""}: ${nome}`);
      }
    }
    return saida;
  });
}

/** Marcos que não estão totalmente visíveis e no lugar (opacity 1, sem transform). */
async function marcosEscondidos(page: Page): Promise<string[]> {
  return page.locator("ol.marcos > li").evaluateAll((els) =>
    els.flatMap((e, i) => {
      const c = getComputedStyle(e);
      return c.opacity === "1" && c.transform === "none" && c.visibility === "visible" ? [] : [`#${i} opacity ${c.opacity} transform ${c.transform}`];
    }),
  );
}

async function rolarPorTodosOsMarcos(page: Page) {
  const itens = page.locator("ol.marcos > li");
  const n = await itens.count();
  for (let i = 0; i < n; i++) {
    await itens.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(40);
  }
}

/** Escala vertical do traço que se desenha (::after da lista); 1 sem transform. */
const escalaDaLinha = (page: Page) =>
  page.locator("ol.marcos").evaluate((e) => {
    const t = getComputedStyle(e, "::after").transform;
    if (!t || t === "none") return getComputedStyle(e, "::after").content === "none" ? -1 : 1;
    return new DOMMatrixReadOnly(t).d;
  });

test.describe("(a) com prefers-reduced-motion: reduce", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const [rota] of ROTAS) {
    test(`${rota}: nenhuma animação nem transição na seção, nada escondido, antes e depois de rolar`, async ({ page }) => {
      await page.goto(rota, { waitUntil: "networkidle" });
      expect(await animacoesDeclaradas(page)).toEqual([]);
      expect(await marcosEscondidos(page)).toEqual([]);
      await rolarPorTodosOsMarcos(page);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await animacoesNaSecao(page)).toEqual([]);
      expect(await animacoesDeclaradas(page)).toEqual([]);
      expect(await marcosEscondidos(page)).toEqual([]);
      await expect(page.locator("ol.marcos")).not.toHaveClass(/\banima\b/);
    });
  }

  test("canário: os coletores pegam uma transição plantada e um marco escondido", async ({ page }) => {
    await page.goto("/trajetoria/", { waitUntil: "networkidle" });
    await page.addStyleTag({ content: ".marco{transition:opacity 5s linear}.marco:last-child{opacity:0}" });
    await page.locator("ol.marcos > li").first().evaluate((e) => {
      (e as HTMLElement).style.opacity = "0.5";
    });
    expect((await animacoesNaSecao(page)).length).toBeGreaterThan(0);
    expect((await marcosEscondidos(page)).length).toBeGreaterThan(0);
    await page.addStyleTag({ content: "@keyframes canario{to{opacity:.9}}.marco-ano{animation:canario 9s}" });
    expect((await animacoesDeclaradas(page)).length).toBeGreaterThan(0);
  });
});

test.describe("(b) sem reduced-motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  for (const [rota] of ROTAS) {
    test(`${rota}: os marcos de baixo entram com a rolagem, acabam todos visíveis e a linha se desenha até o fim`, async ({ page }) => {
      await page.goto(rota, { waitUntil: "networkidle" });
      await expect(page.locator("ol.marcos")).toHaveClass(/\banima\b/);
      // O último marco está fora da tela no carregamento: começa escondido (a entrada é de verdade).
      const ultimo = page.locator("ol.marcos > li").last();
      expect(await ultimo.evaluate((e) => getComputedStyle(e).opacity)).toBe("0");
      // Nada escondido dentro da 1ª dobra (o que já está na tela não pisca nem some).
      const escondidosNaDobra = await page.locator("ol.marcos > li").evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().top < innerHeight && getComputedStyle(e).opacity !== "1").length,
      );
      expect(escondidosNaDobra).toBe(0);
      // A linha cheia é ligada à rolagem: no topo ela ainda não chegou ao fim.
      const noTopo = await escalaDaLinha(page);
      expect(noTopo).toBeLessThan(0.9);

      await rolarPorTodosOsMarcos(page);
      await expect.poll(() => marcosEscondidos(page), { timeout: 5000 }).toEqual([]);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect.poll(() => escalaDaLinha(page), { timeout: 3000 }).toBeGreaterThan(0.99);
    });
  }

  /**
   * 2026-12-16, CI do PR 62 (/en/trajetoria/ em 1440 px): um marco na 1ª dobra ficou com opacidade 0. O script decide
   * "está na tela" no momento em que roda; se a fonte chega depois, o layout muda e um marco sobe para a faixa dos
   * últimos 8% da janela (a margem do IntersectionObserver): visível no lugar, transparente e sem callback.
   * Medido aqui: com a fonte atrasada, o 1º marco está ~26 px mais baixo quando o script roda do que depois da troca.
   * Como a altura da janela também mexe no layout (em degraus), o teste reproduz o deslocamento de forma determinística:
   * um espaçador sobre a lista existe quando o script roda e encolhe depois do `load` (como a troca de fonte), deixando o
   * 1º marco abaixo da dobra no script e, no fim, dentro da janela na faixa de baixo. As pré-condições são conferidas.
   */
  for (const [rota] of ROTAS) {
    test(`${rota}: layout que muda depois do script (troca de fonte) não deixa marco escondido na 1ª dobra`, async ({ browser }, info) => {
      // Sem service worker: o do PWA serviria a 2ª visita por fora do page.route.
      const { baseURL, viewport } = info.project.use;
      const ctx = await browser.newContext({ baseURL, viewport, reducedMotion: "no-preference", serviceWorkers: "block" });
      const page = await ctx.newPage();
      await page.goto(rota, { waitUntil: "networkidle" });
      const { topo, altura } = await page
        .locator("ol.marcos > li")
        .first()
        .evaluate((e) => ({ topo: e.getBoundingClientRect().top, altura: innerHeight }));
      const fim = Math.round(altura * 0.96 - topo); // espaçador final: 1º marco a 96% da altura (faixa dos 8%)
      const inicio = fim + Math.round(altura * 0.25); // no script: 1º marco abaixo da dobra
      // O espaçador entra no <head> da resposta (já existe quando o script da página roda).
      await page.route(
        (u) => u.pathname === rota,
        async (route) => {
          const resp = await route.fetch();
          const html = (await resp.text()).replace("</head>", `<style id="espacador">ol.marcos.linha-tempo{margin-top:${inicio}px!important}</style></head>`);
          await route.fulfill({ response: resp, body: html });
        },
      );
      await page.addInitScript((fim) => {
        const w = window as unknown as { __topoNoScript?: number };
        new MutationObserver(() => {
          const l = document.querySelector(".linha-tempo");
          if (l?.classList.contains("anima") && w.__topoNoScript === undefined)
            w.__topoNoScript = (l.querySelector(".marco") as HTMLElement).getBoundingClientRect().top;
        }).observe(document, { subtree: true, attributes: true, attributeFilter: ["class"] });
        addEventListener("load", () =>
          setTimeout(() => {
            const st = document.getElementById("espacador");
            if (st) st.textContent = `ol.marcos.linha-tempo{margin-top:${fim}px!important}`;
          }, 200),
        );
      }, fim);
      await page.goto(rota, { waitUntil: "networkidle" });
      await page.waitForTimeout(1200);
      const r = await page.evaluate(() => ({
        noScript: (window as unknown as { __topoNoScript?: number }).__topoNoScript,
        topo: (document.querySelector("ol.marcos > li") as HTMLElement).getBoundingClientRect().top,
        altura: innerHeight,
      }));
      // Pré-condições: o caso aconteceu de fato.
      expect(r.noScript, "no script, o 1º marco devia estar abaixo da dobra").toBeGreaterThanOrEqual(r.altura);
      expect(r.topo, "no fim, o 1º marco devia estar dentro da janela").toBeLessThan(r.altura);
      expect(r.topo, "no fim, o 1º marco devia estar na faixa de baixo (8%)").toBeGreaterThanOrEqual(r.altura * 0.92);
      const escondidos = await page.locator("ol.marcos > li").evaluateAll((els) =>
        els.flatMap((e, j) => (e.getBoundingClientRect().top < innerHeight && getComputedStyle(e).opacity !== "1" ? [`#${j} opacity ${getComputedStyle(e).opacity}`] : [])),
      );
      await ctx.close();
      expect(escondidos).toEqual([]);
    });
  }

  /**
   * 2026-12-16, CI do main depois do PR 63: o mesmo teste da 1ª dobra reprovou de novo. Com o observer sem margem, o
   * marco que a troca de fonte traz para dentro da tela aparece, mas esmaecendo 700 ms: o que está na tela pisca.
   * Aqui o deslocamento acontece no instante em que a fonte é liberada (espaçador que encolhe junto com a resposta do
   * .woff2) e a 1ª dobra é conferida assim que as fontes ficam prontas, sem esperar transição.
   */
  for (const [rota] of ROTAS) {
    test(`${rota}: o que está na tela quando a fonte chega aparece sem esmaecer`, async ({ browser }, info) => {
      const { baseURL, viewport } = info.project.use;
      const ctx = await browser.newContext({ baseURL, viewport, reducedMotion: "no-preference", serviceWorkers: "block" });
      const page = await ctx.newPage();
      await page.goto(rota, { waitUntil: "networkidle" });
      const { topo, altura } = await page
        .locator("ol.marcos > li")
        .first()
        .evaluate((e) => ({ topo: e.getBoundingClientRect().top, altura: innerHeight }));
      const inicio = Math.round(altura - topo + altura * 0.2); // antes da fonte: 1º marco abaixo da dobra
      await page.route(
        (u) => u.pathname === rota,
        async (route) => {
          const resp = await route.fetch();
          const html = (await resp.text()).replace("</head>", `<style id="espacador">ol.marcos.linha-tempo{margin-top:${inicio}px!important}</style></head>`);
          await route.fulfill({ response: resp, body: html });
        },
      );
      let encolheu = false;
      await page.route(/\.woff2(\?|$)/, async (r) => {
        await new Promise((ok) => setTimeout(ok, 1000));
        if (!encolheu) {
          encolheu = true;
          // A troca de fonte: o layout muda no momento em que a fonte chega.
          await page.evaluate(() => {
            const st = document.getElementById("espacador");
            if (st) st.textContent = "";
          });
        }
        await r.continue();
      });
      await page.addInitScript(() => {
        addEventListener("DOMContentLoaded", () => {
          const m = document.querySelector("ol.marcos > li");
          (window as unknown as { __topoAntesDaFonte?: number }).__topoAntesDaFonte = m?.getBoundingClientRect().top;
        });
      });
      await page.goto(rota, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const r = await page.evaluate(() => ({
        antes: (window as unknown as { __topoAntesDaFonte?: number }).__topoAntesDaFonte,
        topo: (document.querySelector("ol.marcos > li") as HTMLElement).getBoundingClientRect().top,
        altura: innerHeight,
        anima: !!document.querySelector("ol.marcos.anima"),
      }));
      const escondidos = await page.locator("ol.marcos > li").evaluateAll((els) =>
        els.flatMap((e, j) => (e.getBoundingClientRect().top < innerHeight && getComputedStyle(e).opacity !== "1" ? [`#${j} opacity ${getComputedStyle(e).opacity}`] : [])),
      );
      await ctx.close();
      // Pré-condições: antes da fonte o 1º marco estava abaixo da dobra; depois, dentro da janela; animação ligada.
      expect(encolheu, "a fonte devia ter sido atrasada").toBe(true);
      expect(r.antes, "antes da fonte, o 1º marco devia estar abaixo da dobra").toBeGreaterThanOrEqual(r.altura);
      expect(r.topo, "depois da fonte, o 1º marco devia estar dentro da janela").toBeLessThan(r.altura);
      expect(r.anima).toBe(true);
      expect(escondidos).toEqual([]);
    });
  }

  test("teclado: o foco num marco ainda escondido mostra o marco na hora", async ({ page }) => {
    await page.goto("/trajetoria/", { waitUntil: "networkidle" });
    // Sem rolar (o foco programático com preventScroll não dispara o IntersectionObserver).
    const r = await page.evaluate(() => {
      const marcos = [...document.querySelectorAll<HTMLElement>("ol.marcos > li:not(.visto)")].filter((m) => m.querySelector("a"));
      const m = marcos.at(-1);
      if (!m) return { antes: "sem marco", depois: "" };
      const antes = getComputedStyle(m).opacity;
      (m.querySelector("a") as HTMLElement).focus({ preventScroll: true });
      return { antes, depois: getComputedStyle(m).opacity };
    });
    expect(r).toEqual({ antes: "0", depois: "1" });
  });
});

test.describe("(c) sem JavaScript", () => {
  test.use({ javaScriptEnabled: false, contextOptions: { reducedMotion: "no-preference" } });

  for (const [rota, selo] of ROTAS) {
    test(`${rota}: todos os marcos visíveis sem rolar, com o destaque do mais recente`, async ({ page }) => {
      await page.goto(rota);
      await expect(page.locator("ol.marcos")).not.toHaveClass(/\banima\b/);
      expect(await marcosEscondidos(page)).toEqual([]);
      const itens = page.locator("ol.marcos > li");
      await expect(itens.last().locator("h3")).toBeVisible();
      await expect(itens.last()).toContainText(selo);
    });
  }
});

test.describe("destaque do mais recente e realce dos números", () => {
  for (const [rota, selo] of ROTAS) {
    test(`${rota}: um só marco recente (a maior data), com selo; números com prova realçados`, async ({ page }) => {
      await page.goto(rota);
      const recentes = page.locator("ol.marcos > li.marco-recente");
      await expect(recentes).toHaveCount(1);
      const datas = await page.locator("ol.marcos > li time[datetime]").evaluateAll((els) => els.map((e) => e.getAttribute("datetime") ?? ""));
      const maior = [...datas].sort().at(-1);
      await expect(recentes.locator("time")).toHaveAttribute("datetime", maior as string);
      await expect(recentes.locator(".marco-selo")).toHaveText(selo);
      // Realce: pelo menos 4 quantidades (20, 111, 27, 48), só dígitos, na cor de dado.
      const nums = page.locator("ol.marcos .marco-num");
      expect(await nums.count()).toBeGreaterThanOrEqual(4);
      for (const t of await nums.allTextContents()) expect(t).toMatch(/^\d+$/);
    });
  }
});
