import { mkdirSync } from "node:fs";
import { type Page, expect, test } from "@playwright/test";
import { MONOGRAMA } from "../../src-pedro/components/monograma";

/**
 * Rodada 3, sessão S3 (casca, PWA e home). Critérios medidos no navegador, no build de produção (L-0017):
 * PWA instalável (manifesto, ícones, service worker que não toca vídeo/legenda), Voltar que não sai do app no
 * standalone (UXM-03), fundo e theme-color dos 2 temas sem flash, monograma e marca que leva à home do idioma,
 * botões de idioma e tema com a mesma caixa, vídeo principal sem byte antes do toque, frase e formação da home.
 */
const TEMAS = ["escuro", "claro"] as const;
const FUNDO = { escuro: "#111214", claro: "#eeeeeb" } as const;
const RGB = { escuro: "rgb(17, 18, 20)", claro: "rgb(238, 238, 235)" } as const;
const ROTAS = ["/", "/cases/", "/cases/agentes-ia-operacao/", "/cv/", "/stack/", "/diario/", "/trajetoria/", "/midia/", "/para/fde/"];
const ROTAS_EN = ["/en/", "/en/cases/", "/en/cv/", "/en/stack/", "/en/diario/", "/en/trajetoria/", "/en/midia/", "/en/para/fde/"];

async function tema(page: Page, t: (typeof TEMAS)[number]) {
  await page.addInitScript((x) => {
    try {
      localStorage.setItem("ailow-tema", x);
    } catch {}
  }, t);
}

/** Faz a página acreditar que roda como app instalado (o Chromium do teste não emula `display-mode`). */
async function standalone(page: Page) {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (q: string) =>
      q.includes("display-mode: standalone") ? ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList) : original(q);
  });
}

// ---------- Q01: PWA ----------

test("PWA: manifesto, apple-touch-icon e theme-color dos 2 temas em toda página PT e EN", async ({ page }) => {
  for (const rota of [...ROTAS, ...ROTAS_EN]) {
    await page.goto(rota);
    await expect(page.locator('link[rel="manifest"]'), rota).toHaveAttribute("href", "/manifest.webmanifest");
    await expect(page.locator('link[rel="apple-touch-icon"]'), rota).toHaveAttribute("href", "/apple-touch-icon.png");
    const medias = await page.locator('meta[name="theme-color"]').evaluateAll((ms) => ms.map((m) => m.getAttribute("media")));
    expect(medias.sort(), rota).toEqual(["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"]);
  }
});

test("PWA: o manifesto servido é JSON com o tipo certo, escopo do subdomínio e ícones que carregam no tamanho declarado", async ({ request }) => {
  const r = await request.get("/manifest.webmanifest");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toMatch(/^application\/manifest\+json/);
  const m = await r.json();
  expect([m.start_url, m.scope, m.display, m.background_color]).toEqual(["/", "/", "standalone", FUNDO.escuro]);
  for (const i of m.icons as { src: string; sizes: string }[]) {
    const ic = await request.get(i.src);
    expect(ic.status(), i.src).toBe(200);
    expect(ic.headers()["content-type"], i.src).toBe("image/png");
    const b = await ic.body();
    expect(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.src).toBe(i.sizes);
  }
});

test("PWA: o service worker registra com escopo / e não intercepta vídeo, legenda nem mídia; o CSS passa por ele", async ({ page, baseURL }) => {
  await page.goto("/midia/");
  const sw = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return { escopo: reg.scope, script: reg.active?.scriptURL ?? "" };
  });
  expect(sw.escopo).toBe(`${new URL(baseURL as string).origin}/`);
  expect(sw.script).toMatch(/\/sw\.js$/);
  // Recarrega já controlada pelo service worker e observa de onde cada resposta veio.
  const vindas: { url: string; doSw: boolean }[] = [];
  page.on("response", (r) => vindas.push({ url: r.url(), doSw: r.fromServiceWorker() }));
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  // Legenda de um vídeo da /midia (arquivo real do dist) e um .mp4 pedido com Range, como o <video> faz.
  const vtt = await page.locator("video track").first().getAttribute("src");
  const mp4 = await page.locator("video source").first().getAttribute("src");
  expect(vtt).toMatch(/\.vtt$/);
  expect(mp4).toMatch(/\.mp4$/);
  await page.evaluate(
    async ([a, b]) => {
      await fetch(a as string);
      await fetch(b as string, { headers: { Range: "bytes=0-1" } });
    },
    [vtt, mp4],
  );
  await expect.poll(() => vindas.filter((v) => /\.(vtt|mp4)$/.test(v.url)).length).toBeGreaterThanOrEqual(2);
  expect(vindas.filter((v) => /\.(vtt|mp4)$/.test(v.url) && v.doSw)).toEqual([]);
  // Canário de que a observação funciona: o CSS com hash do Astro veio do service worker.
  expect(vindas.some((v) => /\/_astro\/.+\.css$/.test(v.url) && v.doSw)).toBe(true);
});

// ---------- Q02: Voltar ----------

test("Voltar no app instalado (standalone): nunca sai do app, nem depois de navegar e voltar até a raiz", async ({ page }) => {
  await standalone(page);
  await page.goto("/");
  await page.locator("h1").click();
  await page.locator("nav.apps-grade a[href='/cv/']").click();
  await expect(page).toHaveURL(/\/cv\/$/);
  await page.locator("a.assinatura").click();
  await expect(page).toHaveURL(/\/$/);
  await page.locator("a.idioma").click();
  await expect(page).toHaveURL(/\/en\/$/);
  for (let i = 0; i < 6; i++) {
    await page.goBack().catch(() => null);
    await page.waitForTimeout(150);
  }
  // Seis Voltar a partir de /en/ (4 entradas reais): o app continua na raiz, nunca em about:blank.
  expect(new URL(page.url()).pathname).toBe("/");
  await expect(page.locator("h1")).toBeVisible();
});

test("Voltar numa aba comum do navegador: comportamento normal (a trava só existe no standalone)", async ({ page }) => {
  await page.goto("/");
  await page.locator("h1").click();
  await page.locator("nav.apps-grade a[href='/cv/']").click();
  await expect(page).toHaveURL(/\/cv\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack().catch(() => null);
  expect(page.url()).toBe("about:blank");
});

// ---------- Q03: fundo e theme-color ----------

for (const t of TEMAS) {
  test(`fundo sem flash (${t}): sem nenhum CSS externo, o <html> já pinta a cor do tema`, async ({ page }) => {
    await tema(page, t);
    await page.route("**/*.css", (r) => r.abort());
    await page.goto("/");
    const r = await page.evaluate(() => ({
      fundo: getComputedStyle(document.documentElement).backgroundColor,
      esquema: getComputedStyle(document.documentElement).colorScheme,
    }));
    expect(r.fundo).toBe(RGB[t]);
    expect(r.esquema).toBe(t === "escuro" ? "dark" : "light");
  });
}

test("theme-color acompanha o tema escolhido (inclusive ao trocar pelo botão)", async ({ page }) => {
  await tema(page, "escuro");
  await page.goto("/");
  const cores = () => page.locator('meta[name="theme-color"]').evaluateAll((ms) => ms.map((m) => m.getAttribute("content")));
  expect(await cores()).toEqual([FUNDO.escuro, FUNDO.escuro]);
  await page.locator("#botao-tema").click();
  expect(await cores()).toEqual([FUNDO.claro, FUNDO.claro]);
});

// ---------- Q04 + Q34: monograma e marca ----------

test("monograma PF no cabeçalho de toda página; a marca é link para a home do idioma, com aria-label", async ({ page }) => {
  for (const rota of [...ROTAS, ...ROTAS_EN]) {
    await page.goto(rota);
    const en = rota.startsWith("/en");
    const marca = page.locator("header.cabecalho a.assinatura");
    await expect(marca, rota).toHaveCount(1);
    await expect(marca, rota).toHaveAttribute("href", en ? "/en/" : "/");
    await expect(marca, rota).toHaveAttribute("aria-label", en ? "Pedro Fernandes, Home" : "Pedro Fernandes, Início");
    await expect(marca.locator(".monograma svg path"), rota).toHaveAttribute("d", MONOGRAMA.tracos);
    const caixa = await marca.locator(".monograma svg").boundingBox();
    expect(caixa?.width ?? 0, rota).toBeGreaterThanOrEqual(20);
    expect(caixa?.width ?? 0, rota).toBeLessThanOrEqual(24);
  }
});

for (const [origem, destino] of [
  ["/cv/", "/"],
  ["/en/stack/", "/en/"],
] as const) {
  test(`tocar na marca em ${origem} leva a ${destino}`, async ({ page }) => {
    await page.goto(origem);
    await page.locator("a.assinatura").click();
    await expect(page).toHaveURL(new RegExp(`${destino.replace(/\//g, "\\/")}$`));
    await expect(page.locator("h1")).toBeVisible();
  });
}

for (const t of TEMAS) {
  test(`monograma legível no tema ${t}: traço amarelo sobre o ladrilho grafite`, async ({ page }) => {
    await tema(page, t);
    await page.goto("/cases/");
    const c = await page.locator(".monograma").evaluate((el) => ({ fundo: getComputedStyle(el).backgroundColor, traco: getComputedStyle(el).color }));
    expect(c).toEqual({ fundo: "rgb(28, 30, 33)", traco: "rgb(255, 196, 0)" });
  });
}

// ---------- Q05: botões padronizados ----------

for (const largura of [390, 1440]) {
  for (const t of TEMAS) {
    test(`idioma e tema na mesma caixa em ${largura} px (${t}): largura, altura, topo, borda e raio`, async ({ page }) => {
      await tema(page, t);
      await page.setViewportSize({ width: largura, height: 900 });
      for (const rota of ["/", "/en/cv/"]) {
        await page.goto(rota);
        const medir = (sel: string) =>
          page.locator(sel).evaluate((el) => {
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return { l: r.width, a: r.height, topo: r.top, borda: s.borderTopWidth, cor: s.borderTopColor, raio: s.borderTopLeftRadius, fundo: s.backgroundColor };
          });
        const idioma = await medir("a.idioma");
        const botao = await medir("#botao-tema");
        expect(Math.abs(idioma.l - botao.l), rota).toBeLessThanOrEqual(1);
        expect(Math.abs(idioma.a - botao.a), rota).toBeLessThanOrEqual(1);
        expect(Math.abs(idioma.topo - botao.topo), rota).toBeLessThanOrEqual(1);
        expect(botao.l, rota).toBeGreaterThanOrEqual(44);
        expect([idioma.borda, idioma.cor, idioma.raio, idioma.fundo], rota).toEqual([botao.borda, botao.cor, botao.raio, botao.fundo]);
      }
    });
  }
}

// ---------- Q06/C01: vídeo principal ----------

for (const [rota, padrao, outro] of [
  ["/", "pt-BR", "en"],
  ["/en/", "en", "pt-BR"],
] as const) {
  test(`home ${rota}: vídeo A03 16:9 acima do h1, preload none, 2 legendas (padrão ${padrao}) e zero byte de vídeo antes do toque`, async ({ page }) => {
    const mp4: string[] = [];
    page.on("request", (r) => {
      if (/\.mp4(\?|$)/.test(r.url())) mp4.push(r.url());
    });
    // Pôster e legendas vêm da S1 (public-pedro/midia-longa); o "sem erro de console" do pedro.e2e.ts cobre o 404.
    // Aqui o que importa é o .mp4: nenhuma requisição antes do toque.
    await page.goto(rota, { waitUntil: "networkidle" });
    const video = page.locator("main video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toHaveAttribute("poster", "/midia-longa/a03-apresentacao/poster.webp");
    await expect(video).toHaveAttribute("width", "1280");
    await expect(video).toHaveAttribute("height", "720");
    await expect(video.locator("source")).toHaveAttribute("src", "/midia-longa/a03-apresentacao/video-720p.mp4");
    const trilhas = await video.locator("track").evaluateAll((ts) =>
      ts.map((t) => ({ kind: t.getAttribute("kind"), srclang: t.getAttribute("srclang"), src: t.getAttribute("src"), padrao: t.hasAttribute("default") })),
    );
    expect(trilhas).toHaveLength(2);
    expect(trilhas.every((t) => t.kind === "subtitles")).toBe(true);
    expect(trilhas.filter((t) => t.padrao).map((t) => t.srclang)).toEqual([padrao]);
    expect(trilhas.find((t) => t.srclang === outro)?.padrao).toBe(false);
    expect(trilhas.map((t) => t.src).sort()).toEqual(["/midia-longa/a03-apresentacao/legenda.en.vtt", "/midia-longa/a03-apresentacao/legenda.pt.vtt"]);
    // 16:9 com folga de 1 px, acima do h1, primeiro bloco do conteúdo, título e duração visíveis.
    const v = await video.boundingBox();
    const h1 = await page.locator("h1").boundingBox();
    expect(Math.abs((v?.width ?? 0) * (9 / 16) - (v?.height ?? 0))).toBeLessThanOrEqual(1);
    expect((v?.y ?? 0) + (v?.height ?? 0)).toBeLessThanOrEqual(h1?.y ?? 0);
    expect(await page.locator("main > *").first().evaluate((e) => e.classList.contains("apresentacao"))).toBe(true);
    await expect(page.locator(".apresentacao-legenda")).toBeVisible();
    await expect(page.locator(".apresentacao-duracao")).toHaveText("8 min 27 s");
    await expect(page.locator(".apresentacao-duracao")).toHaveAttribute("datetime", "PT8M27S");
    expect(mp4).toEqual([]);
  });
}

// ---------- Q07 + Q08: frase e formação ----------

// 2026-12-15 (prompt do Pedro): título novo; o subtítulo dele diz "indústria e o varejo", então a trava de varejo fica
// só no h1. A formação fecha a abertura, depois da primeira prova e das ações.
test("home PT e EN: o título novo e a linha de formação fechando a abertura, depois das ações", async ({ page }) => {
  for (const [rota, frase, proibido, fatos] of [
    ["/", "Gestor que desenvolve tecnologia.", /varejo/i, ["Administrador (UFC, 2021)", "MBA em Gestão Empresarial (FGV, 2025)", "Formação FullCycle - Engenharia de Software (Geração Tech, 2026)", "certificados"]],
    ["/en/", "I manage operations and build the software behind them.", /retail/i, ["Business Administration (UFC, 2021)", "MBA in Business Management (FGV, 2025)", "FullCycle Training - Software Engineering (Geração Tech, 2026)", "certificates"]],
  ] as const) {
    await page.goto(rota);
    await expect(page.locator("h1"), rota).toHaveText(frase);
    expect(await page.locator("h1").textContent(), rota).not.toMatch(proibido);
    const formacao = page.locator(".topo-home .acoes-home + p.formacao");
    await expect(formacao, rota).toHaveCount(1);
    for (const f of fatos) await expect(formacao, rota).toContainText(f);
  }
});

// 2026-12-15: as ações da abertura (Ver projetos, Falar comigo) passaram a ser os CTAs da primeira tela.
test("home em 390 x 844: com o vídeo e a primeira prova, as duas ações continuam acima da dobra", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const rota of ["/", "/en/"]) {
    await page.goto(rota);
    const fim = await page.evaluate(() => Math.max(...[...document.querySelectorAll(".acoes-home > a")].map((el) => el.getBoundingClientRect().bottom)));
    console.log(`[S3] fim das ações em ${rota} (390 x 844): ${Math.round(fim)} px`);
    expect(fim, rota).toBeLessThanOrEqual(844);
  }
});

// ---------- UXM-11: 360 px ----------

for (const t of TEMAS) {
  test(`360 px (${t}): cabeçalho com monograma e os 2 botões sem estouro, nas rotas tocadas`, async ({ page }) => {
    await tema(page, t);
    await page.setViewportSize({ width: 360, height: 740 });
    for (const rota of [...ROTAS, ...ROTAS_EN]) {
      await page.goto(rota);
      const r = await page.evaluate(() => {
        const d = document.documentElement;
        const sel = [".cabecalho", ".assinatura", ".cabecalho-acoes", ".apresentacao-legenda", ".formacao"];
        const els = sel.flatMap((s) => [...document.querySelectorAll(s)]);
        const acoes = document.querySelector(".cabecalho-acoes")?.getBoundingClientRect();
        return {
          doc: d.scrollWidth - d.clientWidth,
          estouro: els.filter((e) => e.scrollWidth > e.clientWidth + 0.5).map((e) => e.className),
          acoesFim: acoes ? acoes.right : 0,
          largura: d.clientWidth,
        };
      });
      expect(r.doc, rota).toBeLessThanOrEqual(0);
      expect(r.estouro, rota).toEqual([]);
      expect(r.acoesFim, rota).toBeLessThanOrEqual(r.largura);
    }
  });
}

// ---------- Screenshots para a revisão visual (L-0015), só quando pedido ----------

test("screenshots da S3 (S3_SCREENSHOTS=1)", async ({ page }, info) => {
  test.skip(!process.env.S3_SCREENSHOTS, "só com S3_SCREENSHOTS=1");
  const pasta = "D:/apps/.playwright-mcp/auditoria/pedro-r3/s3";
  mkdirSync(pasta, { recursive: true });
  for (const t of TEMAS) {
    await tema(page, t);
    for (const rota of ["/", "/en/", "/cv/"]) {
      await page.goto(rota, { waitUntil: "networkidle" });
      const nome = `${info.project.name}-${t}-${rota.replace(/\//g, "_") || "_"}.png`;
      await page.screenshot({ path: `${pasta}/${nome}`, fullPage: rota !== "/cv/" });
    }
  }
});
