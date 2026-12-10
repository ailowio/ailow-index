// Gera os PDFs do CV do subdomínio a partir do dist-pedro (W8, D-P06). Precisa de `npm run build:pedro` antes e do
// Chromium do Playwright. Os PDFs são versionados em public-pedro/cv/ (a imagem roda em Alpine, sem navegador);
// cv.pdf.json carimba o hash da fonte de cada um e test/pedro/cv-pdf.test.ts reprova PDF desatualizado.
// Uso: node scripts/pedro-cv-pdf.mjs [porta]   (padrão 4331; a 4329 é o site e a 4330 o E2E)
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { contarPaginas, hashDasFontes, listarPdfs } from "./pedro-cv-fontes.mjs";

const raiz = join(import.meta.dirname, "..");
const porta = process.argv[2] ?? "4331";
const base = `http://127.0.0.1:${porta}`;
const pdfs = listarPdfs(raiz);

try {
  statSync(join(raiz, "dist-pedro"));
} catch {
  console.error("pedro-cv-pdf: sem dist-pedro (rode `npm run build:pedro` antes)");
  process.exit(1);
}

console.log(`passo 1/4: subindo o servidor estático do dist-pedro na porta ${porta}`);
const servidor = spawn(process.execPath, [join(raiz, "scripts", "servir-estatico.mjs"), "dist-pedro", porta], { cwd: raiz, stdio: "inherit" });
let navegador;
try {
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/cv/`)).ok) break;
    } catch {
      /* ainda subindo */
    }
    if (i > 50) throw new Error("o servidor não respondeu em 10 s");
    await new Promise((ok) => setTimeout(ok, 200));
  }

  console.log("passo 2/4: abrindo o Chromium local");
  navegador = await chromium.launch(process.env.OG_CHROMIUM ? { executablePath: process.env.OG_CHROMIUM } : {});
  const pagina = await navegador.newPage();
  mkdirSync(join(raiz, "public-pedro", "cv"), { recursive: true });

  console.log(`passo 3/4: gerando ${pdfs.length} PDFs`);
  const manifesto = {};
  for (const p of pdfs) {
    await pagina.goto(`${base}${p.rota}`, { waitUntil: "load" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    // Rodada 3 (Q12): a foto do papel é o JPEG do <source media="print">; espera ele carregar antes de imprimir.
    await pagina.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0) && /\.jpg$/.test(document.querySelector("img.cv-foto")?.currentSrc ?? ""), null, { timeout: 10_000 });
    // preferCSSPageSize: o @page do pedro.css manda (A4, margem 14 mm).
    await pagina.pdf({ path: join(raiz, p.arquivo), format: "A4", printBackground: false, preferCSSPageSize: true });
    const bytes = readFileSync(join(raiz, p.arquivo));
    const paginas = contarPaginas(bytes);
    manifesto[p.arquivo.split("/").pop()] = { rota: p.rota, fonte_sha256: hashDasFontes(raiz, p.fontes), paginas };
    console.log(`  ${p.arquivo}: ${paginas} página(s), ${(bytes.length / 1024).toFixed(1)} KB`);
  }

  console.log("passo 4/4: gravando cv.pdf.json");
  writeFileSync(join(raiz, "public-pedro", "cv", "cv.pdf.json"), `${JSON.stringify(manifesto, null, 2)}\n`);
  console.log("OK");
} finally {
  await navegador?.close();
  servidor.kill();
}
