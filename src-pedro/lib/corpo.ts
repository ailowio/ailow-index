/** Funções puras sobre o corpo (Markdown ou o HTML já renderizado) das páginas de conteúdo. */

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
