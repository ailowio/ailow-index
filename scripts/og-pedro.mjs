// Gera public-pedro/og/pedro.png (1200x630), a imagem do preview de links do subdomínio (W1-c).
// Uso: node scripts/og-pedro.mjs   (precisa do Chromium do Playwright: npx playwright install chromium)
// Só arquivos locais: fontes do @fontsource e as cores do Pulso. Sem foto, sem logo da Ailow, zero rede.
// Texto: só fatos da SPEC §1 (nome, cidade, vínculos). O PNG é versionado; test/pedro/og-pedro.test.ts confere.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const raiz = join(import.meta.dirname, "..");
const fonte = (pacote, arquivo) =>
  `data:font/woff2;base64,${readFileSync(join(raiz, "node_modules", "@fontsource", pacote, "files", arquivo)).toString("base64")}`;

const AMARELO = "#ffc400";
const GRAFITE = "#111214";
const ACO = "#9aa1a8";

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:"Barlow Condensed";font-weight:700;src:url(${fonte("barlow-condensed", "barlow-condensed-latin-700-normal.woff2")})}
@font-face{font-family:"Barlow";font-weight:400;src:url(${fonte("barlow", "barlow-latin-400-normal.woff2")})}
@font-face{font-family:"JetBrains Mono";font-weight:500;src:url(${fonte("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${GRAFITE};color:#fff;font-family:"Barlow",sans-serif;position:relative;overflow:hidden}
.pulso{position:absolute;left:0;right:0;bottom:70px;width:1200px;height:160px;fill:none;stroke-width:4}
.pulso .base{stroke:#4a5057}.pulso .luz{stroke:${AMARELO};stroke-dasharray:14 14;opacity:.6}
.conteudo{position:absolute;inset:120px 72px auto 72px}
h1{font-family:"Barlow Condensed";font-weight:700;font-size:132px;line-height:1;text-transform:uppercase;border-bottom:12px solid ${AMARELO};display:inline-block;padding-bottom:10px}
p{font-size:38px;line-height:1.35;color:${ACO};margin-top:36px}
.rodape{position:absolute;left:72px;bottom:36px;font-family:"JetBrains Mono";font-size:26px;color:${ACO};letter-spacing:.04em}
.rodape b{color:${AMARELO};font-weight:500}
</style></head><body>
<svg class="pulso" viewBox="0 0 360 96" preserveAspectRatio="none"><path class="base" d="M0 48h220l16-32 24 64 20-48 12 16h68"/><path class="luz" d="M0 48h220l16-32 24 64 20-48 12 16h68"/></svg>
<div class="conteudo"><h1>Pedro Fernandes</h1><p>Fortaleza-CE · Fundador da Ailow</p></div>
<div class="rodape"><b>pedro</b>.ailow.com.br</div>
</body></html>`;

const saida = join(raiz, "public-pedro", "og", "pedro.png");
mkdirSync(join(raiz, "public-pedro", "og"), { recursive: true });
console.log("passo 1/2: abrindo o Chromium local");
// OG_CHROMIUM: caminho de um Chromium local, se a revisão do Playwright instalado não bater com a do pacote.
const navegador = await chromium.launch(process.env.OG_CHROMIUM ? { executablePath: process.env.OG_CHROMIUM } : {});
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await pagina.setContent(html, { waitUntil: "load" });
await pagina.evaluate(() => document.fonts.ready);
await pagina.screenshot({ path: saida, type: "png" });
await navegador.close();
console.log(`passo 2/2: OK, ${saida}`);
