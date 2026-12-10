import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEGRAUS } from "../../src/data/na-tv";
import { capitulosDoHtml, dividirPorH2 } from "../../src-pedro/lib/corpo";
import { ancoraDiario, provaDe } from "../../src-pedro/lib/evidencias";
import { RAIZ } from "./conteudo-fs";

describe("provaDe: para onde a prova de uma evidência aponta", () => {
  const visiveis = new Set([25]);

  it("feed visível no /diario do subdomínio vira a âncora da entrada", () => {
    expect(provaDe("feed:#25", visiveis)).toEqual({ tipo: "feed", numero: 25, href: "/diario#pr-025" });
    expect(ancoraDiario(7)).toBe("/diario#pr-007");
  });

  it("feed fora do /diario (pendente ou só do apex) não vira link", () => {
    expect(provaDe("feed:#26", visiveis)).toEqual({ tipo: "feed", numero: 26 });
  });

  it("link público, dado da trajetória e fato da SPEC", () => {
    expect(provaDe("https://github.com/ailowio/apps/pull/1", visiveis)).toEqual({
      tipo: "publica",
      href: "https://github.com/ailowio/apps/pull/1",
    });
    expect(provaDe("dado:src/data/trajetoria.ts", visiveis)).toEqual({ tipo: "dado", href: "/trajetoria" });
    expect(provaDe("spec:§1", visiveis)).toEqual({ tipo: "spec" });
  });
});

describe("dividirPorH2: seções do HTML renderizado", () => {
  it("separa a introdução e cada seção iniciada por h2", () => {
    const { intro, secoes } = dividirPorH2('<p>a</p><h2 id="x">Um</h2><p>b</p><h2>Dois</h2><p>c</p>');
    expect(intro).toBe("<p>a</p>");
    expect(secoes).toEqual([
      { titulo: '<h2 id="x">Um</h2>', corpo: "<p>b</p>" },
      { titulo: "<h2>Dois</h2>", corpo: "<p>c</p>" },
    ]);
  });

  it("sem introdução e sem h2", () => {
    expect(dividirPorH2("<h2>A</h2>x").intro).toBe("");
    expect(dividirPorH2("<p>só texto</p>")).toEqual({ intro: "<p>só texto</p>", secoes: [] });
  });
});

describe("capitulosDoHtml: índice de capítulos do case narrativo", () => {
  it("cada h2 com id vira {id, texto}, sem as tags internas e com as entidades decodificadas", () => {
    const html = '<p>a</p><h2 id="nov2024-a-conta">Nov/2024: a <em>conta</em></h2><p>b</p><h2 id="o-que-a-eletrica-ensinou">O que a elétrica &amp; o quadro</h2>';
    expect(capitulosDoHtml(html)).toEqual([
      { id: "nov2024-a-conta", texto: "Nov/2024: a conta" },
      { id: "o-que-a-eletrica-ensinou", texto: "O que a elétrica & o quadro" },
    ]);
  });

  it("canário: h2 sem id fica fora (sem âncora não há link) e h3 não conta", () => {
    expect(capitulosDoHtml('<h2>Sem id</h2><h3 id="x">Sub</h3>')).toEqual([]);
  });
});

describe("YouTube só com a CSP do pedro pronta (ADR 005)", () => {
  const csp = readFileSync(join(RAIZ, "ops", "web", "seguranca-pedro.conf"), "utf8");

  it("enquanto algum degrau da Na TV tiver youtubeId, a CSP do subdomínio precisa liberar o frame-src do youtube-nocookie", () => {
    const comVideo = DEGRAUS.filter((d) => d.youtubeId);
    if (comVideo.length > 0) expect(csp).toMatch(/frame-src[^;]*https:\/\/www\.youtube-nocookie\.com/);
    else expect(csp).not.toMatch(/youtube/);
  });

  it("canário: a CSP atual NÃO libera frames (por isso a /midia não pode renderizar o player sem a decisão)", () => {
    expect(csp).not.toMatch(/frame-src/);
  });
});
