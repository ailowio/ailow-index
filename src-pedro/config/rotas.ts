import type { Idioma } from "./site";

/** Caminho (com barra final, como o build gera) de uma rota no idioma pedido. */
export const caminho = (idioma: Idioma, rota: string): string => {
  const r = rota.replace(/^\/|\/$/g, "");
  const base = idioma === "en" ? "en" : "";
  const junto = [base, r].filter(Boolean).join("/");
  return junto ? `/${junto}/` : "/";
};

/** hreflang: a mesma rota nos dois idiomas (só para as rotas que existem em EN, D-P09). */
export const alternativasDe = (rota: string) => ({ pt: caminho("pt", rota), en: caminho("en", rota) });
