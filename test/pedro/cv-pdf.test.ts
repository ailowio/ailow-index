import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { contarPaginas, hashDasFontes, listarPdfs, pdfsDesatualizados } from "../../scripts/pedro-cv-fontes.mjs";

/**
 * W8 / D-P06: os PDFs do CV são versionados (a imagem não tem navegador). Estes testes garantem que cada um existe,
 * cabe em 2 páginas, foi gerado da fonte atual (hash em cv.pdf.json) e tem texto de verdade, sem marcador cru.
 */
const raiz = join(import.meta.dirname, "..", "..");
const pdfs = listarPdfs(raiz);
const manifesto = (): Record<string, { fonte_sha256: string; paginas: number }> =>
  JSON.parse(readFileSync(join(raiz, "public-pedro", "cv", "cv.pdf.json"), "utf8"));

/** Texto de um PDF do Chromium (Skia): infla os streams, lê os ToUnicode de cada fonte e decodifica os Tj/TJ. */
function extrairTexto(pdf: Buffer): string {
  const bruto = pdf.toString("latin1");
  const objetos = new Map<number, { dic: string; stream?: string }>();
  for (const m of bruto.matchAll(/(\d+) 0 obj\s*([\s\S]*?)endobj/g)) {
    const corpo = m[2] ?? "";
    const s = corpo.match(/^([\s\S]*?)stream\r?\n([\s\S]*?)\r?\nendstream/);
    if (!s) {
      objetos.set(Number(m[1]), { dic: corpo });
      continue;
    }
    // O /Length do dicionário manda: o fim "\r?\nendstream" come um 0x0D que seja o último byte do próprio stream
    // (aconteceu num subconjunto de fonte das variantes de 2 páginas, D-R32).
    const comprimento = /\/Length (\d+)/.exec(s[1] ?? "")?.[1];
    const inicio = (s[1] ?? "").length + "stream".length + (corpo[(s[1] ?? "").length + "stream".length] === "\r" ? 2 : 1);
    let dados = Buffer.from(comprimento ? corpo.slice(inicio, inicio + Number(comprimento)) : (s[2] ?? ""), "latin1");
    if (/FlateDecode/.test(s[1] ?? "")) dados = inflateSync(dados);
    objetos.set(Number(m[1]), { dic: s[1] ?? "", stream: dados.toString("latin1") });
  }
  const cmapDe = (n: number): Map<number, string> => {
    const mapa = new Map<number, string>();
    const txt = objetos.get(n)?.stream ?? "";
    const u = (hex: string) => String.fromCharCode(...(hex.match(/.{4}/g) ?? []).map((h) => Number.parseInt(h, 16)));
    for (const bloco of txt.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
      for (const l of bloco[1]?.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g) ?? []) mapa.set(Number.parseInt(l[1] ?? "", 16), u(l[2] ?? ""));
    for (const bloco of txt.matchAll(/beginbfrange([\s\S]*?)endbfrange/g))
      for (const l of bloco[1]?.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g) ?? []) {
        const ini = Number.parseInt(l[1] ?? "", 16);
        const fim = Number.parseInt(l[2] ?? "", 16);
        const alvo = Number.parseInt(l[3] ?? "", 16);
        for (let c = ini; c <= fim; c++) mapa.set(c, String.fromCharCode(alvo + c - ini));
      }
    return mapa;
  };
  // nome da fonte no recurso (/F4 12 0 R) -> objeto Type0 -> ToUnicode
  const fontes = new Map<string, Map<number, string>>();
  for (const { dic } of objetos.values()) {
    const bloco = dic.match(/\/Font\s*<<([\s\S]*?)>>/);
    if (!bloco) continue;
    for (const f of bloco[1]?.matchAll(/\/(\w+)\s+(\d+) 0 R/g) ?? []) {
      const tu = objetos.get(Number(f[2]))?.dic.match(/\/ToUnicode\s+(\d+) 0 R/);
      if (tu) fontes.set(f[1] ?? "", cmapDe(Number(tu[1])));
    }
  }
  let saida = "";
  for (const { stream } of objetos.values()) {
    if (!stream || !/\bTf\b/.test(stream)) continue;
    let atual = new Map<number, string>();
    for (const t of stream.matchAll(/\/(\w+)\s+[\d.]+\s+Tf|\[((?:[^\]\\]|\\.)*)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj/g)) {
      if (t[1]) atual = fontes.get(t[1]) ?? new Map();
      else {
        const hexes = t[3] ? [t[3]] : [...(t[2] ?? "").matchAll(/<([0-9A-Fa-f]+)>/g)].map((x) => x[1] ?? "");
        for (const h of hexes) for (const c of h.match(/.{4}/g) ?? []) saida += atual.get(Number.parseInt(c, 16)) ?? "";
        saida += " ";
      }
    }
  }
  return saida;
}

describe("PDFs do CV (D-P06)", () => {
  it("o manifesto cv.pdf.json lista exatamente os PDFs esperados (PT, EN e 4 famílias)", () => {
    expect(Object.keys(manifesto()).sort()).toEqual(pdfs.map((p) => p.arquivo.split("/").pop()).sort());
    expect(pdfs.map((p) => p.id)).toEqual(["pt", "en", "pt-fde", "pt-iiot", "pt-produto", "pt-automacao"]);
  });

  for (const p of pdfs) {
    describe(p.arquivo, () => {
      // D-R13: o base (PT e EN) traz tudo e pode ter 3 páginas; as 4 variantes recortam ao foco e cabem em 2.
      const limite = p.id === "pt" || p.id === "en" ? 3 : 2;
      it(`existe e é PDF, com no máximo ${limite} páginas`, () => {
        const arquivo = join(raiz, p.arquivo);
        expect(existsSync(arquivo), `falta ${p.arquivo} (npm run build:pedro && npm run cv:pdf)`).toBe(true);
        const bytes = readFileSync(arquivo);
        expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
        const paginas = contarPaginas(bytes);
        expect(paginas).toBeGreaterThanOrEqual(1);
        expect(paginas).toBeLessThanOrEqual(limite);
        expect(manifesto()[p.arquivo.split("/").pop() ?? ""]?.paginas).toBe(paginas);
      });

      it("foi gerado da fonte atual (hash do conteúdo bate com o carimbo)", () => {
        expect(manifesto()[p.arquivo.split("/").pop() ?? ""]?.fonte_sha256).toBe(hashDasFontes(raiz, p.fontes));
      });

      it("tem o nome no texto extraível e nenhum {{PREENCHER cru", () => {
        // O Skia posiciona glifo a glifo: o extrator devolve letras separadas por espaço; compara sem espaços.
        const texto = extrairTexto(readFileSync(join(raiz, p.arquivo))).replace(/\s+/g, "");
        expect(texto).toContain("PedroFernandes");
        expect(texto).not.toContain("{{PREENCHER");
        expect(texto).not.toContain("PREENCHER");
      });
    });
  }
});

describe("canários do gate de PDF (L-0006)", () => {
  it("PDF desatualizado reprova: mudar uma fonte do CV muda o hash e aparece em pdfsDesatualizados", () => {
    const tmp = mkdtempSync(join(tmpdir(), "cv-pdf-"));
    try {
      for (const arq of new Set(pdfs.flatMap((p) => p.fontes))) {
        mkdirSync(dirname(join(tmp, arq)), { recursive: true });
        cpSync(join(raiz, arq), join(tmp, arq));
      }
      const m = manifesto();
      expect(pdfsDesatualizados(tmp, m)).toEqual([]);
      writeFileSync(join(tmp, "content/pedro/cv.pt.md"), `${readFileSync(join(tmp, "content/pedro/cv.pt.md"), "utf8")}\nlinha nova\n`);
      const velhos = pdfsDesatualizados(tmp, m);
      expect(velhos).toContain("public-pedro/cv/pedro-fernandes-cv-pt.pdf");
      expect(velhos).not.toContain("public-pedro/cv/pedro-fernandes-cv-en.pdf");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("fim de linha CRLF não muda o hash (Windows com autocrlf não reprova o PDF)", () => {
    const tmp = mkdtempSync(join(tmpdir(), "cv-pdf-"));
    try {
      writeFileSync(join(tmp, "a.md"), "um\ndois\n");
      const lf = hashDasFontes(tmp, ["a.md"]);
      writeFileSync(join(tmp, "a.md"), "um\r\ndois\r\n");
      expect(hashDasFontes(tmp, ["a.md"])).toBe(lf);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("a contagem de páginas conta /Type /Page e ignora /Type /Pages", () => {
    const falso = "<< /Type /Pages /Count 3 >> << /Type /Page >> << /Type /Page >> << /Type /Page >>";
    expect(contarPaginas(falso)).toBe(3);
    expect(contarPaginas("<< /Type /Pages >> << /Type /Page >>")).toBe(1);
  });

  it("o extrator não é vazio: lê as seções reais do CV (sem isso, 'não contém PREENCHER' passaria à toa)", () => {
    const texto = extrairTexto(readFileSync(join(raiz, "public-pedro", "cv", "pedro-fernandes-cv-pt.pdf"))).replace(/\s+/g, "");
    for (const secao of ["Resumo", "Competências", "Experiência"]) expect(texto).toContain(secao);
    expect(extrairTexto(Buffer.from("%PDF-1.4\n"))).toBe("");
  });
});
