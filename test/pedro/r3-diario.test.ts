import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { lintConteudo } from "../../src/changelog/bloqueio";
import { carregarTermosLocais } from "../../src/changelog/carregar-termos";
import { lerTitulo } from "../../src/changelog/regras";
import { ESCOPOS } from "../../src/changelog/tipos";
import { AREAS } from "../../src-pedro/conteudo/esquemas";
import { idMes, idTema, montarDiario, rotuloMes, TEMAS_DIARIO, temaDoTitulo } from "../../src-pedro/lib/diario";
import { rotuloCompleto } from "../../src-pedro/lib/data-rotulo";
import { ancoraDiario, provaDe } from "../../src-pedro/lib/evidencias";
import principal from "../fixtures/v09-feed-main.json";
import { htmls } from "./varredura";

/**
 * Rodada 3, S5 (Q17, Q18, Q23, Q24, Q25, Q28, Q29): o diário do pedro.ailow com tudo o que a rodada construiu,
 * resumo executivo, sumário por tema e por mês, filtros (só com JS; sem JS tudo aparece) e as provas das páginas EN
 * apontando para o diário EN. Os números publicados não mudam (ADR 002; D-R3-S5-01).
 */
const raiz = resolve(import.meta.dirname, "../..");
const pastaPRs = join(raiz, "src", "content", "prs");

interface Arquivo {
  nome: string;
  numero: number;
  titulo: string;
  data: string;
  estado: string;
  confirmada: boolean;
  visibilidade: string;
  canonical: string;
  prova: string;
  corpo: string;
  texto: string;
}

const campo = (md: string, nome: string) => new RegExp(`^${nome}:\\s*(.*)$`, "m").exec(md)?.[1]?.trim() ?? "";
const feed: Arquivo[] = readdirSync(pastaPRs)
  .filter((n) => n.endsWith(".md"))
  .map((nome) => {
    const texto = readFileSync(join(pastaPRs, nome), "utf8");
    return {
      nome,
      numero: Number(campo(texto, "numero")),
      titulo: campo(texto, "titulo").replace(/^"|"$/g, ""),
      data: campo(texto, "data").replace(/^"|"$/g, ""),
      estado: campo(texto, "estado"),
      confirmada: campo(texto, "verificacao") === "confirmado",
      visibilidade: campo(texto, "visibilidade"),
      canonical: campo(texto, "canonical"),
      prova: campo(texto, "prova"),
      corpo: texto.split(/^---$/m).slice(2).join("---"),
      texto,
    };
  });
const porNumero = new Map(feed.map((e) => [e.numero, e]));
/** D-P03: sem `visibilidade` = nos dois sites. */
const visivelNoPedro = (e: Arquivo) => e.visibilidade === "" || /\bpedro\b/.test(e.visibilidade);
const doDiario = feed.filter((e) => e.confirmada && visivelNoPedro(e)).sort((a, b) => b.numero - a.numero);

/** Entradas novas da S5: uma por entrega da rodada 3 que ainda não tinha entrada (#108 a #118 já cobrem o resto). */
const NOVAS = [119, 120, 121, 122, 123, 124, 125, 126, 127];
const COBERTURA: Array<[string, RegExp]> = [
  ["app instalável (PWA, Voltar, fundo)", /instalável como app/],
  ["monograma PF e seletor de idioma", /monograma PF/],
  ["A03 como vídeo principal da home", /apresentação em vídeo/],
  ["mídia longa no próprio site (ADR 011)", /vídeos longos/],
  ["página de mídia com 20 vídeos e fotos do Sindigráfica", /página de mídia com 20 vídeos/],
  ["CV reestruturado", /\bCV reestruturado/],
  ["stack com 38 itens", /stack com 38 itens/],
  ["fluxos do n8n ajustados à tela", /fluxos do n8n/],
  ["diário reorganizado", /diário com resumo/],
];

describe("Q17/Q23/Q25/Q28: entradas novas da rodada 3", () => {
  it("são #119 a #127, os próximos números livres, sem lacuna depois do #118", () => {
    const maiores = feed.map((e) => e.numero).filter((n) => n > 118);
    // S9 (D-R3-S9-01): a #128 (animações da trajetória, prevista na S5) vem logo depois, sem lacuna; regras dela em
    // test/pedro/r3-s9.test.ts.
    // 2026-12-11 (colheita, autorizado pelo Pedro): a #129 (Sebrae Comunica) vem depois, sem lacuna; regras dela em
    // test/pedro/colheita-2026-12-11.test.ts.
    expect(maiores.sort((a, b) => a - b)).toEqual([...NOVAS, 128, 129]);
  });

  it("cada entrega da rodada sem entrada ganhou exatamente uma", () => {
    for (const [nome, re] of COBERTURA) {
      const achadas = NOVAS.filter((n) => re.test(porNumero.get(n)?.titulo ?? ""));
      expect(achadas, nome).toHaveLength(1);
    }
    expect(COBERTURA).toHaveLength(NOVAS.length);
  });

  it("a animação da trajetória (S6, em andamento) não tem entrada escrita por esta sessão", () => {
    for (const n of NOVAS) expect(porNumero.get(n)?.titulo, `#${n}`).not.toMatch(/anima|trajet/i);
  });

  it("confirmadas, só no pedro.ailow, dez/2026, frente `site`, prova pública no PR da rodada, estado open ou merged", () => {
    for (const n of NOVAS) {
      const e = porNumero.get(n) as Arquivo;
      expect(e.confirmada, `#${n}`).toBe(true);
      expect(e.visibilidade, `#${n}`).toBe("[pedro]");
      expect(e.canonical, `#${n}`).toBe("pedro");
      expect(e.data, `#${n}`).toBe("2026-12");
      expect(lerTitulo(e.titulo)?.escopo, `#${n}`).toBe("site");
      expect(e.prova, `#${n}`).toBe('{ publica: "https://github.com/ailowio/ailow-index/pull/58" }');
      // open enquanto o PR #58 estiver aberto; o fechamento pode trocar para merged no merge (D-R3-S5-04).
      expect(["open", "merged"], `#${n}`).toContain(e.estado);
    }
  });

  it("falam do que foi construído, não de estar no ar (o deploy ainda não aconteceu)", () => {
    for (const n of NOVAS) {
      const e = porNumero.get(n) as Arquivo;
      expect(`${e.titulo}\n${e.corpo}`, `#${n}`).not.toMatch(/\bno ar\b|em produção|implantad|publicad[oa] no site/i);
    }
  });

  it("passam no linter de conteúdo (repositório público)", () => {
    const termos = carregarTermosLocais(raiz);
    for (const n of NOVAS) expect(lintConteudo((porNumero.get(n) as Arquivo).texto, termos), `#${n}`).toEqual([]);
  });

  it("entram na lista travada de publicadas (fixture V09) e nenhum número já publicado mudou de arquivo", () => {
    for (const n of NOVAS) expect(principal.publicadas, `#${n}`).toContain(n);
    for (const n of principal.publicadas) {
      const e = porNumero.get(n);
      expect(e?.nome.startsWith(`${String(n).padStart(3, "0")}-`), `#${n}`).toBe(true);
    }
  });
});

describe("temas do diário (Q24): cada frente do feed cai em um tema", () => {
  it("toda frente de ESCOPOS está em exatamente um tema; ids únicos", () => {
    for (const escopo of ESCOPOS) {
      const temas = TEMAS_DIARIO.filter((t) => (t.escopos as readonly string[]).includes(escopo));
      expect(temas.map((t) => t.id), escopo).toHaveLength(1);
    }
    expect(new Set(TEMAS_DIARIO.map((t) => t.id)).size).toBe(TEMAS_DIARIO.length);
  });

  it("os temas usam as áreas das evidências (AREAS); só a engenharia do próprio site não tem área", () => {
    for (const t of TEMAS_DIARIO) {
      if (t.area === null) expect(t.id).toBe("engenharia");
      else expect(AREAS as readonly string[], t.id).toContain(t.area);
    }
  });

  it("temaDoTitulo lê a frente do título; canário: frente desconhecida ou título fora do padrão derrubam", () => {
    expect(temaDoTitulo("feat(sgi): algo")).toBe("sgi");
    expect(temaDoTitulo("fix(pulse): algo")).toBe("iot");
    expect(temaDoTitulo("feat(site): algo")).toBe("engenharia");
    expect(() => temaDoTitulo("feat(inexistente): algo")).toThrow();
    expect(() => temaDoTitulo("um título qualquer")).toThrow();
  });
});

describe("montarDiario: resumo, meses e temas", () => {
  const entradas = [
    { numero: 1, data: "2025", titulo: "chore(learn): a" },
    { numero: 2, data: "2025-02", titulo: "feat(sgi): b" },
    { numero: 3, data: "2025-02", titulo: "feat(n8n): c" },
    { numero: 4, data: "2026-12", titulo: "feat(site): d" },
  ];
  const m = montarDiario(entradas);

  it("total, período e meses do mais recente ao mais antigo (ano sozinho vem depois dos meses do ano)", () => {
    expect(m.total).toBe(4);
    expect(m.inicio).toBe("2025");
    expect(m.fim).toBe("2026-12");
    expect(m.meses.map((x) => [x.chave, x.numeros])).toEqual([
      ["2026-12", [4]],
      ["2025-02", [3, 2]],
      ["2025", [1]],
    ]);
    expect(m.anos).toEqual(["2026", "2025"]);
  });

  it("temas: só os que têm entrada, na ordem de TEMAS_DIARIO; a soma é o total", () => {
    expect(m.temas.map((t) => [t.id, t.numeros])).toEqual([
      ["sgi", [2]],
      ["agentes", [3]],
      ["formacao", [1]],
      ["engenharia", [4]],
    ]);
    expect(m.temas.reduce((s, t) => s + t.numeros.length, 0)).toBe(m.total);
    expect(m.temaDe.get(4)).toBe("engenharia");
  });

  it("canário: entrada com título fora do padrão derruba a montagem", () => {
    expect(() => montarDiario([...entradas, { numero: 5, data: "2026-12", titulo: "sem padrão" }])).toThrow();
  });

  it("rótulos e ids", () => {
    expect(rotuloMes("2026-12", "pt")).toBe("dezembro de 2026");
    expect(rotuloMes("2026-12", "en")).toBe("December 2026");
    expect(rotuloMes("2025", "pt")).toBe("2025");
    expect(idMes("2026-12")).toBe("mes-2026-12");
    expect(idTema("sgi")).toBe("tema-sgi");
  });
});

describe("provas das páginas EN apontam para o diário EN", () => {
  const visiveis = new Set([25]);
  it("ancoraDiario e provaDe no idioma da página (PT continua igual)", () => {
    expect(ancoraDiario(7, "en")).toBe("/en/diario#pr-007");
    expect(ancoraDiario(7, "pt")).toBe("/diario#pr-007");
    expect(provaDe("feed:#25", visiveis, "en")).toEqual({ tipo: "feed", numero: 25, href: "/en/diario#pr-025" });
    expect(provaDe("dado:src/data/trajetoria.ts", visiveis, "en")).toEqual({ tipo: "dado", href: "/en/trajetoria" });
    expect(provaDe("https://github.com/ailowio/apps/pull/1", visiveis, "en").href).toBe("https://github.com/ailowio/apps/pull/1");
  });
});

/**
 * Links `<a>` de uma página para uma rota HTML do OUTRO idioma (o seletor de idioma, `a.idioma`, é a exceção de
 * propósito). `rotas` = caminhos sem barra final das páginas do dist ("" = home PT, "en" = home EN).
 */
function linksDeOutroIdioma(html: string, idioma: "pt" | "en", rotas: ReadonlySet<string>): string[] {
  const achados: string[] = [];
  for (const m of html.matchAll(/<a\b([^>]*)>/g)) {
    const attrs = m[1] ?? "";
    if (/\bclass="[^"]*\bidioma\b/.test(attrs)) continue;
    const href = /\bhref="([^"]*)"/.exec(attrs)?.[1];
    if (!href?.startsWith("/") || href.startsWith("//")) continue;
    const caminho = href.replace(/[#?].*$/, "").replace(/^\/|\/$/g, "");
    if (!rotas.has(caminho)) continue;
    const ehEn = caminho === "en" || caminho.startsWith("en/");
    if ((idioma === "en") !== ehEn) achados.push(href);
  }
  return achados;
}

describe("build do pedro: diário reorganizado e links por idioma", () => {
  const temp = join(raiz, "test", ".tmp-build-pedro-s5");
  rmSync(temp, { recursive: true, force: true });
  const outDir = join(temp, "dist-pedro");
  const r = spawnSync(process.execPath, [join(raiz, "scripts", "build-pedro-teste.mjs")], {
    cwd: raiz,
    encoding: "utf8",
    timeout: 180_000,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1", PEDRO_OUT_DIR: outDir, PEDRO_CACHE_DIR: join(temp, "cache") },
  });
  afterAll(() => rmSync(temp, { recursive: true, force: true }));
  const ler = (rota: string) => readFileSync(join(outDir, rota, "index.html"), "utf8");
  const paginas = r.status === 0 ? htmls(outDir) : [];
  const rotas = new Set(paginas.map((f) => relative(outDir, f).split("\\").join("/").replace(/\/?index\.html$/, "")));

  it("o build termina", () => {
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
  });

  for (const [rota, idioma] of [
    ["diario", "pt"],
    ["en/diario", "en"],
  ] as const) {
    describe(`/${rota}/`, () => {
      const html = r.status === 0 ? ler(rota) : "";
      const itens = [...html.matchAll(/<li\b[^>]*\bid="pr-(\d{3})"[^>]*>/g)].map((x) => ({ numero: Number(x[1]), tag: x[0] }));

      it("toda entrada confirmada e visível no pedro (inclusive as novas) resolve no build, do mais recente ao mais antigo", () => {
        expect(itens.map((i) => i.numero)).toEqual(doDiario.map((e) => e.numero));
        for (const n of NOVAS) expect(html, `#${n}`).toContain(`id="pr-${n}"`);
      });

      it("cada entrada traz o tema da sua frente e a data (data-tema, data-data)", () => {
        for (const { numero, tag } of itens) {
          const e = porNumero.get(numero) as Arquivo;
          expect(/data-tema="([a-z]+)"/.exec(tag)?.[1], `#${numero}`).toBe(temaDoTitulo(e.titulo));
          expect(/data-data="([0-9-]+)"/.exec(tag)?.[1], `#${numero}`).toBe(e.data);
          expect(tag, `#${numero}`).not.toMatch(/\bhidden\b/);
        }
      });

      it("resumo executivo: o total, os temas, o período e o mês mais recente saem do próprio feed", () => {
        const modelo = montarDiario(doDiario);
        const resumo = Object.fromEntries(
          [...html.matchAll(/<strong[^>]*data-resumo="([a-z]+)"[^>]*>([^<]*)</g)].map((x) => [x[1], x[2]]),
        );
        expect(resumo.entregas).toBe(String(modelo.total));
        expect(resumo.temas).toBe(String(modelo.temas.length));
        expect(resumo.recentes).toBe(String(modelo.meses[0]?.numeros.length));
        expect(resumo.periodo).toBe(`${rotuloCompleto(modelo.inicio, idioma)} – ${rotuloCompleto(modelo.fim, idioma)}`);
      });

      it("sumário por tema e por mês: contagem igual à das entradas e toda âncora existe", () => {
        const modelo = montarDiario(doDiario);
        const nav = /<nav\b[^>]*\bid="sumario"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? "";
        expect(nav).not.toBe("");
        for (const t of modelo.temas) {
          const link = new RegExp(`<a href="#${idTema(t.id)}"[^>]*>[\\s\\S]*?<span class="sumario-n">(\\d+)<`).exec(nav);
          expect(link?.[1], t.id).toBe(String(t.numeros.length));
        }
        for (const mes of modelo.meses) {
          const link = new RegExp(`<a href="#${idMes(mes.chave)}"[^>]*>[\\s\\S]*?<span class="sumario-n">(\\d+)<`).exec(nav);
          expect(link?.[1], mes.chave).toBe(String(mes.numeros.length));
        }
        const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
        const internos = [...html.matchAll(/href="#([^"]+)"/g)].map((x) => x[1] as string);
        expect(internos.length).toBeGreaterThan(modelo.temas.length + modelo.meses.length);
        expect(internos.filter((id) => !ids.has(id))).toEqual([]);
      });

      it("sem JS tudo aparece: os filtros nascem escondidos e nenhuma entrada ou seção vem com hidden", () => {
        expect(html).toMatch(/<div[^>]*\bdata-filtros\b[^>]*\bhidden\b|<div[^>]*\bhidden\b[^>]*\bdata-filtros\b/);
        expect(html).not.toMatch(/<(li|section)\b[^>]*\bhidden\b/);
        expect(html).toMatch(/aria-live="polite"/);
        expect(html).toMatch(/aria-pressed="true"/);
      });
    });
  }

  it("nenhum link das páginas EN leva a uma página PT (nem o contrário), fora o seletor de idioma", () => {
    const errados: string[] = [];
    for (const f of paginas) {
      const rotaArq = relative(outDir, f).split("\\").join("/").replace(/\/?index\.html$/, "");
      const idioma = rotaArq === "en" || rotaArq.startsWith("en/") ? "en" : "pt";
      for (const href of linksDeOutroIdioma(readFileSync(f, "utf8"), idioma, rotas)) errados.push(`${rotaArq || "/"} -> ${href}`);
    }
    expect(errados).toEqual([]);
    // As páginas EN que citam o diário passam a apontar para o diário EN.
    expect(ler("en/cv")).toMatch(/href="\/en\/diario#pr-\d{3}"/);
    expect(ler("cv")).toMatch(/href="\/diario#pr-\d{3}"/);
  });

  it("canário: o verificador pega o link EN para o diário PT e ignora o seletor de idioma", () => {
    const rs = new Set(["diario", "en/diario", "trajetoria", "en"]);
    expect(linksDeOutroIdioma('<a href="/diario#pr-025">Journal #025</a>', "en", rs)).toEqual(["/diario#pr-025"]);
    expect(linksDeOutroIdioma('<a href="/trajetoria">x</a><a href="/en/diario#pr-1">y</a>', "en", rs)).toEqual(["/trajetoria"]);
    expect(linksDeOutroIdioma('<a class="idioma" href="/diario/">PT</a>', "en", rs)).toEqual([]);
    expect(linksDeOutroIdioma('<a href="/en/diario#pr-1">x</a>', "pt", rs)).toEqual(["/en/diario#pr-1"]);
  });
});
