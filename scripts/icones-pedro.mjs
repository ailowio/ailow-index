// Gera os ícones do pedro.ailow.com.br (rodada 3, Q01/Q04) a partir do monograma "PF"
// (src-pedro/components/monograma.ts, a mesma fonte do cabeçalho): traço amarelo (--amarelo) sobre o grafite
// (--grafite), com a barra de acento embaixo, como os ladrilhos da grade de ícones.
// Saídas: public-pedro/favicon.svg, public-pedro/favicon-32.png, public-pedro/apple-touch-icon.png e os 3 ícones
// do PWA em public-pedro/icones/. Rodar à mão quando o monograma ou os tokens mudarem:
//   node --experimental-strip-types scripts/icones-pedro.mjs
// Usa o sharp que já vem com o Astro (dependência opcional dele, como scripts/icones.mjs); o resultado é commitado e
// conferido por test/pedro/r3-casca-pwa.test.ts, que não depende do sharp.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { MONOGRAMA } from "../src-pedro/components/monograma.ts";

const raiz = join(import.meta.dirname, "..");
const tokens = readFileSync(join(raiz, "src/styles/tokens.css"), "utf8");
const token = (nome) => tokens.match(new RegExp(`--${nome}:\\s*(#[0-9a-f]{6})`, "i"))[1].toLowerCase();
const AMARELO = token("amarelo");
const GRAFITE = token("grafite");

// Bloco desenhado, em unidades da grade 24: as letras (com as pontas quadradas) ocupam x 3–21 e y 4–20; a barra
// de acento fica 1,5 abaixo, com a espessura do traço. O bloco inteiro (y 4–23,5) é centrado no ícone.
const BLOCO = { x0: 3, x1: 21, y0: 4, y1: 23.5 };
const BARRA = { x: 3, y: 21.5, l: 18, a: MONOGRAMA.traco };

/** SVG quadrado de lado 1000: fundo grafite (raio opcional) e o bloco ocupando `fracao` do lado na largura. */
function svgIcone(fracao, raio = 0) {
  const escala = (1000 * fracao) / (BLOCO.x1 - BLOCO.x0);
  const cx = (BLOCO.x0 + BLOCO.x1) / 2;
  const cy = (BLOCO.y0 + BLOCO.y1) / 2;
  const transform = `translate(500 500) scale(${escala.toFixed(4)}) translate(${-cx} ${-cy})`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">` +
    `<rect width="1000" height="1000" rx="${raio}" fill="${GRAFITE}"/>` +
    `<g transform="${transform}">` +
    `<path d="${MONOGRAMA.tracos}" fill="none" stroke="${AMARELO}" stroke-width="${MONOGRAMA.traco}" stroke-linecap="square" stroke-linejoin="miter"/>` +
    `<rect x="${BARRA.x}" y="${BARRA.y}" width="${BARRA.l}" height="${BARRA.a}" fill="${AMARELO}"/>` +
    `</g></svg>\n`
  );
}

async function png(svg, lado, destino) {
  await sharp(Buffer.from(svg), { density: 72 * Math.max(1, lado / 1000) * 4 })
    .resize(lado, lado)
    .flatten({ background: GRAFITE })
    .png({ compressionLevel: 9, palette: false })
    .toFile(join(raiz, destino));
  console.log(`ok ${destino} ${lado}px`);
}

mkdirSync(join(raiz, "public-pedro/icones"), { recursive: true });
// Favicon: cantos arredondados (aba do navegador nos 2 temas); PNG 32 como reserva.
writeFileSync(join(raiz, "public-pedro/favicon.svg"), svgIcone(0.78, 180));
console.log("ok public-pedro/favicon.svg");
await png(svgIcone(0.8), 32, "public-pedro/favicon-32.png");
// iOS e Android arredondam sozinhos: quadrado cheio.
await png(svgIcone(0.62), 180, "public-pedro/apple-touch-icon.png");
await png(svgIcone(0.62), 192, "public-pedro/icones/icone-192.png");
await png(svgIcone(0.62), 512, "public-pedro/icones/icone-512.png");
// Maskable: o bloco inteiro (cantos incluídos) cabe no círculo de 40% do lado (zona segura de 80% de diâmetro).
await png(svgIcone(0.48), 512, "public-pedro/icones/icone-maskable-512.png");
