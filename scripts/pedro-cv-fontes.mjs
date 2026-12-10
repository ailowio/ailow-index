// Definição compartilhada dos PDFs do CV do subdomínio (W8, D-P06): quais PDFs existem, de qual rota vêm e quais
// arquivos de conteúdo entram em cada um. Usada pelo gerador (scripts/pedro-cv-pdf.mjs) e pelo teste
// (test/pedro/cv-pdf.test.ts): a mesma fonte para os dois, então o carimbo nunca diverge da conferência.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const FAMILIAS = ["fde", "iiot", "produto", "automacao"];
/** Case em destaque por família (content/pedro/cv/variantes.json): o título do case aparece no CV da variante. */
const VARIANTES = "content/pedro/cv/variantes.json";

/** Os arquivos do CV de uma família dependem também dos cases em destaque dela; lidos do JSON na hora. */
function casesDaFamilia(raiz, familia) {
  const variantes = JSON.parse(readFileSync(join(raiz, VARIANTES), "utf8"));
  const v = Object.values(variantes).find((x) => x.familia === familia);
  if (!v) throw new Error(`sem variante de CV para a família ${familia}`);
  return v.cases_destaque.map((slug) => `content/pedro/cases/${slug}.pt.md`);
}

/** Lista dos PDFs: arquivo (relativo à raiz do repo), rota do build e arquivos-fonte (relativos à raiz). */
export function listarPdfs(raiz) {
  // Rodada 3 (S2a): os certificados (com o `uso`), os cursos e os números do topo também entram no PDF.
  const comuns = [VARIANTES, "content/pedro/evidence.json", "content/pedro/certificados.json", "content/pedro/cv/capacitacoes.json", "content/pedro/cv/destaques.json"];
  return [
    { id: "pt", arquivo: "public-pedro/cv/pedro-fernandes-cv-pt.pdf", rota: "/cv/", fontes: ["content/pedro/cv.pt.md", ...comuns] },
    { id: "en", arquivo: "public-pedro/cv/pedro-fernandes-cv-en.pdf", rota: "/en/cv/", fontes: ["content/pedro/cv.en.md", ...comuns] },
    ...FAMILIAS.map((f) => ({
      id: `pt-${f}`,
      arquivo: `public-pedro/cv/pedro-fernandes-cv-pt-${f}.pdf`,
      rota: `/cv/${f}/`,
      fontes: ["content/pedro/cv.pt.md", ...comuns, ...casesDaFamilia(raiz, f)],
    })),
  ];
}

/** sha256 dos arquivos-fonte, na ordem da lista, com fim de linha normalizado (CRLF do Windows não muda o hash). */
export function hashDasFontes(raiz, fontes) {
  const h = createHash("sha256");
  for (const f of fontes) {
    h.update(`${f}\n`);
    h.update(readFileSync(join(raiz, f), "utf8").replace(/\r\n/g, "\n"));
    h.update("\n");
  }
  return h.digest("hex");
}

/** Páginas de um PDF: ocorrências de `/Type /Page` que não são `/Type /Pages`. */
export function contarPaginas(buffer) {
  const texto = Buffer.isBuffer(buffer) ? buffer.toString("latin1") : String(buffer);
  return (texto.match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length;
}

/** PDFs cujo carimbo no manifesto não bate com o hash atual das fontes (ou que não constam dele). */
export function pdfsDesatualizados(raiz, manifesto) {
  return listarPdfs(raiz)
    .filter((p) => manifesto[p.arquivo.split("/").pop()]?.fonte_sha256 !== hashDasFontes(raiz, p.fontes))
    .map((p) => p.arquivo);
}
