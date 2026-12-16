import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Varreduras sobre o dist-pedro, compartilhadas pelo build real e pelos canários. */

export function arquivos(dir: string, sufixo?: string): string[] {
  const saida: string[] = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) saida.push(...arquivos(p, sufixo));
    else if (!sufixo || nome.endsWith(sufixo)) saida.push(p);
  }
  return saida;
}

export const htmls = (dist: string) => arquivos(dist, ".html");

const ROBOTS = /<meta\s+name="robots"\s+content="noindex, nofollow"\s*\/?>/i;

/** HTMLs sem `<meta name="robots" content="noindex, nofollow">` (D-P02: 100% das páginas). */
export function htmlsComIndexacaoAberta(dist: string): string[] {
  return htmls(dist).filter((f) => !ROBOTS.test(readFileSync(f, "utf8")));
}

/** HTMLs com `{{PREENCHER` cru (D-P07). */
export function htmlsComPreencherCru(dist: string): string[] {
  return arquivos(dist).filter((f) => /\.(html|json|txt|xml)$/.test(f) && readFileSync(f, "utf8").includes("{{PREENCHER"));
}

/**
 * Linguagem de candidatura (revisão de 2026-12-15): anúncio de busca, cargo desejado, lacuna de currículo com prazo.
 * A busca por emprego fica discreta em toda superfície pública.
 */
export const RE_CANDIDATURA =
  /procuro (fun[çc]|vaga|oportunidade)|builder|para a sua vaga|para vagas|descri[çc](?:ão|ões) (?:reais )?de vagas?|\bvagas?\b|candidatura|me candidat|candidato a |dispon[íi]vel para|em busca de|o que ainda falta e o plano|\bLacuna\b|looking for|for your role|for roles in|this role|job descriptions?|job postings?|open to work|available for|what I (?:still )?lack|what is still missing and the plan/i;

/** Texto visível de um HTML (sem script, style e tags). */
export function textoVisivel(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

/** HTMLs (fora do diário, que preserva o histórico literal) com linguagem de candidatura no texto ou nos metadados. */
export function htmlsComCandidatura(dist: string): string[] {
  const achados: string[] = [];
  for (const f of htmls(dist)) {
    if (/[\\/]diario[\\/]/.test(f)) continue;
    const html = readFileSync(f, "utf8");
    const metas = [...html.matchAll(/<meta\b[^>]*?\bcontent="([^"]*)"/gi), ...html.matchAll(/<title\b[^>]*>([^<]*)/gi)].map((m) => m[1]).join(" ");
    const m = RE_CANDIDATURA.exec(`${textoVisivel(html)} ${metas}`);
    if (m) achados.push(`${f}: ${m[0]}`);
  }
  return achados;
}

/** Arquivos de sitemap no dist (D-P02: nenhum). */
export function sitemaps(dist: string): string[] {
  return arquivos(dist).filter((f) => /sitemap/i.test(f));
}

/** URLs absolutas carregadas pela página (src, href de link/stylesheet, srcset) que não são do próprio site (ADR 005). */
export function carregamentosDeTerceiros(dist: string): string[] {
  const achados: string[] = [];
  for (const f of htmls(dist)) {
    const html = readFileSync(f, "utf8");
    for (const m of html.matchAll(/<(?:script|img|source|iframe|video|audio|link)\b[^>]*?\b(?:src|href|srcset|poster)="(https?:\/\/[^"]+)"/gi)) {
      // <link rel="canonical|alternate"> não carrega nada.
      const tag = m[0];
      if (/<link\b/i.test(tag) && /rel="(?:canonical|alternate|me)"/i.test(tag)) continue;
      achados.push(`${f}: ${m[1]}`);
    }
    for (const m of html.matchAll(/url\(\s*["']?(https?:\/\/[^)"']+)/gi)) achados.push(`${f}: ${m[1]}`);
  }
  return achados;
}
