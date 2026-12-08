import { partes } from "./preencher";

/**
 * D-P07: plugin hast local (sem dependência) que troca `{{PREENCHER: ...}}` dos corpos em Markdown pelo selo
 * "pendente". No Astro 7 o processador padrão de Markdown é o Sätteri, que aceita plugins hast (a API de
 * `markdown.rehypePlugins` só existe no processador `unified`, que não está instalado). A árvore é a hast padrão.
 */

/** Nó mínimo da árvore hast. */
export interface NoHast {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: NoHast[];
}

/** Os nós que substituem um texto com marcador; `null` se o texto não tem nenhum. */
export function nosDoTexto(valor: string): NoHast[] | null {
  const ps = partes(valor);
  if (!ps.some((p) => p.tipo === "pendente")) return null;
  return ps.map((p) =>
    p.tipo === "texto"
      ? { type: "text", value: p.texto }
      : {
          type: "element",
          tagName: "span",
          properties: { className: ["pendente"], title: p.descricao },
          children: [{ type: "text", value: "pendente" }],
        },
  );
}

/** Plugin hast (formato do Sätteri: objeto com `name` e visitante `text`). */
export const hastPreencher = {
  name: "pedro-preencher",
  text(no: { value: string }, ctx: { replaceNode(no: unknown, novos: unknown): void }) {
    const novos = nosDoTexto(no.value);
    if (novos) ctx.replaceNode(no, novos);
  },
};
