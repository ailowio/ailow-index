import type { Idioma } from "../config/site";

const MESES = {
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
} as const;

/** Ano de uma data "AAAA", "AAAA-MM" ou "AAAA-MM-DD". */
export const anoDe = (data: string): string => data.slice(0, 4);

/**
 * Rótulo legível sem o ano: "mai" / "May" (AAAA-MM) ou "05/09" / "Sep 5" (AAAA-MM-DD). Vazio quando só há o ano.
 * Quem chama mostra o ano em separado (destaque) ou usa `rotuloCompleto`.
 */
export function rotuloSemAno(data: string, idioma: Idioma): string {
  const [, mes, dia] = data.split("-");
  if (!mes) return "";
  const nome = MESES[idioma][Number(mes) - 1] ?? mes;
  if (!dia) return nome;
  return idioma === "pt" ? `${dia}/${mes}` : `${nome} ${Number(dia)}`;
}

/** "mai/2015", "May 2015", "05/09/2025", "Sep 5, 2025" ou só o ano. */
export function rotuloCompleto(data: string, idioma: Idioma): string {
  const ano = anoDe(data);
  const [, mes, dia] = data.split("-");
  if (!mes) return ano;
  const nome = MESES[idioma][Number(mes) - 1] ?? mes;
  if (!dia) return idioma === "pt" ? `${nome}/${ano}` : `${nome} ${ano}`;
  return idioma === "pt" ? `${dia}/${mes}/${ano}` : `${nome} ${Number(dia)}, ${ano}`;
}
