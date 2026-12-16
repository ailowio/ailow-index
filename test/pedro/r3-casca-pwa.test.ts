import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { inflateSync } from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import { MONOGRAMA } from "../../src-pedro/components/monograma";
import { certificados } from "../../src-pedro/conteudo/dados";
import { lerArquivo } from "./conteudo-fs";
import { htmls } from "./varredura";

/**
 * Rodada 3, sessão S3 (casca, PWA e home): o que dá para provar sem navegador. Manifesto e ícones (lidos do PNG),
 * service worker exercitado de verdade num contexto falso (não toca vídeo/legenda/mídia/PDF), varredura dos links do
 * build (Q02: nada interno fora do `scope` nem em nova aba), nginx do PWA, frase e formação da home. Cada regra nova
 * tem canário (L-0006). O que precisa de navegador está em e2e/pedro/r3-casca-pwa.e2e.ts.
 */
const raiz = resolve(import.meta.dirname, "../..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");
const tokens = ler("src/styles/tokens.css");
const token = (nome: string) => (new RegExp(`--${nome}:\\s*(#[0-9a-f]{6})`, "i").exec(tokens)?.[1] ?? "").toLowerCase();
const GRAFITE = token("grafite");
const ESTUDIO = token("estudio");
const AMARELO = token("amarelo");

// ---------- PNG mínimo (o gerador produz 8 bits RGB/RGBA sem entrelaçamento) ----------

function lerPng(arquivo: string) {
  const b = readFileSync(arquivo);
  expect(b.subarray(1, 4).toString("ascii")).toBe("PNG");
  let p = 8;
  let largura = 0;
  let altura = 0;
  let tipo = 0;
  const dados: Buffer[] = [];
  while (p < b.length) {
    const tam = b.readUInt32BE(p);
    const nome = b.subarray(p + 4, p + 8).toString("ascii");
    const corpo = b.subarray(p + 8, p + 8 + tam);
    if (nome === "IHDR") {
      largura = corpo.readUInt32BE(0);
      altura = corpo.readUInt32BE(4);
      expect(corpo[8]).toBe(8);
      tipo = corpo[9] as number;
      expect(corpo[12]).toBe(0);
    }
    if (nome === "IDAT") dados.push(corpo);
    p += 12 + tam;
  }
  const bpp = tipo === 6 ? 4 : 3;
  const cru = inflateSync(Buffer.concat(dados));
  const linha = largura * bpp;
  const px = Buffer.alloc(altura * linha);
  for (let y = 0; y < altura; y++) {
    const filtro = cru[y * (linha + 1)];
    for (let x = 0; x < linha; x++) {
      const v = cru[y * (linha + 1) + 1 + x] as number;
      const a = x >= bpp ? (px[y * linha + x - bpp] as number) : 0;
      const c = y > 0 ? (px[(y - 1) * linha + x] as number) : 0;
      const d = x >= bpp && y > 0 ? (px[(y - 1) * linha + x - bpp] as number) : 0;
      let r = v;
      if (filtro === 1) r = v + a;
      else if (filtro === 2) r = v + c;
      else if (filtro === 3) r = v + ((a + c) >> 1);
      else if (filtro === 4) {
        const pp = a + c - d;
        const pa = Math.abs(pp - a);
        const pb = Math.abs(pp - c);
        const pc = Math.abs(pp - d);
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? c : d);
      }
      px[y * linha + x] = r & 0xff;
    }
  }
  const pixel = (x: number, y: number) => [...px.subarray(y * linha + x * bpp, y * linha + x * bpp + 3)];
  return { largura, altura, pixel };
}

const hexRgb = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
const perto = (a: number[], b: number[], tol = 24) => b.every((v, i) => Math.abs((a[i] as number) - v) <= tol);

/** Pixels que não são fundo (grafite) fora do círculo da zona segura (raio = 40% do lado). */
function foraDaZonaSegura(arquivo: string): number {
  const { largura, pixel } = lerPng(arquivo);
  const c = largura / 2;
  const raio = largura * 0.4;
  let fora = 0;
  for (let y = 0; y < largura; y += 2)
    for (let x = 0; x < largura; x += 2) {
      if (Math.hypot(x + 0.5 - c, y + 0.5 - c) <= raio) continue;
      if (!perto(pixel(x, y), hexRgb(GRAFITE), 8)) fora++;
    }
  return fora;
}

// ---------- Q01: manifesto e ícones ----------

const manifesto = JSON.parse(ler("public-pedro/manifest.webmanifest"));

describe("PWA: manifesto do subdomínio (Q01, Q03)", () => {
  it("instalável: nome, short_name, id/start_url/scope na raiz do subdomínio, standalone, lang", () => {
    expect(manifesto.name).toBe("Pedro Fernandes");
    expect(manifesto.short_name.length).toBeGreaterThan(0);
    expect(manifesto.short_name.length).toBeLessThanOrEqual(12);
    expect([manifesto.id, manifesto.start_url, manifesto.scope]).toEqual(["/", "/", "/"]);
    expect(manifesto.display).toBe("standalone");
    expect(manifesto.lang).toBe("pt-BR");
  });

  it("background_color e theme_color = fundo escuro do tema (--grafite), sem splash branco", () => {
    expect(manifesto.background_color).toBe(GRAFITE);
    expect(manifesto.theme_color).toBe(GRAFITE);
  });

  it("ícones 192 e 512 (any) e 512 maskable existem e têm o tamanho declarado, lido do PNG", () => {
    const icones = manifesto.icons as { src: string; sizes: string; type: string; purpose: string }[];
    expect(icones.map((i) => `${i.sizes} ${i.purpose}`).sort()).toEqual(["192x192 any", "512x512 any", "512x512 maskable"]);
    for (const i of icones) {
      expect(i.type).toBe("image/png");
      const arq = join(raiz, "public-pedro", i.src);
      expect(existsSync(arq), i.src).toBe(true);
      const { largura, altura } = lerPng(arq);
      expect(`${largura}x${altura}`, i.src).toBe(i.sizes);
    }
    expect(lerPng(join(raiz, "public-pedro/apple-touch-icon.png")).largura).toBe(180);
    expect(lerPng(join(raiz, "public-pedro/favicon-32.png")).largura).toBe(32);
  });

  it("maskable: todo o desenho cabe na zona segura (círculo de 80% do lado); canário: o ícone 'any' não cabe", () => {
    expect(foraDaZonaSegura(join(raiz, "public-pedro/icones/icone-maskable-512.png"))).toBe(0);
    expect(foraDaZonaSegura(join(raiz, "public-pedro/icones/icone-512.png"))).toBeGreaterThan(0);
  });

  it("os ícones são o monograma: canto em grafite e traço amarelo no desenho", () => {
    const { pixel, largura } = lerPng(join(raiz, "public-pedro/icones/icone-512.png"));
    expect(perto(pixel(2, 2), hexRgb(GRAFITE))).toBe(true);
    let amarelos = 0;
    for (let y = 0; y < largura; y += 4) for (let x = 0; x < largura; x += 4) if (perto(pixel(x, y), hexRgb(AMARELO))) amarelos++;
    expect(amarelos).toBeGreaterThan(200);
  });
});

// ---------- Q04: monograma, fonte única ----------

describe("monograma PF (Q04): o mesmo desenho no cabeçalho, no favicon e no gerador", () => {
  it("o componente do cabeçalho e o gerador dos ícones leem monograma.ts; o favicon traz o mesmo traço", () => {
    expect(ler("src-pedro/components/Monograma.astro")).toContain("MONOGRAMA.tracos");
    expect(ler("scripts/icones-pedro.mjs")).toMatch(/from "\.\.\/src-pedro\/components\/monograma\.ts"/);
    const fav = ler("public-pedro/favicon.svg");
    expect(fav).toContain(`d="${MONOGRAMA.tracos}"`);
    expect(fav).toContain(`fill="${GRAFITE}"`);
    expect(fav).toContain(`stroke="${AMARELO}"`);
  });

  it("grade do sistema de ícones: viewBox 24, traço 2, desenho dentro da margem de 3 unidades", () => {
    expect(MONOGRAMA.viewBox).toBe("0 0 24 24");
    expect(MONOGRAMA.traco).toBe(2);
    // Coordenadas absolutas do traço (só M, H, V, h, v): com a meia-espessura, tudo fica entre 3 e 21.
    let x = 0;
    let y = 0;
    const xs: number[] = [];
    const ys: number[] = [];
    for (const [, cmd, n] of MONOGRAMA.tracos.matchAll(/([MHVhv])([\d.]+(?:\s[\d.]+)?)/g)) {
      const [a, b] = (n as string).split(/\s/).map(Number) as [number, number];
      if (cmd === "M") [x, y] = [a, b];
      if (cmd === "H") x = a;
      if (cmd === "V") y = a;
      if (cmd === "h") x += a;
      if (cmd === "v") y += a;
      xs.push(x);
      ys.push(y);
    }
    expect(Math.min(...xs) - 1).toBeGreaterThanOrEqual(3);
    expect(Math.max(...xs) + 1).toBeLessThanOrEqual(21);
    expect(Math.min(...ys) - 1).toBeGreaterThanOrEqual(3);
    expect(Math.max(...ys) + 1).toBeLessThanOrEqual(21);
  });
});

// ---------- Q01: service worker exercitado ----------

interface PedidoFalso {
  url: string;
  method?: string;
  mode?: string;
  headers?: Record<string, string>;
}

/** Roda o sw.js num contexto falso e devolve, para cada pedido, se o service worker respondeu (respondWith). */
function interceptados(codigo: string, pedidos: PedidoFalso[]): string[] {
  const ouvintes: Record<string, (e: unknown) => void> = {};
  const self = { location: { origin: "https://pedro.ailow.com.br" }, addEventListener: (t: string, f: (e: unknown) => void) => (ouvintes[t] = f) };
  const nada = () => new Promise(() => {});
  runInNewContext(codigo, { self, caches: { match: nada, open: nada, keys: nada }, fetch: nada, URL, Promise });
  const saida: string[] = [];
  for (const p of pedidos) {
    const h = new Map(Object.entries(p.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
    let respondeu = false;
    ouvintes.fetch?.({
      request: { url: p.url, method: p.method ?? "GET", mode: p.mode ?? "no-cors", headers: { has: (k: string) => h.has(k.toLowerCase()) } },
      respondWith: () => {
        respondeu = true;
      },
    });
    if (respondeu) saida.push(`${p.method ?? "GET"} ${p.url}`);
  }
  return saida;
}

const O = "https://pedro.ailow.com.br";
const NUNCA: PedidoFalso[] = [
  { url: `${O}/midia/fixado-00/video-720p.mp4` },
  { url: `${O}/midia/fixado-00/legenda.vtt` },
  { url: `${O}/midia/fixado-00/poster.webp` },
  { url: `${O}/midia-longa/a03-apresentacao/video-720p.mp4` },
  { url: `${O}/midia-longa/a03-apresentacao/legenda.pt.vtt` },
  { url: `${O}/midia-longa/a03-apresentacao/poster.webp` },
  { url: `${O}/cv/pedro-fernandes-cv-pt.pdf` },
  { url: `${O}/cv/pedro-fernandes-cv-pt.pdf`, mode: "navigate" },
  { url: `${O}/midia-longa/a03-apresentacao/video-720p.mp4`, mode: "navigate" },
  { url: `${O}/qualquer/coisa.MP4` },
  { url: `${O}/_astro/x.css`, headers: { Range: "bytes=0-1" } },
  { url: `${O}/`, mode: "navigate", method: "POST" },
  { url: "https://www.linkedin.com/in/pedro-fernand/", mode: "navigate" },
  { url: `${O}/robots.txt` },
];
const SEMPRE: PedidoFalso[] = [
  { url: `${O}/`, mode: "navigate" },
  { url: `${O}/en/cv/`, mode: "navigate" },
  { url: `${O}/_astro/Base.abc123.css` },
  { url: `${O}/icones/icone-192.png` },
  { url: `${O}/manifest.webmanifest` },
];

describe("service worker só de casca (Q01)", () => {
  const sw = ler("public-pedro/sw.js");

  it("não intercepta vídeo, legenda, mídia, PDF, Range, outra origem nem método diferente de GET", () => {
    expect(interceptados(sw, NUNCA)).toEqual([]);
  });

  it("atende as páginas (rede primeiro) e os estáticos da casca", () => {
    expect(interceptados(sw, SEMPRE)).toEqual(SEMPRE.map((p) => `GET ${p.url}`));
  });

  it("canário: sem a guarda de mídia, o mesmo teste pega o vídeo e a legenda sendo interceptados", () => {
    const quebrado = sw.replace("if (foraDoServiceWorker(req, url)) return;", "").replace("if (!estatico(url.pathname)) return;", "");
    expect(interceptados(quebrado, NUNCA).length).toBeGreaterThan(5);
  });

  it("cache com versão no nome e limpeza só das versões antigas do próprio pedro", () => {
    expect(sw).toMatch(/const VERSAO = "pedro-casca-v\d+";/);
    expect(sw).toContain('k.startsWith("pedro-") && k !== VERSAO');
  });
});

// ---------- nginx e CSP do PWA ----------

describe("nginx e CSP do pedro para o PWA", () => {
  const nginx = ler("ops/web/nginx.conf");
  const pedro = /server \{[\s\S]*?server_name pedro\.ailow\.com\.br;[\s\S]*?\n\}/.exec(nginx)?.[0] ?? "";
  const loc = (cab: string, server = pedro) =>
    new RegExp(`location ${cab.replace(/[.*/]/g, "\\$&")} \\{[\\s\\S]*?\\n    \\}`).exec(server)?.[0] ?? "";

  it("manifest servido como application/manifest+json e revalidado, com os cabeçalhos do pedro", () => {
    const b = loc("= /manifest.webmanifest");
    expect(b).toMatch(/types\s*\{\s*application\/manifest\+json\s+webmanifest;\s*\}/);
    expect(b).toMatch(/expires\s+-1;/);
    expect(b).toContain("include /etc/nginx/ailow/seguranca-pedro.conf;");
  });

  it("sw.js sem cache longo (o 7d das imagens não pega o service worker) e com os cabeçalhos do pedro", () => {
    const b = loc("= /sw.js");
    expect(b).toMatch(/expires\s+-1;/);
    expect(b).toContain("include /etc/nginx/ailow/seguranca-pedro.conf;");
    expect(b).not.toMatch(/expires\s+(7d|1y)/);
  });

  it("canário: sem o location próprio (ou com cache longo), a checagem do sw.js reprova", () => {
    expect(loc("= /sw.js", pedro.replace("location = /sw.js", "location = /x.js"))).toBe("");
    const longo = loc("= /sw.js", pedro.replace(/(location = \/sw\.js \{[\s\S]*?)expires -1;/, "$1expires 7d;"));
    expect(longo).toMatch(/expires\s+7d;/);
    expect(loc("= /sw.js")).not.toMatch(/expires\s+7d;/);
  });

  it("a CSP do pedro permite manifesto e service worker só da própria origem", () => {
    const csp = ler("ops/web/seguranca-pedro.conf");
    expect(csp).toContain("manifest-src 'self'");
    expect(csp).toContain("worker-src 'self'");
  });
});

// ---------- Build: Q01 (100% das páginas), Q02 (links), Q03, Q04/Q34, Q06 ----------

const temp = join(raiz, "test", ".tmp-build-pedro-r3s3");
rmSync(temp, { recursive: true, force: true });
const dist = join(temp, "dist-pedro");
const build = spawnSync(process.execPath, [join(raiz, "scripts", "build-pedro-teste.mjs")], {
  cwd: raiz,
  encoding: "utf8",
  timeout: 180_000,
  // O Vitest exporta NODE_ENV=test e as variáveis do Vite (DEV=1, PROD vazio, MODE=test, SSR, BASE_URL); herdadas,
  // elas fazem o Astro montar `import.meta.env.PROD` falso. O registro do service worker só existe no build de
  // produção (como no Docker e no E2E), então o build deste teste roda sem elas.
  env: {
    ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !["DEV", "PROD", "MODE", "SSR", "BASE_URL"].includes(k))),
    NODE_ENV: "production",
    ASTRO_TELEMETRY_DISABLED: "1",
    PEDRO_OUT_DIR: dist,
    PEDRO_CACHE_DIR: join(temp, "cache"),
  },
});
afterAll(() => rmSync(temp, { recursive: true, force: true }));

/** Problemas de links de uma página para o app instalado (lista vazia = ok). `existe` confere o destino no build. */
function problemasDeLinks(html: string, existe: (caminho: string) => boolean): string[] {
  const problemas: string[] = [];
  for (const m of html.matchAll(/<a\b([^>]*)>/g)) {
    const attrs = m[1] as string;
    const href = /\bhref="([^"]*)"/.exec(attrs)?.[1];
    if (href === undefined) continue;
    const alvo = /\btarget="([^"]*)"/.exec(attrs)?.[1];
    if (/^(mailto|tel):/.test(href) || href.startsWith("#")) continue;
    let caminho: string;
    if (href.startsWith("//")) {
      problemas.push(`URL sem protocolo (sai do escopo): ${href}`);
      continue;
    }
    if (/^https?:/i.test(href)) {
      const u = new URL(href);
      if (u.hostname !== "pedro.ailow.com.br") continue; // externo: sai do app de forma explícita
      if (u.protocol !== "https:") problemas.push(`link próprio sem https: ${href}`);
      caminho = u.pathname;
    } else if (href.startsWith("/")) caminho = href.split("#")[0]?.split("?")[0] as string;
    else {
      problemas.push(`link relativo (depende da página): ${href}`);
      continue;
    }
    if (alvo && alvo !== "_self") problemas.push(`link interno em nova aba (${alvo}): ${href}`);
    if (!caminho.startsWith(manifesto.scope)) problemas.push(`fora do scope ${manifesto.scope}: ${href}`);
    if (!existe(caminho)) problemas.push(`destino inexistente no build: ${href}`);
  }
  return problemas;
}

const existeNoBuild = (caminho: string) => {
  const limpo = decodeURIComponent(caminho).replace(/^\//, "");
  return existsSync(join(dist, limpo)) && (/\.[a-z0-9]+$/i.test(limpo) ? true : existsSync(join(dist, limpo, "index.html")));
};

describe("build do pedro com a casca da rodada 3", () => {
  it("o build isolado passa", () => {
    expect(build.status, `${build.stdout}\n${build.stderr}`).toBe(0);
  });

  it("100% das páginas: manifesto, apple-touch-icon, favicon, theme-color dos 2 temas, color-scheme e fundo inline", () => {
    const paginas = htmls(dist);
    expect(paginas.length).toBeGreaterThan(30);
    for (const p of paginas) {
      const html = readFileSync(p, "utf8");
      expect(html, p).toContain('<link rel="manifest" href="/manifest.webmanifest">');
      expect(html, p).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
      expect(html, p).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
      expect(html, p).toContain(`<meta name="theme-color" content="${GRAFITE}" media="(prefers-color-scheme: dark)">`);
      expect(html, p).toContain(`<meta name="theme-color" content="${ESTUDIO}" media="(prefers-color-scheme: light)">`);
      expect(html, p).toContain('<meta name="color-scheme" content="dark light">');
      expect(html, p).toContain(`html{background-color:${GRAFITE};color-scheme:dark}html[data-tema="claro"]{background-color:${ESTUDIO};color-scheme:light}`);
      // `/sw.js` na raiz: escopo `/` por padrão (o E2E confere o escopo registrado de verdade).
      expect(html, p).toContain('serviceWorker.register("/sw.js")');
    }
    for (const arq of ["manifest.webmanifest", "sw.js", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-maskable-512.png", "apple-touch-icon.png"]) {
      expect(existsSync(join(dist, arq)), arq).toBe(true);
    }
  });

  it("Q02: nenhum link interno fora do scope, relativo, sem protocolo, em nova aba ou para destino inexistente", () => {
    const achados = htmls(dist).flatMap((p) => problemasDeLinks(readFileSync(p, "utf8"), existeNoBuild).map((x) => `${p}: ${x}`));
    expect(achados).toEqual([]);
  });

  it("canário Q02: link interno com target=_blank, relativo, //host e para rota inexistente reprovam", () => {
    const ruim = '<a href="/cv/" target="_blank">a</a><a href="cv/">b</a><a href="//ailow.com.br/">c</a><a href="/nao-existe/">d</a><a href="https://pedro.ailow.com.br/cv/" target="_blank">e</a>';
    expect(problemasDeLinks(ruim, existeNoBuild)).toHaveLength(5);
    expect(problemasDeLinks('<a href="https://www.linkedin.com/in/x/" target="_blank">ok</a><a href="/cv/">ok</a>', existeNoBuild)).toEqual([]);
  });

  it("Q04/Q34: a marca (monograma + nome) é link para a home do idioma em toda página", () => {
    for (const p of htmls(dist)) {
      const html = readFileSync(p, "utf8");
      const en = /<html lang="en"/.test(html);
      const marca = /<a class="assinatura" href="([^"]+)" aria-label="([^"]+)">([\s\S]*?)<\/a>/.exec(html);
      expect(marca, p).not.toBeNull();
      expect(marca?.[1], p).toBe(en ? "/en/" : "/");
      expect(marca?.[2], p).toBe(en ? "Pedro Fernandes, Home" : "Pedro Fernandes, Início");
      expect(marca?.[3], p).toContain(`d="${MONOGRAMA.tracos}"`);
      expect(marca?.[3], p).toContain("Pedro Fernandes");
    }
  });

  it("Q06: a home PT e EN tem o vídeo A03 antes do h1, preload none, dimensões declaradas e a legenda do idioma como padrão", () => {
    for (const [rota, padrao] of [
      ["index.html", "pt-BR"],
      ["en/index.html", "en"],
    ] as const) {
      const html = readFileSync(join(dist, rota), "utf8");
      const video = /<video\b[^>]*>[\s\S]*?<\/video>/.exec(html)?.[0] ?? "";
      expect(video, rota).toMatch(/preload="none"/);
      expect(video, rota).toMatch(/width="1280" height="720"/);
      expect(video, rota).toContain('src="/midia-longa/a03-apresentacao/video-720p.mp4"');
      const trilhas = [...video.matchAll(/<track\b[^>]*>/g)].map((t) => t[0]);
      expect(trilhas, rota).toHaveLength(2);
      expect(trilhas.filter((t) => /\bdefault\b/.test(t)).map((t) => /srclang="([^"]+)"/.exec(t)?.[1]), rota).toEqual([padrao]);
      expect(html.indexOf("<video"), rota).toBeLessThan(html.indexOf("<h1"));
      expect(html, rota).not.toContain("quadro-play");
    }
  });
});

// ---------- Q07, Q08: conteúdo da home ----------

describe("home: frase e formação (Q07, Q08)", () => {
  // 2026-12-15 (prompt do Pedro): o título passou a ser "Gestor que desenvolve tecnologia." (EN sugerido por ele).
  // O subtítulo novo, também dele, diz "indústria e o varejo"; a trava de varejo continua no título e no corpo.
  it("PT diz 'Gestor que desenvolve tecnologia.' e EN 'I manage operations and build the software behind them.'; nada de varejo/retail no título nem no corpo", () => {
    const pt = lerArquivo("home.pt.md");
    const en = lerArquivo("home.en.md");
    expect(pt.dados.headline).toBe("Gestor que desenvolve tecnologia.");
    expect(en.dados.headline).toBe("I manage operations and build the software behind them.");
    for (const rel of ["home.pt.md", "home.en.md", "cv.pt.md", "cv.en.md"]) {
      const { dados, corpo } = lerArquivo(rel);
      expect(`${dados.headline}\n${corpo}`, rel).not.toMatch(/ind[úu]stria e (no )?varejo|industry and retail|in retail\b|no varejo/i);
    }
  });

  it("a formação da home só tem fatos do CV (instituição e ano na seção de formação) e a contagem vem do certificados.json", () => {
    const pares = [
      ["pt", ["UFC", "2021"], ["FGV", "2025"], ["FullCycle", "2026"]],
      ["en", ["UFC", "2021"], ["FGV", "2025"], ["FullCycle", "2026"]],
    ] as const;
    for (const [idioma, ...fatos] of pares) {
      const formacao = lerArquivo(`home.${idioma}.md`).dados.formacao as string[];
      expect(formacao).toHaveLength(3);
      const cv = lerArquivo(`cv.${idioma}.md`).corpo;
      fatos.forEach(([inst, ano], i) => {
        expect(formacao[i], idioma).toContain(inst);
        expect(formacao[i], idioma).toContain(ano);
        expect(cv, `${idioma}: ${inst} no CV`).toContain(inst);
      });
      expect(cv).toMatch(/UFC, 2021/);
      expect(cv).toMatch(/FGV, (fev\/2024–abr\/2025|Feb 2024–Apr 2025)/);
    }
    expect(certificados.itens.some((c) => c.emissor === "Geração Tech" && c.emissao === "2026-11")).toBe(true);
    expect(ler("src-pedro/components/paginas/Home.astro")).toContain("certificados.itens.length");
  });
});
