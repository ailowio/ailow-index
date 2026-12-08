import * as astroContent from "astro:content";
import type { z } from "astro/zod";
import { carregarFeed } from "../../src/changelog/carregar";
import type { Idioma } from "../config/site";
import {
  esquemaCase,
  esquemaCv,
  esquemaHome,
  esquemaMidia,
  esquemaPara,
  esquemaTrajetoria,
} from "../conteudo/esquemas";

/**
 * Leitura do conteúdo em `content/pedro/` pelas coleções do Astro (ids "<caminho>.<idioma>").
 * Tipagem: o `astro check` do repositório só conhece as coleções do apex (`src/content.config.ts`, tipos gerados
 * por `astro sync`), não as do subdomínio (`src-pedro/content.config.ts`). Por isso a chamada vai por uma
 * assinatura frouxa e o `data` é lido de novo pelo MESMO esquema do build: o tipo sai do esquema, não de um cast.
 */
type Conteudo = Awaited<ReturnType<typeof astroContent.render>>["Content"];
const colecoes = astroContent as unknown as {
  getEntry(colecao: string, id: string): Promise<{ data: unknown } | undefined>;
  render(entrada: unknown): Promise<{ Content: Conteudo }>;
};

async function ler<E extends z.ZodType>(colecao: string, id: string, esquema: E) {
  const entrada = await colecoes.getEntry(colecao, id);
  if (!entrada) throw new Error(`conteúdo ausente: ${colecao}/${id}`);
  const { Content } = await colecoes.render(entrada);
  return { dados: esquema.parse(entrada.data) as z.infer<E>, Content };
}

export const lerHome = (idioma: Idioma) => ler("home", `home.${idioma}`, esquemaHome);
export const lerCase = (slug: string, idioma: Idioma) => ler("cases", `cases/${slug}.${idioma}`, esquemaCase);
export const lerPara = (familia: string, idioma: Idioma) => ler("para", `para/${familia}.${idioma}`, esquemaPara);
export const lerCv = (idioma: Idioma) => ler("cv", `cv.${idioma}`, esquemaCv);
/** Markdown cru do CV (sem o frontmatter): a UI lê a estrutura dele em `lib/cv-estrutura.ts`. */
export async function lerCvMarkdown(idioma: Idioma): Promise<string> {
  const entrada = await colecoes.getEntry("cv", `cv.${idioma}`);
  const corpo = (entrada as { body?: string } | undefined)?.body;
  if (!corpo) throw new Error(`corpo do CV ausente: cv.${idioma}`);
  return corpo;
}
export const lerTrajetoria = (idioma: Idioma = "pt") => ler("trajetoria", `trajetoria.${idioma}`, esquemaTrajetoria);
export const lerMidia = (idioma: Idioma = "pt") => ler("midia", `midia.${idioma}`, esquemaMidia);

/** Números das entradas do diário que aparecem no `/diario` do subdomínio (confirmadas e visíveis em `pedro`). */
export async function entradasVisiveis(): Promise<Set<number>> {
  const { prs } = await carregarFeed("pedro");
  return new Set(prs.map((p) => p.numero));
}
