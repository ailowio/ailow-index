import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { lintConteudo } from "../../src/changelog/bloqueio";
import { carregarTermosLocais } from "../../src/changelog/carregar-termos";
import { lerTitulo } from "../../src/changelog/regras";
import { CONTEUDO, lerJson, RAIZ } from "./conteudo-fs";

/**
 * Rodada 3, S9 (QA final): entrada #128 do diário (animações da trajetória), estado das entradas da rodada no
 * fechamento, e a consistência que a revisão de contratante pediu (D-R3-S9-*): um nome só para a TV Cidade Record,
 * "comércio" e nunca "varejo", o case do Cloud sem a frase genérica, o MBA concluído e as rotas do Lighthouse CI.
 * Cada regra tem canário (L-0006).
 */

const pastaPRs = join(RAIZ, "src", "content", "prs");
const campo = (md: string, nome: string) => new RegExp(`^${nome}:\\s*(.*)$`, "m").exec(md)?.[1]?.trim() ?? "";
const entradas = new Map(
  readdirSync(pastaPRs)
    .filter((n) => n.endsWith(".md"))
    .map((nome) => {
      const texto = readFileSync(join(pastaPRs, nome), "utf8");
      return [Number(campo(texto, "numero")), { nome, texto }] as const;
    }),
);

/** Todos os arquivos de texto de uma pasta (recursivo), com o caminho relativo à raiz do repositório. */
function arquivos(dir: string, extensoes = /\.(md|json|ts|astro)$/): Array<{ rel: string; texto: string }> {
  const saida: Array<{ rel: string; texto: string }> = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) saida.push(...arquivos(p, extensoes));
    else if (extensoes.test(nome)) saida.push({ rel: relative(RAIZ, p).split("\\").join("/"), texto: readFileSync(p, "utf8") });
  }
  return saida;
}

describe("#128: animações da trajetória (S6) no diário", () => {
  const e = entradas.get(128);
  const texto = e?.texto ?? "";

  it("existe, logo depois da #127, e fala da trajetória animada", () => {
    expect(e?.nome).toMatch(/^128-/);
    expect(lerTitulo(campo(texto, "titulo").replace(/^"|"$/g, ""))?.escopo).toBe("site");
    expect(campo(texto, "titulo")).toMatch(/trajetória/);
  });

  it("mesmo padrão das #119 a #127: confirmada, só no pedro.ailow, dez/2026, prova pública no PR da rodada", () => {
    expect(campo(texto, "verificacao")).toBe("confirmado");
    expect(campo(texto, "visibilidade")).toBe("[pedro]");
    expect(campo(texto, "canonical")).toBe("pedro");
    expect(campo(texto, "data")).toBe('"2026-12"');
    expect(campo(texto, "prova")).toBe('{ publica: "https://github.com/ailowio/ailow-index/pull/58" }');
  });

  it("fala do que foi construído, não de estar no ar, e passa no linter de conteúdo", () => {
    expect(texto).not.toMatch(/\bno ar\b|em produção|implantad|publicad[oa] no site/i);
    expect(lintConteudo(texto, carregarTermosLocais(RAIZ))).toEqual([]);
  });
});

describe("fechamento: as entradas da rodada 3 ficam merged (o PR #58 é mergeado no fechamento)", () => {
  it("#119 a #128 com estado merged", () => {
    for (let n = 119; n <= 128; n++) expect(campo(entradas.get(n)?.texto ?? "", "estado"), `#${n}`).toBe("merged");
  });
});

/** Fontes do que o pedro.ailow mostra (e o feed, que os 2 sites leem) + os dados do apex que citam as mesmas TVs. */
const FONTES = [
  ...arquivos(CONTEUDO),
  ...arquivos(join(RAIZ, "src-pedro")),
  ...arquivos(pastaPRs),
  ...arquivos(join(RAIZ, "src", "data")),
  ...arquivos(join(RAIZ, "src", "pages")),
];

const TV_RECORD_SOLTA = /\bTV Record\b/;
const VAREJO = /\bvarejo\b|\bretail\b/i;
const PAPEL = /tirad[oa] do papel|tirar do papel|tirar um (SaaS|produto) do papel|off paper|off the ground/i;

describe("consistência (revisão de contratante, D-R3-S9-05)", () => {
  it("a emissora é sempre 'TV Cidade Record', o nome da peça e da legenda (nunca 'TV Record' solto)", () => {
    expect(FONTES.filter((f) => TV_RECORD_SOLTA.test(f.texto)).map((f) => f.rel)).toEqual([]);
  });

  // Exceção (protocolo §7), 2026-12-15: o subtítulo da home PT foi escrito pelo Pedro, palavra por palavra, com
  // "a indústria e o varejo" (prompt de 15/12, travado em test/pedro/comunicacao-2026-12-15.test.ts). Só essa frase
  // fica de fora; o resto do conteúdo segue com "comércio". Revisar na próxima rodada de texto do portfólio.
  const SUBTITULO_PEDRO = "desenvolvo e implanto software para a indústria e o varejo.";
  it("'comércio', nunca 'varejo'/'retail', em todo o conteúdo do pedro.ailow (fora o subtítulo literal do Pedro)", () => {
    const conteudo = arquivos(CONTEUDO);
    expect(conteudo.filter((f) => VAREJO.test(f.texto.replace(SUBTITULO_PEDRO, ""))).map((f) => f.rel)).toEqual([]);
  });

  it("canário: a exceção cobre só a frase literal do Pedro", () => {
    expect(VAREJO.test("Na Ailow, desenvolvo e implanto software para a indústria e o varejo.".replace(SUBTITULO_PEDRO, ""))).toBe(false);
    expect(VAREJO.test("o mesmo método levou o Ailow Cloud a uma loja do varejo.".replace(SUBTITULO_PEDRO, ""))).toBe(true);
  });

  it("a Copel em inglês é sempre 'printing and textile manufacturer' (nunca 'graphic and textile')", () => {
    expect(arquivos(CONTEUDO).filter((f) => /graphic and textile/i.test(f.texto)).map((f) => f.rel)).toEqual([]);
  });

  it("nenhum case abre o problema com a frase genérica de 'tirar do papel'", () => {
    const cases = arquivos(join(CONTEUDO, "cases"));
    expect(cases.length).toBeGreaterThanOrEqual(10);
    expect(cases.filter((f) => PAPEL.test(f.texto)).map((f) => f.rel)).toEqual([]);
  });

  it("o case do Cloud abre o problema pela loja (as três ferramentas por venda), em PT e EN", () => {
    const pt = readFileSync(join(CONTEUDO, "cases", "ailow-cloud-saas.pt.md"), "utf8");
    const en = readFileSync(join(CONTEUDO, "cases", "ailow-cloud-saas.en.md"), "utf8");
    expect(/## Problema\s+([^\n]+)/.exec(pt)?.[1]).toMatch(/^Na loja piloto, cada venda passava por três ferramentas/);
    expect(/## Problem\s+([^\n]+)/.exec(en)?.[1]).toMatch(/^At the pilot store, every sale went through three tools/);
  });

  it("MBA da FGV concluído em abr/2025, sem nota interna de divergência na evidência pública", () => {
    const ev = lerJson<Array<{ id: string; data: string; metrica: string }>>("evidence.json").find((x) => x.id === "formacao-fgv-mba");
    expect(ev?.data).toBe("2025-04");
    expect(ev?.metrica).toMatch(/^concluído/);
    const tudo = arquivos(CONTEUDO).map((f) => f.texto).join("\n");
    expect(tudo).not.toMatch(/divergência a resolver/);
    expect(tudo).not.toMatch(/MBA[^.\n]{0,60}(em andamento|cursando|in progress)/i);
  });

  it("canários: cada regra pega o texto antigo", () => {
    expect("reportagem na TV Record (03/10/2025)").toMatch(TV_RECORD_SOLTA);
    expect("reportagem na TV Cidade Record (03/10/2025)").not.toMatch(TV_RECORD_SOLTA);
    expect("Loja piloto do Cloud (varejo de moda íntima)").toMatch(VAREJO);
    expect("Cloud pilot store (intimate apparel retail)").toMatch(VAREJO);
    expect("Tirar um produto do papel com um cliente que não é técnico").toMatch(PAPEL);
    expect("Get a product off the ground with a non-technical customer").toMatch(PAPEL);
  });
});

describe("Lighthouse CI do pedro cobre a trajetória animada e o diário (D-R3-S9-07)", () => {
  it("lighthouserc.pedro.cjs tem /trajetoria/ e /diario/ além das 4 rotas de antes", () => {
    const cfg = readFileSync(join(RAIZ, "lighthouserc.pedro.cjs"), "utf8");
    const rotas = /const ROTAS = (\[[^\]]+\])/.exec(cfg)?.[1] ?? "[]";
    expect(JSON.parse(rotas)).toEqual(["/", "/cases/pulse-iot-industrial/", "/para/fde/", "/cv/", "/trajetoria/", "/diario/"]);
  });
});
