import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { esquemaCase, esquemaCv, esquemaHome, esquemaMidia, esquemaPara, esquemaTrajetoria } from "../../src-pedro/conteudo/esquemas";
import { type Mapa, type Valor, lerMd } from "./frontmatter-mini";

/** Acesso ao disco compartilhado pelos testes de conteúdo (W6). Nada aqui importa `astro:content`. */
export const RAIZ = resolve(import.meta.dirname, "../..");
export const CONTEUDO = join(RAIZ, "content", "pedro");

export const lerTexto = (rel: string): string => readFileSync(join(CONTEUDO, rel), "utf8");
export const lerJson = <T = unknown>(rel: string): T => JSON.parse(lerTexto(rel)) as T;

/** Caminhos relativos (com `/`) de todo `.md` de `content/pedro/`. */
export function arquivosMd(dir = CONTEUDO): string[] {
  const saida: string[] = [];
  for (const nome of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, nome.name);
    if (nome.isDirectory()) saida.push(...arquivosMd(p));
    else if (nome.name.endsWith(".md")) saida.push(relative(CONTEUDO, p).split("\\").join("/"));
  }
  return saida.sort();
}

export const idiomaDe = (rel: string): "pt" | "en" => (rel.endsWith(".en.md") ? "en" : "pt");

/** O esquema de cada tipo de arquivo, pelo caminho. */
export function esquemaDe(rel: string) {
  if (rel.startsWith("cases/")) return esquemaCase;
  if (rel.startsWith("para/")) return esquemaPara;
  if (rel.startsWith("home.")) return esquemaHome;
  if (rel.startsWith("cv.")) return esquemaCv;
  if (rel.startsWith("trajetoria.")) return esquemaTrajetoria;
  if (rel.startsWith("midia.")) return esquemaMidia;
  throw new Error(`arquivo de conteúdo sem esquema: ${rel}`);
}

export const lerArquivo = (rel: string) => lerMd(lerTexto(rel));

/** Todo id de evidência citado no frontmatter e nos JSON de conteúdo (`evidencia`, `evidencias`, requisitos, stack). */
export function idsCitados(dados: Valor): string[] {
  const achados: string[] = [];
  const andar = (v: Valor, chave?: string) => {
    if (Array.isArray(v)) for (const x of v) andar(x, chave);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) andar(x, k);
    else if (typeof v === "string" && (chave === "evidencia" || chave === "evidencias")) achados.push(v);
  };
  andar(dados);
  return achados;
}

export interface EntradaFeed {
  numero: number;
  verificacao: string;
  visibilidade: string[];
}

/** Entradas de `src/content/prs/` (só os 3 campos que o conteúdo do Pedro precisa conferir). */
export function entradasDoFeed(): EntradaFeed[] {
  const dir = join(RAIZ, "src", "content", "prs");
  return readdirSync(dir)
    .filter((n) => n.endsWith(".md"))
    .map((n) => {
      const fm = (/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, n), "utf8")) as RegExpExecArray)[1] as string;
      const campo = (c: string) => new RegExp(`^${c}:\\s*(.+?)\\s*$`, "m").exec(fm)?.[1];
      const vis = campo("visibilidade");
      return {
        numero: Number(campo("numero")),
        verificacao: campo("verificacao") ?? "",
        visibilidade: vis ? vis.replace(/[[\]\s]/g, "").split(",") : ["ailow", "pedro"],
      };
    });
}

export type { Mapa, Valor };
