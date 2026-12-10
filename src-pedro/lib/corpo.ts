/** Funções puras sobre o corpo (Markdown ou o HTML já renderizado) das páginas de conteúdo. */
import { CAPITULOS_NARRATIVO, LINHA_DO_TEMPO_MIN, SECOES_CASE } from "../conteudo/esquemas";

/**
 * Problemas dos H2 de um case (lista vazia = ok). Sem `formato`, vale a ordem fechada da W4; com `narrativo`,
 * capítulos próprios: de `CAPITULOS_NARRATIVO.min` a `.max`, sem título repetido.
 */
export function problemasDeSecoesCase(h2s: string[], idioma: "pt" | "en", formato: string | undefined): string[] {
  if (formato === undefined) {
    const esperado = SECOES_CASE[idioma];
    return h2s.join("|") === esperado.join("|") ? [] : [`template fixo esperado: ${esperado.join(" → ")}; veio: ${h2s.join(" → ")}`];
  }
  // O formato `fluxo` (case 02) segue a mesma regra de capítulos do narrativo.
  if (formato !== "narrativo" && formato !== "fluxo") return [`formato desconhecido: ${formato}`];
  const problemas: string[] = [];
  const { min, max } = CAPITULOS_NARRATIVO;
  if (h2s.length < min || h2s.length > max) problemas.push(`${formato} pede de ${min} a ${max} capítulos; veio ${h2s.length}`);
  const repetidos = h2s.filter((t, i) => h2s.indexOf(t) !== i);
  if (repetidos.length) problemas.push(`capítulo repetido: ${repetidos.join(", ")}`);
  return problemas;
}

/** Problemas da linha do tempo de um case narrativo, dado o número de capítulos (H2) do corpo. */
export function problemasDaLinhaDoTempo(itens: ReadonlyArray<{ capitulo: number }>, capitulos: number): string[] {
  const problemas: string[] = [];
  if (itens.length < LINHA_DO_TEMPO_MIN) problemas.push(`linha do tempo pede ao menos ${LINHA_DO_TEMPO_MIN} marcos; veio ${itens.length}`);
  for (const i of itens) if (i.capitulo > capitulos) problemas.push(`marco aponta para o capítulo ${i.capitulo}, e há ${capitulos}`);
  return problemas;
}

const ENTIDADES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'" };

/** Capítulos do HTML renderizado: cada `<h2 id>` vira {id, texto} (sem tags internas). H2 sem id não vira link. */
export function capitulosDoHtml(html: string): Array<{ id: string; texto: string }> {
  return [...html.matchAll(/<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({
    id: m[1] as string,
    texto: (m[2] as string)
      .replace(/<[^>]+>/g, "")
      .replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, (e) => ENTIDADES[e] ?? e)
      .trim(),
  }));
}

/** Títulos H2 do Markdown, na ordem, ignorando blocos de código cercados. */
export function h2sDoMarkdown(md: string): string[] {
  const saida: string[] = [];
  let cerca = false;
  for (const linha of md.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(linha)) cerca = !cerca;
    else if (!cerca) {
      const m = /^##\s+(.+?)\s*#*\s*$/.exec(linha);
      if (m) saida.push(m[1] as string);
    }
  }
  return saida;
}

export interface SecaoHtml {
  /** O elemento `<h2 …>…</h2>` inteiro. */
  titulo: string;
  /** Tudo até o próximo `<h2` (ou o fim). */
  corpo: string;
}

/** Divide o HTML renderizado nas seções iniciadas por `<h2`: o que vem antes do primeiro vira `intro`. */
export function dividirPorH2(html: string): { intro: string; secoes: SecaoHtml[] } {
  const partes = html.split(/(?=<h2[\s>])/);
  const primeira = partes[0] ?? "";
  const temIntro = !/^<h2[\s>]/.test(primeira);
  const intro = temIntro ? primeira : "";
  const secoes = partes.slice(temIntro ? 1 : 0).map((p) => {
    const fim = p.indexOf("</h2>") + "</h2>".length;
    return { titulo: p.slice(0, fim), corpo: p.slice(fim) };
  });
  return { intro, secoes };
}
