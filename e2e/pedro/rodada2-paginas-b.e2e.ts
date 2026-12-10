import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 2, sessão R3b (trajetória, mídia, diário EN e quadro de vídeo da home). Critérios medidos no navegador
 * (L-0013): razão do quadro, itens da linha do tempo, vídeos locais sem byte antes do toque, zero terceiros e
 * ausência de rolagem lateral em 360 e 390 nos 2 temas.
 */
const RAIZ = join(import.meta.dirname, "..", "..");
const TEMAS = ["escuro", "claro"] as const;
const ROTAS = ["/", "/en/", "/trajetoria/", "/en/trajetoria/", "/midia/", "/en/midia/", "/diario/", "/en/diario/"];

const marcosDe = (idioma: "pt" | "en") =>
  (readFileSync(join(RAIZ, "content", "pedro", `trajetoria.${idioma}.md`), "utf8").match(/^ {2}- data: /gm) ?? []).length;

async function fixarTema(page: Page, t: (typeof TEMAS)[number]) {
  await page.addInitScript((x) => {
    try {
      localStorage.setItem("ailow-tema", x);
    } catch {}
  }, t);
}

// Rodada 3 (Q06, D-R3-S3-02): a exceção D-R04 acabou. O quadro deixou de ser a foto com selo de play decorativo e
// virou o <video> da apresentação A03, com o pôster próprio. A regra equivalente: 16:9 de verdade no próprio vídeo,
// largura da coluna, razão vinda do CSS (sem CLS), pôster local cobrindo o quadro, rótulo (título e duração) dentro
// do quadro e nenhum selo de play falso.
test("home PT e EN: vídeo 16:9 de verdade, pôster local cobrindo o quadro, rótulo sobre ele e nenhum selo de play falso", async ({ page }) => {
  const largura = page.viewportSize()?.width ?? 0;
  for (const [rota, rotulo] of [["/", "Apresentação"], ["/en/", "Introduction"]] as const) {
    await page.goto(rota);
    const quadro = page.locator(".quadro-video video");
    await expect(quadro, rota).toHaveCount(1);
    const q = (await quadro.boundingBox()) as { x: number; y: number; width: number; height: number };
    expect(Math.abs(q.width / q.height - 16 / 9), rota).toBeLessThan(0.02);
    // Largura da coluna = largura do <main> menos o padding horizontal.
    const coluna = await page.locator("main").evaluate((m) => {
      const c = getComputedStyle(m);
      return m.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    });
    expect(q.width, rota).toBeGreaterThanOrEqual(0.9 * Math.min(coluna, 768));
    if (largura >= 768) {
      expect(q.width, rota).toBeLessThanOrEqual(769);
      expect(q.width, rota).toBeGreaterThanOrEqual(700);
    }
    // Sem CLS: a razão vem do CSS (e do width/height declarados), não do pôster.
    expect(await quadro.evaluate((e) => getComputedStyle(e).aspectRatio), rota).toBe("16 / 9");
    // O pôster é local e o próprio vídeo ocupa o quadro inteiro.
    expect(await quadro.getAttribute("poster"), rota).toMatch(/^\/midia-longa\/[a-z0-9-]+\/poster\.webp$/);
    const moldura = (await page.locator(".quadro-video").boundingBox()) as { width: number; height: number };
    expect(q.width, rota).toBeGreaterThanOrEqual(moldura.width * 0.95);
    // Rótulo dentro do quadro; nenhum selo de play decorativo (o player tem o seu).
    const cap = (await page.locator(".quadro-video figcaption").boundingBox()) as { x: number; y: number; width: number; height: number };
    await expect(page.locator(".quadro-video figcaption"), rota).toContainText(rotulo);
    expect(cap.y, rota).toBeGreaterThanOrEqual(q.y - 1);
    expect(cap.y + cap.height, rota).toBeLessThanOrEqual(q.y + q.height + 1);
    expect(cap.x + cap.width, rota).toBeLessThanOrEqual(q.x + q.width + 1);
    await expect(page.locator(".quadro-play"), rota).toHaveCount(0);
    await expect(page.locator("video"), rota).toHaveCount(1);
  }
});

test("trajetória PT e EN: um item por marco, com data visível, ano em destaque e link ou rótulo de prova", async ({ page }) => {
  for (const [rota, idioma] of [["/trajetoria/", "pt"], ["/en/trajetoria/", "en"]] as const) {
    await page.goto(rota);
    const itens = page.locator("ol.marcos > li");
    await expect(itens, rota).toHaveCount(marcosDe(idioma));
    expect(marcosDe(idioma)).toBeGreaterThanOrEqual(10);
    const n = await itens.count();
    for (let i = 0; i < n; i++) {
      const it = itens.nth(i);
      await expect(it.locator("time[datetime]"), `${rota} #${i}`).toBeVisible();
      await expect(it.locator(".marco-ano"), `${rota} #${i}`).toHaveText(/^\d{4}$/);
      await expect(it.locator("h3"), `${rota} #${i}`).not.toHaveText("");
      await expect(it.locator(".ev-prova"), `${rota} #${i}`).toBeVisible();
    }
    // O marco é um marcador no trilho (pseudo-elemento com tamanho), e o trilho existe.
    const marcador = await itens.first().evaluate((e) => getComputedStyle(e, "::before").width);
    expect(parseFloat(marcador), rota).toBeGreaterThan(8);
  }
  await page.goto("/trajetoria/");
  await expect(page.locator("ol.marcos > li", { hasText: "MBA em Gestão Empresarial" })).toContainText("fev/2024–abr/2025");
});

test("trajetória: sem JavaScript próprio e o movimento some com prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/trajetoria/");
  const animados = await page.locator("ol.marcos > li").evaluateAll((els) =>
    els.flatMap((e) => [getComputedStyle(e).animationName, getComputedStyle(e, "::before").animationName]),
  );
  expect(animados.every((a) => a === "none")).toBe(true);
  // Só os 2 scripts inline do layout (tema e botão): nenhum script externo.
  expect(await page.locator("script[src]").count()).toBe(0);
});

for (const [rota, idioma] of [["/midia/", "pt"], ["/en/midia/", "en"]] as const) {
  test(`${rota}: 4 registros, ≥3 vídeos locais com preload none, pôster e legenda; nada de .mp4 nem terceiros antes do toque`, async ({ page, baseURL }) => {
    const origem = new URL(baseURL as string).origin;
    const pedidos: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith("data:")) pedidos.push(r.url());
    });
    await page.goto(rota, { waitUntil: "networkidle" });
    expect(pedidos.filter((u) => new URL(u).origin !== origem), rota).toEqual([]);
    expect(pedidos.filter((u) => /\.(mp4|webm)(\?|$)/.test(u)), "nenhum vídeo baixado antes do toque").toEqual([]);

    await expect(page.locator("main li.registro")).toHaveCount(4);
    await expect(page.locator("iframe")).toHaveCount(0);
    const videos = page.locator("main video");
    expect(await videos.count()).toBeGreaterThanOrEqual(3);
    const n = await videos.count();
    for (let i = 0; i < n; i++) {
      const v = videos.nth(i);
      await expect(v, `vídeo ${i}`).toHaveAttribute("preload", "none");
      await expect(v, `vídeo ${i}`).toHaveAttribute("controls", "");
      await expect(v, `vídeo ${i}`).toHaveAttribute("playsinline", "");
      // Rodada 3, S7 (D-R3-S7-06): a mídia longa (ADR 011) mora em /midia-longa/; o mp4 dela entra na imagem pelo
      // Dockerfile, não no dist, então o HEAD do vídeo vale só para o curto.
      await expect(v, `vídeo ${i}`).toHaveAttribute("poster", /^\/midia(-longa)?\/[a-z0-9-]+\/poster\.webp$/);
      const src = (await v.locator("source").getAttribute("src")) as string;
      expect(src, `vídeo ${i}`).toMatch(/^\/midia(-longa)?\/[a-z0-9-]+\/video-720p\.mp4$/);
      const trilha = v.locator("track[kind='captions']");
      await expect(trilha, `vídeo ${i}`).toHaveCount(1);
      const vtt = (await trilha.getAttribute("src")) as string;
      // Os arquivos vêm do dist: pôster, legenda e vídeo curto respondem 200 (HEAD: não baixa o mp4).
      const alvos = [vtt, (await v.getAttribute("poster")) as string, ...(src.startsWith("/midia/") ? [src] : [])];
      for (const alvo of alvos) {
        expect((await page.request.head(alvo)).status(), alvo).toBe(200);
      }
    }
    // Rodada 3 (Q31): os 3 registros de TV trazem a entrevista completa (antes: pôster parado em Record e Verdes Mares).
    await expect(page.locator("main li.registro video")).toHaveCount(3);
    // A página diz que a Na TV está aqui; os curtos da bancada estão todos na página (antes: 8 em "Mais vídeos").
    await expect(page.locator("main")).toContainText(idioma === "pt" ? "Na TV" : "On TV");
    await expect(page.locator('main [data-hospedagem="curta"] video')).toHaveCount(12);
    // Todos os pedidos da página, mesmo depois de achar os vídeos, seguem sem .mp4.
    expect(pedidos.some((u) => /\.mp4/.test(u))).toBe(false);
  });
}

test("diário EN: mesmo feed, rótulos em inglês e aviso de que as entradas estão em português", async ({ page }) => {
  await page.goto("/en/diario/");
  await expect(page.locator("h1")).toHaveText("Journal");
  await expect(page.locator("main")).toContainText("entries are written in Portuguese");
  const pt = await (async () => {
    await page.goto("/diario/");
    return page.locator("ol.diario-lista > li").count();
  })();
  await page.goto("/en/diario/");
  await expect(page.locator("ol.diario-lista > li")).toHaveCount(pt);
  await expect(page.locator("a.idioma")).toHaveAttribute("href", "/diario/");
});

for (const tema of TEMAS) {
  test(`sem rolagem horizontal em 360 e 390 (${tema}) nas rotas da R3b`, async ({ page }) => {
    await fixarTema(page, tema);
    for (const largura of [360, 390]) {
      await page.setViewportSize({ width: largura, height: 800 });
      for (const rota of ROTAS) {
        await page.goto(rota, { waitUntil: "networkidle" });
        await expect(page.locator("html")).toHaveAttribute("data-tema", tema);
        const e = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(e.sw, `${rota} @${largura} ${tema}`).toBeLessThanOrEqual(e.cw);
      }
    }
  });
}
