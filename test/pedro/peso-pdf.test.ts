import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

/** W8: o link de download do PDF do CV não entra no peso da página (o navegador não o baixa ao abrir); imagem entra. */
const script = join(resolve(import.meta.dirname, "..", ".."), "scripts", "peso.mjs");
let tmp = "";
afterEach(() => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  tmp = "";
});

function medir(extensao: string) {
  tmp = mkdtempSync(join(tmpdir(), "peso-pdf-"));
  const dist = join(tmp, "dist");
  mkdirSync(join(dist, "cv"), { recursive: true });
  writeFileSync(join(dist, "index.html"), `<html><body><a href="/cv/anexo.${extensao}" download>baixar</a></body></html>`);
  writeFileSync(join(dist, "cv", `anexo.${extensao}`), randomBytes(80 * 1024));
  const orc = join(tmp, "orc.json");
  writeFileSync(orc, JSON.stringify({ padrao: { jsGzKB: 10, pesoGzKB: 60 }, rotas: {} }));
  return spawnSync(process.execPath, [script, "--dist", dist, "--orcamentos", orc], { encoding: "utf8" });
}

describe("peso: PDF de download", () => {
  it("PDF de 80 KiB linkado para download não estoura o orçamento de 60 KiB", () => {
    expect(medir("pdf").status).toBe(0);
  });

  it("CANÁRIO: o mesmo arquivo como imagem (.png) estoura, então o gate continua mordendo", () => {
    expect(medir("png").status).toBe(1);
  });
});
