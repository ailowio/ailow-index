import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Rodada 2 (PR #53): a integração de mídia da R3b (`scripts/integracao-midia-pedro.mjs`) é importada pelo
 * `astro.pedro.config.mjs`, mas não estava no `.dockerignore` (allowlist) nem num `COPY` do Dockerfile: o build
 * local passava e a imagem quebrava no CI (job `imagem`). Regra: todo arquivo local (`./...`) que uma config do
 * Astro importa entra na imagem pelos dois caminhos.
 */
const raiz = join(import.meta.dirname, "..", "..");
const ler = (f: string) => readFileSync(join(raiz, f), "utf8");

/** Imports relativos de um arquivo de config (`from "./x"`), normalizados sem o `./`. */
export function importsLocais(fonte: string): string[] {
  return [...fonte.matchAll(/from\s+["']\.\/([^"']+)["']/g)].map((m) => m[1]);
}

/** O caminho entra no contexto do build: alguma linha `!<prefixo>` da allowlist cobre o arquivo. */
export function permitidoNoContexto(dockerignore: string, arquivo: string): boolean {
  return dockerignore
    .split(/\r?\n/)
    .filter((l) => l.startsWith("!"))
    .map((l) => l.slice(1).trim())
    .some((p) => arquivo === p || arquivo.startsWith(`${p}/`));
}

/** Algum `COPY <origem> ...` do estágio de build leva o arquivo (origem igual ou pasta que o contém). */
export function copiadoNoBuild(dockerfile: string, arquivo: string): boolean {
  return dockerfile
    .split(/\r?\n/)
    .map((l) => /^COPY\s+(?!--from)(\S+)/.exec(l.trim())?.[1])
    .filter((o): o is string => Boolean(o))
    .some((o) => arquivo === o || arquivo.startsWith(`${o.replace(/\/$/, "")}/`));
}

describe("imagem leva todo arquivo local importado pelas configs do Astro", () => {
  const dockerfile = ler("Dockerfile");
  const dockerignore = ler(".dockerignore");
  const configs = ["astro.config.mjs", "astro.pedro.config.mjs"];

  for (const config of configs) {
    for (const arquivo of importsLocais(ler(config))) {
      it(`${config} → ${arquivo}: permitido no .dockerignore`, () => {
        expect(permitidoNoContexto(dockerignore, arquivo)).toBe(true);
      });
      it(`${config} → ${arquivo}: copiado no Dockerfile`, () => {
        expect(copiadoNoBuild(dockerfile, arquivo)).toBe(true);
      });
    }
  }

  it("CANÁRIO: arquivo fora da allowlist e sem COPY reprova", () => {
    expect(permitidoNoContexto("*\n!src\n", "scripts/x.mjs")).toBe(false);
    expect(copiadoNoBuild("COPY src src\n", "scripts/x.mjs")).toBe(false);
    expect(permitidoNoContexto("*\n!scripts/x.mjs\n", "scripts/x.mjs")).toBe(true);
    expect(copiadoNoBuild("COPY scripts/x.mjs scripts/x.mjs\n", "scripts/x.mjs")).toBe(true);
  });

  it("as configs têm ao menos um import local (o teste não passa vazio)", () => {
    expect(configs.flatMap((c) => importsLocais(ler(c))).length).toBeGreaterThan(0);
  });
});
