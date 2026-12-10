import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ORDEM_CV,
  esquemaCapacitacoes,
  esquemaCertificados,
  esquemaDestaquesCv,
  esquemaEvidencias,
  esquemaVariantes,
} from "../../src-pedro/conteudo/esquemas";
import { type CvEstrutura, lerCvEstrutura, lerItemExperiencia } from "../../src-pedro/lib/cv-estrutura";
import { provaDe } from "../../src-pedro/lib/evidencias";
import { RAIZ, entradasDoFeed, lerJson, lerTexto } from "./conteudo-fs";
import { numerosDoTexto } from "./paridade-en";

/**
 * Rodada 3, sessão S2a (Q09 a Q12, Q20): o CV reescrito em problema → o que fiz → resultado com provas que resolvem,
 * a Ailow contada a partir da necessidade da Copel, formação e capacitações completas em PT e EN, números do topo
 * tirados das evidências e a foto nova. Cada regra tem canário (L-0006).
 */
const IDIOMAS = ["pt", "en"] as const;
const corpo = (idioma: "pt" | "en") => lerTexto(`cv.${idioma}.md`).replace(/^---[\s\S]*?\n---\r?\n/, "");
const cv = { pt: lerCvEstrutura(corpo("pt"), "pt"), en: lerCvEstrutura(corpo("en"), "en") };
const evidencias = esquemaEvidencias.parse(lerJson("evidence.json"));
const porId = new Map(evidencias.map((e) => [e.id, e]));
const feed = entradasDoFeed();
const visiveis = new Set(feed.filter((e) => e.verificacao === "confirmado" && e.visibilidade.includes("pedro")).map((e) => e.numero));
const CASES = new Set(["sgi-financeiro-nfe-conciliacao", "pulse-iot-industrial", "ailow-cloud-saas", "agentes-ia-operacao", "gestao-aquisicao-relayout"]);

/** Uma prova "resolve" quando vira link: entrada visível do /diario do subdomínio ou URL pública. */
const resolve = (prova: string): boolean => Boolean(provaDe(prova, visiveis).href);

/** Problemas de prova de um CV: item sem case válido, sem evidência, com id inexistente ou prova que não vira link. */
function problemasDeProva(c: CvEstrutura): string[] {
  const problemas: string[] = [];
  for (const cargo of c.experiencia)
    for (const it of cargo.itens) {
      const rotulo = `${cargo.titulo}: ${it.problema.slice(0, 30)}`;
      if (!it.caso || !CASES.has(it.caso.slug)) problemas.push(`${rotulo}: case inválido`);
      if (!it.provas?.length) problemas.push(`${rotulo}: sem prova`);
      for (const id of it.provas ?? []) {
        const e = porId.get(id);
        if (!e) problemas.push(`${rotulo}: evidência inexistente ${id}`);
        else if (!resolve(e.prova)) problemas.push(`${rotulo}: prova de ${id} não resolve`);
      }
    }
  return problemas;
}

describe("Q11: experiência em problema → o que fiz → resultado, com provas que resolvem", () => {
  for (const idioma of IDIOMAS) {
    it(`${idioma}: 3 cargos, cada um com contexto e pelo menos 3 itens, e todo item com case e provas que resolvem`, () => {
      expect(cv[idioma].experiencia).toHaveLength(3);
      for (const cargo of cv[idioma].experiencia) {
        expect(cargo.itens.length, cargo.titulo).toBeGreaterThanOrEqual(3);
        expect(cargo.contexto?.length ?? 0, cargo.titulo).toBeGreaterThan(60);
      }
      expect(problemasDeProva(cv[idioma])).toEqual([]);
    });
  }

  it("PT e EN citam as mesmas provas, item a item, e os mesmos números por item", () => {
    const pt = cv.pt.experiencia.flatMap((c) => c.itens);
    const en = cv.en.experiencia.flatMap((c) => c.itens);
    expect(en).toHaveLength(pt.length);
    pt.forEach((p, i) => {
      const e = en[i];
      expect(e?.provas, p.problema.slice(0, 30)).toEqual(p.provas);
      expect(e?.caso?.slug).toBe(p.caso?.slug);
      const num = (x: typeof p) => [...numerosDoTexto(`${x.problema} ${x.fiz} ${x.resultado}`)].sort();
      expect(num(e as typeof p), p.problema.slice(0, 30)).toEqual(num(p));
    });
  });

  it("CANÁRIO: item sem prova, com id inexistente ou com prova que não vira link reprova", () => {
    const item = (provas: string) =>
      lerItemExperiencia(`**Problema:** a a a a a a a. **O que fiz:** b b b b b b b. **Resultado:** c c c. ([case](/cases/ailow-cloud-saas)${provas})`, "pt");
    const comItem = (it: ReturnType<typeof item>): CvEstrutura => ({ ...cv.pt, experiencia: [{ titulo: "X", itens: [it] }] });
    expect(problemasDeProva(comItem(item("")))).toHaveLength(1);
    expect(problemasDeProva(comItem(item(" · ev:id-que-nao-existe"))).join()).toMatch(/inexistente/);
    // spec:§1 não tem página: a prova não resolve.
    expect(problemasDeProva(comItem(item(" · ev:gestao-socio-gestor-copel"))).join()).toMatch(/não resolve/);
    expect(problemasDeProva(comItem(item(" · ev:cloud-v1-0-0-producao")))).toEqual([]);
  });

  it("o parser separa o case e as provas, e o formato antigo (só o case) continua lido", () => {
    const it2 = lerItemExperiencia("**Problema:** a. **O que fiz:** b. **Resultado:** c. ([case](/cases/x-y) · ev:aa-bb · ev:cc)", "pt");
    expect(it2.caso).toEqual({ href: "/cases/x-y", slug: "x-y" });
    expect(it2.provas).toEqual(["aa-bb", "cc"]);
    expect(lerItemExperiencia("**Problema:** a. **O que fiz:** b. **Resultado:** c. ([case](/cases/x-y))", "pt").provas).toBeUndefined();
  });
});

describe("Q11: a Ailow nasceu de uma necessidade da Copel; nada de 'problema tirado do papel'", () => {
  const PAPEL = /tirad[oa] do papel|tirar do papel|tirar um (SaaS|produto) do papel|off paper|off the ground/i;

  it("o contexto do cargo de fundador conta a origem na Copel (PT e EN)", () => {
    const pt = cv.pt.experiencia[0];
    const en = cv.en.experiencia[0];
    expect(pt?.titulo).toMatch(/^Fundador, Ailow/);
    expect(pt?.contexto).toMatch(/nasceu de uma necessidade da Copel/);
    expect(en?.titulo).toMatch(/^Founder, Ailow/);
    expect(en?.contexto).toMatch(/born from a need at Copel/);
  });

  it("a frase largada não aparece em nenhum arquivo do CV (Markdown e JSON)", () => {
    for (const rel of ["cv.pt.md", "cv.en.md", "cv/variantes.json", "cv/capacitacoes.json", "cv/destaques.json", "certificados.json"])
      expect(lerTexto(rel), rel).not.toMatch(PAPEL);
  });

  it("CANÁRIO: o texto antigo do CV seria reprovado", () => {
    expect("tirar do papel um SaaS com um cliente que não é técnico").toMatch(PAPEL);
    expect("take a SaaS off paper with a customer").toMatch(PAPEL);
  });
});

describe("Q20: formação, cursos e certificados completos, PT e EN com a mesma contagem", () => {
  const cert = esquemaCertificados.parse(lerJson("certificados.json"));
  const cursos = esquemaCapacitacoes.parse(lerJson("cv/capacitacoes.json"));

  it("10 certificados + os cursos do harness e do diário; formação com UFC, MBA concluído e FullCycle", () => {
    expect(cert.itens).toHaveLength(10);
    const ids = cursos.itens.map((c) => c.id);
    for (const id of ["ia-generativa-4-0", "nocode-startup-n8n", "nocode-startup-prompts", "promovaweb-formacoes", "edit-ia-pro"]) expect(ids).toContain(id);
    expect(cert.itens.map((c) => c.id)).toContain("fullcycle-engenharia-de-software");
    for (const idioma of IDIOMAS) {
      const f = cv[idioma].formacao.join(" | ");
      expect(f).toMatch(/UFC, 2021/);
      expect(f).toMatch(idioma === "pt" ? /FGV, fev\/2024–abr\/2025/ : /FGV, Feb 2024–Apr 2025/);
      expect(f).toMatch(/FullCycle 4\.0/);
      expect(f).not.toMatch(/em andamento|in progress/i);
    }
  });

  it("PT e EN têm a mesma contagem de formação, cursos e certificados, e os mesmos números em cada curso e certificado", () => {
    const total = (idioma: "pt" | "en") => cv[idioma].formacao.length + cursos.itens.length + cert.itens.length;
    expect(total("en")).toBe(total("pt"));
    expect(total("pt")).toBeGreaterThanOrEqual(10 + 5 + 3);
    for (const c of [...cursos.itens, ...cert.itens]) {
      const uso = (c as { uso?: { pt: string; en: string } }).uso;
      if (uso) expect([...numerosDoTexto(uso.en)].sort(), c.id).toEqual([...numerosDoTexto(uso.pt)].sort());
    }
  });

  it("toda prova de curso e de certificado resolve, e toda fonte de feed é uma entrada confirmada", () => {
    const confirmadas = new Set(feed.filter((e) => e.verificacao === "confirmado").map((e) => e.numero));
    for (const c of [...cursos.itens, ...cert.itens]) {
      const prova = (c as { prova?: string }).prova;
      if (prova) expect(resolve(prova), c.id).toBe(true);
    }
    for (const c of cursos.itens) {
      const n = /^feed:#(\d+)$/.exec(c.fonte)?.[1];
      if (n) expect(confirmadas.has(Number(n)), c.id).toBe(true);
      else expect(existsSync(join("D:/apps/harness", c.fonte.replace(/^harness:/, ""))) || !existsSync("D:/apps/harness"), c.id).toBe(true);
    }
  });

  it("CANÁRIO: curso sem situação, com chave a mais ou com fonte fora do formato reprova", () => {
    const base = cursos.itens[0] as (typeof cursos.itens)[number];
    const { situacao: _, ...semSituacao } = base;
    expect(esquemaCapacitacoes.safeParse({ itens: [semSituacao] }).success).toBe(false);
    expect(esquemaCapacitacoes.safeParse({ itens: [{ ...base, credencial: "X" }] }).success).toBe(false);
    expect(esquemaCapacitacoes.safeParse({ itens: [{ ...base, fonte: "lembro que fiz" }] }).success).toBe(false);
  });
});

describe("Q10: números do topo vêm das evidências (não são escritos à mão)", () => {
  const destaques = esquemaDestaquesCv.parse(lerJson("cv/destaques.json"));

  /** Números do destaque (PT) que não aparecem na métrica nem na data da evidência. */
  const foraDaFonte = (d: (typeof destaques.itens)[number]): string[] => {
    const e = porId.get(d.evidencia);
    const fonte = numerosDoTexto(`${e?.metrica ?? ""} ${e?.data ?? ""}`);
    return [...numerosDoTexto(`${d.numero.pt} ${d.texto.pt}`)].filter((n) => !fonte.has(n));
  };

  it("6 números, cada um com evidência que resolve e todos os números na métrica dela; PT e EN com os mesmos números", () => {
    expect(destaques.itens).toHaveLength(6);
    for (const d of destaques.itens) {
      const e = porId.get(d.evidencia);
      expect(e, d.evidencia).toBeDefined();
      expect(resolve(e?.prova ?? ""), d.evidencia).toBe(true);
      expect(foraDaFonte(d), d.numero.pt).toEqual([]);
      expect([...numerosDoTexto(`${d.numero.en} ${d.texto.en}`)].sort(), d.numero.pt).toEqual([...numerosDoTexto(`${d.numero.pt} ${d.texto.pt}`)].sort());
    }
  });

  it("CANÁRIO: um número que não está na métrica é apontado", () => {
    const d = destaques.itens[0] as (typeof destaques.itens)[number];
    expect(foraDaFonte({ ...d, numero: { pt: "99,9%", en: "99.9%" } })).toContain("99");
  });
});

describe("Q10: ordem de leitura do contratante", () => {
  it("o CV base e as 4 variantes seguem resumo → experiência → competências → formação", () => {
    expect([...ORDEM_CV]).toEqual(["resumo", "experiencia", "competencias", "formacao"]);
    for (const v of Object.values(esquemaVariantes.parse(lerJson("cv/variantes.json")))) expect(v.ordem_secoes, v.familia).toEqual([...ORDEM_CV]);
  });
});

/** Largura e altura de um WebP (VP8, VP8L ou VP8X), lidas do cabeçalho. */
function dimensoesWebp(b: Buffer): { largura: number; altura: number } {
  if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") throw new Error("não é WebP");
  const tipo = b.toString("latin1", 12, 16);
  if (tipo === "VP8 ") return { largura: b.readUInt16LE(26) & 0x3fff, altura: b.readUInt16LE(28) & 0x3fff };
  if (tipo === "VP8L") {
    const v = b.readUInt32LE(21);
    return { largura: (v & 0x3fff) + 1, altura: ((v >> 14) & 0x3fff) + 1 };
  }
  if (tipo === "VP8X") return { largura: b.readUIntLE(24, 3) + 1, altura: b.readUIntLE(27, 3) + 1 };
  throw new Error(`WebP desconhecido: ${tipo}`);
}

describe("Q12: foto nova do CV", () => {
  const arquivo = join(RAIZ, "public-pedro", "pedro-foto", "pedro-cv-480.webp");

  it("WebP de verdade, 480 x 480, até 80 KB, referenciada na página do CV com width/height e texto alternativo", () => {
    const b = readFileSync(arquivo);
    expect(statSync(arquivo).size).toBeLessThanOrEqual(80 * 1024);
    expect(dimensoesWebp(b)).toEqual({ largura: 480, altura: 480 });
    const pagina = readFileSync(join(RAIZ, "src-pedro", "components", "paginas", "Cv.astro"), "utf8");
    expect(pagina).toMatch(/<img class="cv-foto" src="\/pedro-foto\/pedro-cv-480\.webp" width="480" height="480" alt=\{rc\.fotoAltCv\}/);
  });

  it("o JPEG do papel existe (240 px, pequeno) e os 6 PDFs trazem a foto como JPEG embutido", () => {
    const jpg = join(RAIZ, "public-pedro", "pedro-foto", "pedro-cv-240.jpg");
    expect(readFileSync(jpg).subarray(0, 3).toString("hex")).toBe("ffd8ff");
    expect(statSync(jpg).size).toBeLessThanOrEqual(30 * 1024);
    for (const nome of ["pt", "en", "pt-fde", "pt-iiot", "pt-produto", "pt-automacao"]) {
      const pdf = readFileSync(join(RAIZ, "public-pedro", "cv", `pedro-fernandes-cv-${nome}.pdf`)).toString("latin1");
      expect(pdf, nome).toMatch(/\/Subtype\s*\/Image[\s\S]{0,300}?\/DCTDecode|\/DCTDecode[\s\S]{0,300}?\/Subtype\s*\/Image/);
    }
  });

  it("CANÁRIO: arquivo que não é WebP reprova", () => {
    expect(() => dimensoesWebp(Buffer.from("GIF89a......................"))).toThrow();
  });
});
