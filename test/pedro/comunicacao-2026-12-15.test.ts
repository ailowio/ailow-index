import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { esquemaHome } from "../../src-pedro/conteudo/esquemas";
import { CONTEUDO, RAIZ, arquivosMd, lerArquivo, lerJson } from "./conteudo-fs";
import { RE_CANDIDATURA, htmlsComCandidatura } from "./varredura";

/**
 * Revisão de comunicação de 2026-12-15 (prompt do Pedro em
 * D:/videos/_projetos/marca-pedro/producoes/linkedin-2026-12-15/prompt-portfolio.md):
 * a mesma pessoa do Instagram e do LinkedIn na primeira tela, em primeira pessoa, sem anúncio de candidatura.
 * Cada regra tem canário (L-0006).
 */

const ABERTURA_PT = {
  headline: "Gestor que desenvolve tecnologia.",
  subheadline:
    "Na Copel, sou sócio-gestor de uma indústria gráfica e têxtil. Na Ailow, desenvolvo e implanto software para a indústria e o varejo. Acompanho o trabalho de quem usa o sistema, escrevo o código e volto para conferir o que mudou.",
  primeira_prova:
    "Na fábrica, eu precisava saber quem produziu cada pedido, em qual máquina e quando. Desenvolvi o SGI para reunir essas informações e conectar produção, vendas e financeiro.",
};

const PERGUNTAS = {
  pt: {
    "SGI Copel": "Quem produziu este pedido?",
    "Ailow Cloud": "Como registrar uma venda no balcão pelo celular?",
    "Ailow Pulse": "O painel conta o que o tear produz?",
  },
} as const;

/** Copel: entrada em 2015 e sociedade são fatos diferentes (sem data comprovada da sociedade). */
const RE_SOCIO_DESDE_2015 =
  /s[óo]cio-gestor[^.\n]{0,80}desde (?:maio de )?2015|managing partner[^.\n]{0,80}since (?:May )?2015|S[óo]cio-gestor, Copel[^\n]*2015|Managing Partner, Copel[^\n]*2015/i;

/** Aprofundamento técnico fica nos cases: versões, commits, siglas de infraestrutura e latência. */
const RE_INFRA = /\bv\d+\.\d+|\bcommits?\b|\bp95\b|\d+\s?ms\b|Edge Functions?|\bRLS\b|\bMQTT\b|\bESP32\b/i;

/** Texto público de um .md: frontmatter (valores) e corpo, sem as chaves técnicas de enumeração (`cobertura: "lacuna"`). */
function textoPublico(rel: string): string {
  const bruto = readFileSync(join(CONTEUDO, rel), "utf8");
  return bruto.replace(/^\s*cobertura:\s*"[a-z]+"\s*$/gm, "");
}

const FONTES_TS = ["src-pedro/conteudo/ui.ts", "src-pedro/conteudo/rotulos.ts", "src-pedro/conteudo/rotulos-cv-stack.ts"];

describe("abertura da home (2026-12-15)", () => {
  const pt = lerArquivo("home.pt.md").dados as Record<string, unknown>;
  const en = lerArquivo("home.en.md").dados as Record<string, unknown>;

  it("PT usa o título, o subtítulo e a primeira prova escritos pelo Pedro, palavra por palavra", () => {
    expect(pt.headline).toBe(ABERTURA_PT.headline);
    expect(pt.subheadline).toBe(ABERTURA_PT.subheadline);
    expect(pt.primeira_prova).toBe(ABERTURA_PT.primeira_prova);
  });

  it("EN usa o título sugerido e tem subtítulo e primeira prova próprios", () => {
    expect(en.headline).toBe("I manage operations and build the software behind them.");
    expect((en.subheadline as string).length).toBeGreaterThan(80);
    expect((en.primeira_prova as string).length).toBeGreaterThan(80);
  });

  it("ações: 'Ver projetos' e 'Falar comigo' (PT), 'See projects' e 'Talk to me' (EN)", () => {
    expect(pt.acoes).toEqual({ projetos: "Ver projetos", conversa: "Falar comigo" });
    expect(en.acoes).toEqual({ projetos: "See projects", conversa: "Talk to me" });
  });

  it("formação traz o nome oficial da credencial FullCycle e o emissor (Geração Tech)", () => {
    expect((pt.formacao as string[]).join(" | ")).toContain("Formação FullCycle - Engenharia de Software (Geração Tech, 2026)");
    expect((en.formacao as string[]).join(" | ")).toContain("FullCycle Training - Software Engineering (Geração Tech, 2026)");
  });

  it("os três projetos abrem com a pergunta de quem usa o sistema", () => {
    const provas = pt.provas as Array<Record<string, string>>;
    for (const p of provas) expect(p.pergunta, p.nome).toBe(PERGUNTAS.pt[p.nome as keyof (typeof PERGUNTAS)["pt"]]);
    for (const p of en.provas as Array<Record<string, string>>) expect(p.pergunta, p.nome).toMatch(/\?$/);
  });

  it("cartões e corpo da home deixam versões, commits, siglas e latência para os cases; Pulse não fala de latência", () => {
    for (const idioma of ["pt", "en"] as const) {
      const { dados, corpo } = lerArquivo(`home.${idioma}.md`);
      const provas = dados.provas as Array<Record<string, string>>;
      for (const p of provas) expect(`${p.pergunta} ${p.o_que_e} ${p.numero}`, `${idioma} ${p.nome}`).not.toMatch(RE_INFRA);
      expect(`${dados.primeira_prova}\n${corpo}`, idioma).not.toMatch(RE_INFRA);
      const pulse = provas.find((p) => p.nome === "Ailow Pulse");
      expect(`${pulse?.o_que_e} ${pulse?.numero}`).not.toMatch(/lat[êe]ncia|latency/i);
    }
  });

  it("a primeira prova não se repete nos cartões nem no corpo (sem duplicar a abertura)", () => {
    const { dados, corpo } = lerArquivo("home.pt.md");
    const cartoes = (dados.provas as Array<Record<string, string>>).map((p) => `${p.o_que_e} ${p.numero}`).join(" ");
    for (const trecho of ["em qual máquina e quando", "conectar produção, vendas e financeiro"]) {
      expect(cartoes).not.toContain(trecho);
      expect(corpo).not.toContain(trecho);
    }
  });

  it("canário: o esquema reprova home sem pergunta no cartão ou sem as ações", () => {
    const { dados } = lerArquivo("home.pt.md");
    const provas = (dados.provas as Array<Record<string, string>>).map(({ pergunta: _, ...resto }) => resto);
    expect(esquemaHome.safeParse({ ...dados, provas }).success).toBe(false);
    const { acoes: _a, ...semAcoes } = dados as Record<string, unknown>;
    expect(esquemaHome.safeParse(semAcoes).success).toBe(false);
  });
});

describe("sem anúncio de candidatura nas superfícies públicas (2026-12-15)", () => {
  const md = arquivosMd().filter((r) => !r.startsWith("midia."));

  it("conteúdo do Pedro (home, CV, especialidades, cases, trajetória), variantes do CV e rótulos", () => {
    const achados: string[] = [];
    for (const rel of md) {
      const m = RE_CANDIDATURA.exec(textoPublico(rel));
      if (m) achados.push(`${rel}: ${m[0]}`);
    }
    const variantes = JSON.stringify(lerJson("cv/variantes.json"));
    const mv = RE_CANDIDATURA.exec(variantes);
    if (mv) achados.push(`cv/variantes.json: ${mv[0]}`);
    for (const ts of [...FONTES_TS, "public-pedro/manifest.webmanifest"]) {
      // `lacuna:` é a chave do enum de cobertura (código), não texto exibido; o rótulo é conferido abaixo.
      const m = RE_CANDIDATURA.exec(readFileSync(join(RAIZ, ts), "utf8").replace(/\blacuna:/g, ""));
      if (m) achados.push(`${ts}: ${m[0]}`);
    }
    expect(achados).toEqual([]);
  });

  it("canário: a regra reprova as frases antigas", () => {
    for (const antiga of [
      "Procuro funções de Forward Deployed Engineer",
      "Builder de produto: levo software",
      "I am looking for Forward Deployed Engineer",
      "Para a sua vaga",
      "| Lacuna | O que faço |",
      "What I still lack is stated on each page",
      "Os requisitos acima vêm da descrição de uma vaga",
      "Envie sua candidatura",
    ]) {
      expect(antiga).toMatch(RE_CANDIDATURA);
    }
    // Termo técnico da conciliação bancária não é candidatura.
    expect("Com mais de uma candidata, a pessoa escolhe").not.toMatch(RE_CANDIDATURA);
  });

  it("canário: a varredura do build acha a frase antiga no HTML e ignora o diário", () => {
    const d = mkdtempSync(join(tmpdir(), "pedro-candidatura-"));
    try {
      mkdirSync(join(d, "x"));
      mkdirSync(join(d, "diario"));
      writeFileSync(join(d, "x", "index.html"), "<main><p>Procuro funções de Forward Deployed Engineer.</p></main>");
      writeFileSync(join(d, "diario", "index.html"), "<main><p>Procuro funções (citação literal).</p></main>");
      writeFileSync(join(d, "index.html"), '<head><meta name="description" content="Pedro, builder de produto"></head><main><p>ok</p></main>');
      expect(htmlsComCandidatura(d)).toHaveLength(2);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });

  it("rótulo da cobertura sem 'Lacuna'/'Gap'", () => {
    const rotulos = readFileSync(join(RAIZ, "src-pedro/conteudo/rotulos.ts"), "utf8");
    expect(rotulos).not.toMatch(/lacuna: "(Lacuna|Gap)"/);
  });

  it("especialidades: sem requisito 'não confirmado em vaga', sem lacuna de currículo e com 'Limites atuais'", () => {
    for (const rel of arquivosMd().filter((r) => r.startsWith("para/"))) {
      const { dados, corpo } = lerArquivo(rel);
      const reqs = (dados.requisitos as Array<Record<string, string>>).map((q) => q.requisito).join(" | ");
      expect(reqs, rel).not.toMatch(/n[ãa]o confirmado|not confirmed|Bacharelado|Bachelor|cargo de Product Manager|Product Manager role/i);
      expect(corpo, rel).toMatch(rel.endsWith(".en.md") ? /^## Current limits$/m : /^## Limites atuais$/m);
      expect(corpo, rel).not.toMatch(/\| ?(Prazo|Deadline) ?\|/);
    }
  });
});

describe("consistência factual (2026-12-15)", () => {
  it("entrada na Copel (2015) e sociedade não viram a mesma data em nenhuma página", () => {
    const achados = arquivosMd()
      .map((rel) => [rel, RE_SOCIO_DESDE_2015.exec(readFileSync(join(CONTEUDO, rel), "utf8"))?.[0]] as const)
      .filter(([, m]) => m)
      .map(([rel, m]) => `${rel}: ${m}`);
    const ev = (lerJson("evidence.json") as Array<{ id: string; titulo: string; metrica: string }>).find((e) => e.id === "gestao-socio-gestor-copel");
    if (ev && RE_SOCIO_DESDE_2015.test(`${ev.titulo} ${ev.metrica}`)) achados.push("evidence.json: gestao-socio-gestor-copel");
    if (ev && /S[óo]cio-gestor desde/i.test(ev.metrica)) achados.push("evidence.json: métrica 'Sócio-gestor desde'");
    expect(achados).toEqual([]);
  });

  it("canário: a regra reprova 'sócio-gestor ... desde 2015'", () => {
    expect("Sou sócio-gestor da Copel, a indústria gráfica e têxtil da família, desde maio de 2015.").toMatch(RE_SOCIO_DESDE_2015);
    expect("### Sócio-gestor, Copel (indústria gráfica e têxtil, empresa da família), 2015–atual").toMatch(RE_SOCIO_DESDE_2015);
    expect("I have been managing partner of Copel, my family's printing and textile manufacturer, since 2015;").toMatch(RE_SOCIO_DESDE_2015);
    expect("Entrei na Copel em 2015, no suporte à operação. Hoje sou sócio-gestor.").not.toMatch(RE_SOCIO_DESDE_2015);
  });

  it("piloto não vira contrato pago e o 100/100 só aparece ligado ao projeto final", () => {
    for (const rel of arquivosMd()) {
      const t = readFileSync(join(CONTEUDO, rel), "utf8");
      expect(t, rel).not.toMatch(/contrato pago|paid contract|cliente pagante|paying customer/i);
      for (const m of t.matchAll(/100\/100/g)) {
        const janela = t.slice(Math.max(0, (m.index ?? 0) - 160), (m.index ?? 0) + 160);
        expect(janela, rel).toMatch(/Projeto Final|final project/i);
      }
    }
  });
});
