// Funções puras da colheita do portfólio (skill atualizar-portfolio). Testes: test/colheita.test.ts.
// Nada aqui grava arquivo nem chama rede: o CLI (scripts/colheita.mjs) junta as peças.
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

/** Ordem importa: o mais específico primeiro. Marcadores sem dígito, para a máscara ser idempotente. */
const MASCARAS = [
  [/eyJ[\w-]{5,}\.[\w-]{5,}\.[\w-]{5,}/g, "[jwt]"],
  [/\b(?:sk-[\w-]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|xox[abpr]-[\w-]{10,}|AKIA[0-9A-Z]{16}|sbp_\w{20,})/g, "[segredo]"],
  [/(Bearer\s+)[\w.~+/=-]+/gi, "$1[segredo]"],
  [/\b([A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|PEPPER|API_KEY|PRIVATE_KEY)[A-Z0-9_]*\s*[=:]\s*)[^\s,;]+/gi, "$1[segredo]"],
  [/\b((?:senha|password)\s*[:=]\s*)[^\s,;]+/gi, "$1[segredo]"],
  [/\b[a-z0-9]{20}\.supabase\.co\b/g, "[projeto].supabase.co"],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[email]"],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[ip]"],
  [/(?:\+?55\s?)?(?:\(\d{2}\)|\b\d{2})\s?9?\d{4}[\s-]?\d{4}\b/g, "[telefone]"],
  [/\b\d{8,}\b/g, "[numero]"],
];

/** Tira o que nunca pode chegar ao digest: segredo, id, contato, endereço de máquina. */
export function mascarar(texto) {
  let t = String(texto ?? "");
  for (const [re, troca] of MASCARAS) t = t.replace(re, troca);
  return t;
}

const MESES = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const RE_CARIMBO =
  /<timestamp>\s*\w+,\s+(\w{3})\s+(\d{1,2}),\s+(\d{4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)\s+\(UTC([+-]\d{1,2})(?::(\d{2}))?\)\s*<\/timestamp>/;

/** O Cursor não grava horário por linha: o carimbo vem dentro do texto da pergunta. */
export function dataCursor(texto) {
  const m = RE_CARIMBO.exec(texto ?? "");
  if (!m) return null;
  const [, mes, dia, ano, h, min, ampm, fuso, fusoMin] = m;
  let hora = Number(h) % 12;
  if (ampm === "PM") hora += 12;
  const sinal = fuso.startsWith("-") ? -1 : 1;
  const offsetMin = Number(fuso) * 60 + sinal * Number(fusoMin ?? 0);
  const utc = Date.UTC(Number(ano), MESES[mes], Number(dia), hora, Number(min)) - offsetMin * 60_000;
  return new Date(utc);
}

const RUIDO =
  /^\s*<(system-reminder|local-command|command-name|command-message|command-args|task-notification|hook_|EXTREMELY_IMPORTANT)|^\s*Caveat:|^\s*\[Request interrupted/i;

function textoDe(conteudo) {
  if (typeof conteudo === "string") return conteudo;
  if (!Array.isArray(conteudo)) return "";
  return conteudo
    .filter((p) => p && p.type === "text")
    .map((p) => p.text ?? "")
    .join("\n");
}

function ferramentasDe(conteudo) {
  if (!Array.isArray(conteudo)) return [];
  return conteudo.filter((p) => p && p.type === "tool_use").flatMap((p) => caminhosDasFerramentas(p.input));
}

/** Caminhos citados por uma chamada de ferramenta: servem para achar os repositórios tocados. */
export function caminhosDasFerramentas(input) {
  if (!input || typeof input !== "object") return [];
  return ["path", "file_path", "target_directory", "cwd", "notebook_path"]
    .map((k) => input[k])
    .filter((v) => typeof v === "string" && v.length > 0);
}

function parse(linha) {
  try {
    return JSON.parse(linha);
  } catch {
    return null;
  }
}

/** Uma conversa do Cursor (agent-transcripts/*.jsonl), só a partir de `desde`, mascarada. */
export function lerCursor(linhas, desde) {
  const turnos = [];
  const caminhos = new Set();
  let quando = null;
  for (const linha of linhas) {
    const o = parse(linha);
    if (!o?.message) continue;
    const bruto = textoDe(o.message.content);
    if (o.role === "user") {
      quando = dataCursor(bruto) ?? quando;
      if (!quando || quando < desde) continue;
      const q = /<user_query>\s*([\s\S]*?)\s*<\/user_query>/.exec(bruto);
      const texto = (q ? q[1] : bruto.replace(/<timestamp>[\s\S]*?<\/timestamp>/, "")).trim();
      if (texto && !RUIDO.test(texto)) turnos.push({ papel: "user", quando: quando.toISOString(), texto: mascarar(texto) });
    } else if (o.role === "assistant") {
      if (!quando || quando < desde) continue;
      for (const c of ferramentasDe(o.message.content)) caminhos.add(c);
      const texto = bruto.trim();
      if (texto) turnos.push({ papel: "assistant", quando: quando.toISOString(), texto: mascarar(texto) });
    }
  }
  return { turnos, caminhos: [...caminhos] };
}

/** Uma sessão do Claude Code (~/.claude/projects/<pasta>/*.jsonl), só a partir de `desde`, mascarada. */
export function lerClaude(linhas, desde) {
  const turnos = [];
  const caminhos = new Set();
  for (const linha of linhas) {
    const o = parse(linha);
    if (!o || (o.type !== "user" && o.type !== "assistant") || !o.timestamp || o.isSidechain || o.isMeta) continue;
    const quando = new Date(o.timestamp);
    if (Number.isNaN(quando.getTime()) || quando < desde) continue;
    if (typeof o.cwd === "string") caminhos.add(o.cwd);
    const conteudo = o.message?.content;
    if (o.type === "user" && Array.isArray(conteudo) && conteudo.some((p) => p?.type === "tool_result")) continue;
    for (const c of ferramentasDe(conteudo)) caminhos.add(c);
    const texto = textoDe(conteudo).trim();
    if (!texto || RUIDO.test(texto)) continue;
    turnos.push({ papel: o.type, quando: quando.toISOString(), texto: mascarar(texto) });
  }
  return { turnos, caminhos: [...caminhos] };
}

/** Sobe a partir de um caminho até a pasta com `.git` (pasta, ou arquivo no caso de worktree). */
export function raizGit(caminho) {
  let dir = resolve(caminho);
  while (!existsSync(dir)) {
    const pai = dirname(dir);
    if (pai === dir) return null;
    dir = pai;
  }
  for (;;) {
    if (existsSync(resolve(dir, ".git"))) return dir;
    const pai = dirname(dir);
    if (pai === dir) return null;
    dir = pai;
  }
}

/** Linhas da tabela do DIARIO-POSTS.md da bancada (coluna 1 = `dd/mm hh:mm`, fuso -03) a partir de `desde`. */
export function linhasDoDiarioDePosts(md, desde) {
  const ano = desde.getUTCFullYear();
  return String(md)
    .split(/\r?\n/)
    .filter((l) => {
      const m = /^\|\s*(\d{2})\/(\d{2})(?:\s+(\d{1,2}):(\d{2}))?\s*\|/.exec(l);
      if (!m) return false;
      const [, d, mes, h = "23", min = "59"] = m;
      const quando = new Date(Date.UTC(ano, Number(mes) - 1, Number(d), Number(h) + 3, Number(min)));
      return quando >= desde;
    })
    .map(mascarar);
}
