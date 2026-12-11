import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Page, expect, test } from "@playwright/test";

/**
 * Rodada 3, S7 (Q30/Q31/Q32/Q33/Q38/C02): a /midia com TODAS as peças prontas, sumário de âncoras e a palestra com
 * fotos. Medido no navegador, contra o build de produção (L-0013, L-0025): o conjunto renderizado é o do manifesto
 * da mídia longa + as pastas de public/midia; nenhum .mp4 nem terceiro antes do toque (e o contador vê o .mp4 depois
 * do play: canário); todo <video> com preload="none", pôster, width/height e legenda; âncoras válidas; o sumário não
 * empurra o primeiro vídeo para fora da 1ª tela no celular; 0 rolagem lateral em 360 px nos 2 temas.
 * Screenshots da auditoria só com S7_SCREENSHOTS=1 (pasta fora do repositório).
 */
const RAIZ = join(import.meta.dirname, "..", "..");
const TEMAS = ["escuro", "claro"] as const;
const ROTAS = [
  ["/midia/", "pt"],
  ["/en/midia/", "en"],
] as const;

const manifesto = JSON.parse(readFileSync(join(RAIZ, "src-pedro", "conteudo", "midia-longa.json"), "utf8")) as {
  pecas: Array<{ slug: string; formato: string }>;
};
const ESPERADO = [
  ...manifesto.pecas.map((p) => p.slug),
  ...readdirSync(join(RAIZ, "public", "midia"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name),
].sort();

async function fixarTema(page: Page, t: (typeof TEMAS)[number]) {
  await page.addInitScript((x) => {
    try {
      localStorage.setItem("ailow-tema", x);
    } catch {}
  }, t);
}

for (const [rota, idioma] of ROTAS) {
  // 2026-12-11 (colheita, autorizado pelo Pedro): +1 longa (sebrae-comunica-2026) = 21 peças.
  test(`${rota}: as 21 peças (manifesto + public/midia), cada uma uma vez; FDS Ubajara e Tiozão fora`, async ({ page }) => {
    await page.goto(rota);
    const slugs = await page.locator("main [data-peca]").evaluateAll((els) => els.map((e) => e.getAttribute("data-peca") as string));
    expect(ESPERADO).toHaveLength(21);
    expect([...slugs].sort()).toEqual(ESPERADO);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter((s) => /ubajara|tiozao|thai/.test(s))).toEqual([]);
  });

  test(`${rota}: 0 .mp4 e 0 terceiros antes do toque (página inteira rolada); depois do play o .mp4 é pedido`, async ({ page, baseURL }) => {
    const origem = new URL(baseURL as string).origin;
    const pedidos: string[] = [];
    page.on("request", (r) => {
      if (!/^(data|blob|about):/.test(r.url())) pedidos.push(r.url());
    });
    await page.goto(rota, { waitUntil: "networkidle" });
    // Rola até o fim (as fotos com loading="lazy" carregam) e confere de novo.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
    });
    await page.waitForLoadState("networkidle");
    expect(pedidos.filter((u) => new URL(u).origin !== origem), "terceiros").toEqual([]);
    expect(pedidos.filter((u) => /\.(mp4|webm)(\?|$)/.test(u)), "nenhum vídeo antes do toque").toEqual([]);
    await expect(page.locator("iframe")).toHaveCount(0);

    // Canário do contador: tocar um vídeo curto (o arquivo está no dist) faz o .mp4 ser pedido.
    const curto = page.locator('main [data-hospedagem="curta"] video').first();
    await curto.scrollIntoViewIfNeeded();
    await curto.evaluate((v: HTMLVideoElement) => {
      v.muted = true;
      return v.play().catch(() => undefined);
    });
    await expect.poll(() => pedidos.filter((u) => /\.mp4(\?|$)/.test(u)).length).toBeGreaterThan(0);
  });

  test(`${rota}: todo <video> com preload none, pôster, width/height, 1 legenda PT e a do idioma da página ligada`, async ({ page }) => {
    await page.goto(rota);
    const videos = page.locator("main video");
    await expect(videos).toHaveCount(21);
    const dados = await videos.evaluateAll((els) =>
      els.map((v) => ({
        slug: v.closest("[data-peca]")?.getAttribute("data-peca"),
        hospedagem: v.closest("[data-peca]")?.getAttribute("data-hospedagem"),
        preload: v.getAttribute("preload"),
        controls: v.hasAttribute("controls"),
        poster: v.getAttribute("poster") ?? "",
        largura: Number(v.getAttribute("width")),
        altura: Number(v.getAttribute("height")),
        src: v.querySelector("source")?.getAttribute("src") ?? "",
        trilhas: [...v.querySelectorAll("track")].map((t) => ({
          kind: t.getAttribute("kind"),
          srclang: t.getAttribute("srclang"),
          src: t.getAttribute("src") ?? "",
          padrao: t.hasAttribute("default"),
        })),
      })),
    );
    for (const d of dados) {
      expect(d.preload, d.slug ?? "").toBe("none");
      expect(d.controls, d.slug ?? "").toBe(true);
      expect(d.poster, d.slug ?? "").toMatch(/^\/midia(-longa)?\/[a-z0-9-]+\/poster\.webp$/);
      expect([d.largura, d.altura], d.slug ?? "").toContainEqual(1280);
      expect(d.largura * d.altura, d.slug ?? "").toBe(1280 * 720);
      expect(d.trilhas.length, d.slug ?? "").toBeGreaterThanOrEqual(1);
      expect(d.trilhas.filter((t) => t.kind === "captions" && t.srclang === "pt-BR"), d.slug ?? "").toHaveLength(1);
      const ligadas = d.trilhas.filter((t) => t.padrao);
      expect(ligadas, d.slug ?? "").toHaveLength(1);
      const temDaPagina = d.trilhas.some((t) => (idioma === "en" ? t.srclang === "en" : t.srclang === "pt-BR"));
      expect(ligadas[0]?.srclang, d.slug ?? "").toBe(temDaPagina ? (idioma === "en" ? "en" : "pt-BR") : "pt-BR");
      // Pôster e legendas vêm do dist (HEAD não baixa nada). O mp4 longo entra na imagem pelo Dockerfile (ADR 011),
      // não no dist; o curto está no dist.
      const alvos = [d.poster, ...d.trilhas.map((t) => t.src), ...(d.hospedagem === "curta" ? [d.src] : [])];
      for (const alvo of alvos) expect((await page.request.head(alvo)).status(), alvo).toBe(200);
      if (d.hospedagem === "longa") expect(d.src).toBe(`/midia-longa/${d.slug}/video-720p.mp4`);
    }
    // A03 na página EN: legenda em inglês ligada; nas peças só com PT, o rótulo diz "Portuguese captions".
    const a03 = dados.find((d) => d.slug === "a03-apresentacao");
    expect(a03?.trilhas.find((t) => t.padrao)?.srclang).toBe(idioma === "en" ? "en" : "pt-BR");
    if (idioma === "en") {
      await expect(page.locator('[data-peca="tv-cidade-record"] .peca-legendas')).toHaveText("Portuguese captions");
      await expect(page.locator('[data-peca="a03-apresentacao"] .peca-legendas')).toHaveText("English and Portuguese captions");
    } else {
      await expect(page.locator('[data-peca="tv-cidade-record"] .peca-legendas')).toHaveText("legendas em português");
    }
  });

  test(`${rota}: título, duração, data, formato e selo de IA visíveis em cada peça`, async ({ page }) => {
    await page.goto(rota);
    const pecas = page.locator("main [data-peca]");
    const n = await pecas.count();
    for (let i = 0; i < n; i++) {
      const p = pecas.nth(i);
      await expect(p.locator(".peca-titulo")).not.toBeEmpty();
      await expect(p.locator(".peca-meta time")).toHaveCount(2);
      await expect(p.locator(".peca-formato")).toHaveText(/^(16:9|9:16)$/);
    }
    // Selo: o filme do Projeto Final, os episódios P1 a P3 (voz gerada; D-R3-S9-04) e os curtos com selo_ia na
    // bancada; as entrevistas de TV, a A03 e os teasers (só fala real), não.
    await expect(page.locator('[data-peca="ailow-projeto-final-master"] .selo-ia')).toHaveCount(1);
    await expect(page.locator('[data-peca="pitch-ailow-cloud"] .selo-ia')).toHaveCount(1);
    for (const p of ["entrevista-p1-improvisar-sob-pressao", "entrevista-p2-teoria-na-pratica", "entrevista-p3-da-dor-ao-sistema"]) {
      await expect(page.locator(`[data-peca="${p}"] .selo-ia`), p).toHaveCount(1);
    }
    await expect(page.locator('[data-peca="tv-ufc-experiencias-inspiradoras"] .selo-ia')).toHaveCount(0);
    await expect(page.locator('[data-peca="a03-apresentacao"] .selo-ia')).toHaveCount(0);
    await expect(page.locator('[data-peca="teaser-p1-improvisar-sob-pressao"] .selo-ia')).toHaveCount(0);
    await expect(page.locator(".selo-ia")).toHaveCount(13);
  });

  // 2026-12-11 (colheita, autorizado pelo Pedro): 8ª âncora, #reconhecimentos, depois de #na-tv.
  test(`${rota}: sumário com 8 âncoras válidas e contagem certa; toda âncora da página existe`, async ({ page }) => {
    await page.goto(rota);
    const links = page.locator("nav.sumario-midia a");
    await expect(links).toHaveCount(8);
    const hrefs = await links.evaluateAll((els) => els.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([
      "#apresentacao",
      "#na-tv",
      "#reconhecimentos",
      "#serie-entrevistas",
      "#ailow-cloud",
      "#o-que-eu-faco",
      "#chao-de-fabrica",
      "#palestra",
    ]);
    // Contagem do sumário = peças dentro de cada seção.
    for (const h of hrefs) {
      const id = (h as string).slice(1);
      const videos = await page.locator(`section#${id} video`).count();
      const fotos = await page.locator(`section#${id} .fotos-palestra img`).count();
      const meta = (await page.locator(`nav.sumario-midia a[href="#${id}"] .sumario-meta`).textContent()) ?? "";
      expect(meta.trim().startsWith(String(videos || fotos)), `${id}: ${meta}`).toBe(true);
    }
    // Toda âncora interna da página (sumário, "voltar", nota da série) aponta para um id que existe.
    const quebradas = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute("href")?.slice(1) ?? "")
        .filter((id) => id !== "" && !document.getElementById(id)),
    );
    expect(quebradas).toEqual([]);
    // Sem JS: a âncora leva à seção.
    await links.nth(7).click();
    await expect(page).toHaveURL(/#palestra$/);
    await expect(page.locator("section#palestra")).toBeInViewport();
  });

  test(`${rota}: Na TV com a escada e a entrevista completa em cada registro; palestra com 4 fotos com alt`, async ({ page }) => {
    await page.goto(rota);
    await expect(page.locator("main li.registro")).toHaveCount(4);
    const tv = page.locator("section#na-tv li.registro");
    await expect(tv).toHaveCount(3);
    for (const [i, slug] of ["tv-ufc-experiencias-inspiradoras", "tv-cidade-record", "tv-verdes-mares-globo"].entries()) {
      await expect(tv.nth(i).locator(`[data-peca="${slug}"] video`)).toHaveCount(1);
    }
    await expect(page.locator("section#na-tv a[href='#serie-entrevistas']")).toHaveCount(1);
    const fotos = page.locator("section#palestra .fotos-palestra img");
    await expect(fotos).toHaveCount(4);
    for (const f of await fotos.all()) {
      expect(((await f.getAttribute("alt")) ?? "").length).toBeGreaterThanOrEqual(30);
      await expect(f).toHaveAttribute("loading", "lazy");
      await expect(f).toHaveAttribute("width", "480");
      await expect(f).toHaveAttribute("height", "600");
      expect((await page.request.head((await f.getAttribute("src")) as string)).status()).toBe(200);
    }
  });

  test(`${rota}: formato certo na tela (16:9 largo, 9:16 em grade no desktop, sem quadro largo para vídeo vertical)`, async ({ page }) => {
    await page.goto(rota);
    const medidas = await page.locator("main video").evaluateAll((els) =>
      els.map((v) => {
        const r = v.getBoundingClientRect();
        return { slug: v.closest("[data-peca]")?.getAttribute("data-peca"), razao: r.width / r.height, topo: Math.round(r.top), largura: r.width };
      }),
    );
    for (const m of medidas) {
      const f = manifesto.pecas.find((p) => p.slug === m.slug)?.formato ?? "9:16";
      expect(Math.abs(m.razao - (f === "16:9" ? 16 / 9 : 9 / 16)), `${m.slug} razão ${m.razao}`).toBeLessThan(0.02);
    }
    if ((page.viewportSize()?.width ?? 0) >= 1024) {
      // Desktop: os 9:16 de uma categoria dividem a linha (2 a 3 por linha), nunca um por linha na coluna inteira.
      const serie = medidas.filter((m) => /^entrevista-p\d/.test(m.slug ?? ""));
      expect(new Set(serie.map((m) => m.topo)).size, "P1 a P3 na mesma linha").toBe(1);
      for (const m of medidas.filter((x) => (manifesto.pecas.find((p) => p.slug === x.slug)?.formato ?? "9:16") === "9:16")) {
        expect(m.largura, m.slug ?? "").toBeLessThanOrEqual(330);
      }
    }
  });
}

test("celular 390 x 844: o sumário não empurra o primeiro vídeo para fora da 1ª tela (PT e EN)", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 500, "medida de celular");
  for (const [rota] of ROTAS) {
    await page.goto(rota);
    const topo = await page.locator("main video").first().evaluate((v) => v.getBoundingClientRect().top + window.scrollY);
    console.log(`${rota}: primeiro vídeo começa em ${Math.round(topo)} px`);
    expect(topo, rota).toBeLessThan(844 - 120);
  }
});

for (const tema of TEMAS) {
  test(`360 px, tema ${tema}: 0 rolagem lateral e nenhum título/sumário cortado (PT e EN)`, async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 500, "medida de celular");
    await fixarTema(page, tema);
    await page.setViewportSize({ width: 360, height: 740 });
    for (const [rota] of ROTAS) {
      await page.goto(rota);
      const m = await page.evaluate(() => {
        const raiz = document.scrollingElement as Element;
        const cortados = [...document.querySelectorAll(".peca-titulo, .sumario-nome, .sumario-meta, .peca-meta, .peca-legendas, .gc-veiculo, .selo-ia")]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent);
        const fora = [...document.querySelectorAll("main *")]
          .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1)
          .map((e) => `${e.tagName}.${e.className}`);
        return { sw: raiz.scrollWidth, cw: raiz.clientWidth, cortados, fora: fora.slice(0, 5) };
      });
      expect(m.sw, `${rota} ${tema}`).toBeLessThanOrEqual(m.cw);
      expect(m.cortados, `${rota} ${tema}`).toEqual([]);
      expect(m.fora, `${rota} ${tema}`).toEqual([]);
    }
  });
}

test("screenshots da auditoria (S7_SCREENSHOTS=1): 390 e 1440, 2 temas, PT e EN", async ({ page }) => {
  test.skip(!process.env.S7_SCREENSHOTS, "só sob demanda");
  const pasta = "D:/apps/.playwright-mcp/auditoria/pedro-r3/s7";
  mkdirSync(pasta, { recursive: true });
  const largura = page.viewportSize()?.width ?? 0;
  for (const tema of TEMAS) {
    await fixarTema(page, tema);
    for (const [rota, idioma] of ROTAS) {
      await page.goto(rota, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `${pasta}/midia-${idioma}-${largura}-${tema}-topo.png` });
      await page.screenshot({ path: `${pasta}/midia-${idioma}-${largura}-${tema}-inteira.png`, fullPage: true });
    }
  }
});
