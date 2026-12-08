import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Idioma } from "../config/site";

/**
 * W8 (D-P06): o PDF do CV é versionado em public-pedro/cv/ (gerado por scripts/pedro-cv-pdf.mjs). Esta função devolve
 * o link e o tamanho em KB para as páginas; sem o arquivo, devolve `null` (a página não mostra link quebrado e o
 * teste test/pedro/cv-pdf.test.ts e o E2E reprovam a falta).
 */
export interface PdfDoCv {
  href: string;
  kb: number;
}

export function pdfDoCv(idioma: Idioma, familia?: string): PdfDoCv | null {
  const nome = idioma === "en" ? "pedro-fernandes-cv-en.pdf" : `pedro-fernandes-cv-pt${familia ? `-${familia}` : ""}.pdf`;
  const arquivo = join(process.cwd(), "public-pedro", "cv", nome);
  if (!existsSync(arquivo)) return null;
  return { href: `/cv/${nome}`, kb: Math.round(statSync(arquivo).size / 1024) };
}
