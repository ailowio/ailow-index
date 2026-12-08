// Varredura da revisão independente (PLANEJADORA). Somente leitura: lê HTML/TXT de um build e imprime contagens.
// Uso: node docs/pedro/review/varredura.mjs <dist-pedro> [<dist-ailow>]
// Não imprime trechos de segredo: para padrões sensíveis mostra só arquivo e tipo.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const [distPedro, distAilow] = process.argv.slice(2);
if (!distPedro || !existsSync(distPedro)) {
  console.error("uso: node varredura.mjs <dist-pedro> [<dist-ailow>]");
  process.exit(2);
}

function arquivos(dir, ext) {
  const out = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) out.push(...arquivos(p, ext));
    else if (ext.some((e) => nome.endsWith(e))) out.push(p);
  }
  return out;
}

const SENSIVEIS = [
  ["IPv4", /\b(?:\d{1,3}\.){3}\d{1,3}\b/],
  ["sk-", /\bsk-[A-Za-z0-9_-]{20,}/],
  ["token GitHub", /\bgh[pousr]_[A-Za-z0-9]{20,}/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ/],
  ["Supabase", /\b[a-z0-9]{20}\.supabase\.co\b/i],
  ["MQTT tópico", /\b[a-z0-9_-]+\/[a-z0-9_-]+\/(?:status|telemetria|contagem|cmd|data)\b/i],
  ["CPF", /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/],
  ["CNPJ", /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/],
  ["id longo (app/projeto)", /\b\d{13,16}\b/],
  ["grafia ilo.", /(?<![a-z])ilo(?:\.(?:com|io)\b|-?(?:cloud|pulse|index)\b)/i],
  ["PSM", /\bPSM\b/],
];

function texto(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ");
}

function varrer(dist, rotulo, exigirNoindex) {
  const htmls = arquivos(dist, [".html"]);
  const semNoindex = [];
  const preencher = [];
  const autodidata = [];
  const sens = [];
  for (const f of htmls) {
    const h = readFileSync(f, "utf8");
    const rel = relative(dist, f);
    if (exigirNoindex && !/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex[^"']*nofollow/i.test(h)) {
      semNoindex.push(rel);
    }
    if (h.includes("{{PREENCHER")) preencher.push(rel);
    const t = texto(h);
    const nAuto = (t.match(/autodidat|self-taught/gi) || []).length;
    if (nAuto) autodidata.push(`${rel}×${nAuto}`);
    for (const [tipo, re] of SENSIVEIS) if (re.test(t)) sens.push(`${rel}: ${tipo}`);
  }
  console.log(`\n== ${rotulo} (${dist}) — ${htmls.length} HTML`);
  if (exigirNoindex) console.log(`sem noindex,nofollow: ${semNoindex.length}`, semNoindex.slice(0, 20));
  console.log(`{{PREENCHER cru: ${preencher.length}`, preencher.slice(0, 20));
  console.log(`autodidata/self-taught: ${autodidata.length} arquivo(s)`, autodidata);
  console.log(`padrões sensíveis: ${sens.length}`, sens.slice(0, 40));
  const robots = join(dist, "robots.txt");
  if (existsSync(robots)) console.log("robots.txt:", JSON.stringify(readFileSync(robots, "utf8")));
  else console.log("robots.txt: AUSENTE");
  console.log("sitemap.xml:", existsSync(join(dist, "sitemap.xml")) ? "PRESENTE" : "ausente");
  const pdfs = arquivos(dist, [".pdf"]).map((p) => {
    const b = readFileSync(p, "latin1");
    const paginas = (b.match(/\/Type\s*\/Page(?![s])/g) || []).length;
    return `${relative(dist, p)}: ${paginas} pág.`;
  });
  if (pdfs.length) console.log("PDFs:", pdfs);
}

varrer(distPedro, "pedro", true);
if (distAilow && existsSync(distAilow)) varrer(distAilow, "ailow", false);
