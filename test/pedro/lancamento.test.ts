import { describe, expect, it } from "vitest";
import { PEDRO_PUBLIC_LAUNCH, metaRobots, robotsTxtPedro } from "../../src-pedro/config/lancamento";
import { jsonLdPessoa } from "../../src-pedro/config/seo";
import { htmlsComIndexacaoAberta } from "./varredura";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// D-P02: o subdomínio nasce não indexável; ligar a indexação é decisão do Pedro, em PR próprio.
describe("lançamento do subdomínio (D-P02)", () => {
  it("a flag versionada está desligada", () => {
    expect(PEDRO_PUBLIC_LAUNCH).toBe(false);
  });

  it("com a flag desligada: meta noindex, nofollow e robots.txt com Disallow: /", () => {
    expect(metaRobots(false)).toBe("noindex, nofollow");
    expect(robotsTxtPedro(false)).toContain("Disallow: /\n");
    expect(robotsTxtPedro(false)).not.toMatch(/^Allow:/m);
  });

  it("nunca declara sitemap", () => {
    expect(robotsTxtPedro(false)).not.toMatch(/sitemap/i);
    expect(robotsTxtPedro(true)).not.toMatch(/sitemap/i);
  });

  it("com a flag ligada o meta some (é o que o canário abaixo exercita)", () => {
    expect(metaRobots(true)).toBeNull();
  });
});

describe("JSON-LD Person (só fatos da SPEC §1)", () => {
  const ld = jsonLdPessoa();
  const texto = JSON.stringify(ld);

  it("traz nome, cidade, formação e vínculos", () => {
    expect(ld["@type"]).toBe("Person");
    expect(ld.name).toBe("Pedro Fernandes");
    expect(ld.address.addressLocality).toBe("Fortaleza");
    expect(ld.address.addressRegion).toBe("CE");
    expect(ld.alumniOf.map((a) => a.name)).toEqual(["Universidade Federal do Ceará", "Fundação Getulio Vargas"]);
    expect(ld.worksFor.map((o) => o.name)).toEqual(["Ailow", "Copel"]);
  });

  it("não traz idade, e-mail, telefone nem marcador pendente", () => {
    expect(texto).not.toMatch(/birth|age|email|telephone|@ailow|\{\{PREENCHER/i);
  });
});

describe("varredura de indexação (a mesma do build, aqui como canário)", () => {
  function dist(html: string) {
    const d = mkdtempSync(join(tmpdir(), "pedro-noindex-"));
    mkdirSync(join(d, "x"), { recursive: true });
    writeFileSync(join(d, "x", "index.html"), html);
    return d;
  }

  it("CANÁRIO: página sem noindex, nofollow é reprovada", () => {
    const d = dist(`<!doctype html><html><head><title>x</title>${metaRobots(true) ?? ""}</head></html>`);
    try {
      expect(htmlsComIndexacaoAberta(d)).toHaveLength(1);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });

  it("página com noindex, nofollow passa", () => {
    const d = dist(`<html><head><meta name="robots" content="${metaRobots(false)}"></head></html>`);
    try {
      expect(htmlsComIndexacaoAberta(d)).toEqual([]);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });
});
