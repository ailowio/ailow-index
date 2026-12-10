import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { arquivosDeMidia, copiarMidia, usadosPeloConteudo } from "../../scripts/integracao-midia-pedro.mjs";

/** D-R05: a mídia do pacote da bancada chega ao dist-pedro por cópia no build, só o que o conteúdo cita. */
const RAIZ = resolve(import.meta.dirname, "../..");

describe("integração de mídia do pedro (D-R05)", () => {
  // Rodada 3, S7 (D-R3-S7-05): a /midia passou a mostrar todos os curtos de public/midia; entram o pitch e o teaser
  // P3 (importados na S1). A regra "conteúdo cita = pastas" é conferida também em test/pedro/r3-midia.test.ts.
  it("lê do conteúdo os 12 vídeos e os 3 pôsteres, e todos existem em public/", () => {
    const { slugs, posters } = usadosPeloConteudo(RAIZ);
    expect(slugs).toEqual([
      "chao-1-dois-quadros",
      "chao-2-sinal-chegou",
      "e6-maquinas-contam-a-producao",
      "fixado-00-o-que-eu-faco",
      "pitch-ailow-cloud",
      "reel-50-usuarios-numa-fila",
      "reel-do-talao-a-5-toques",
      "reel-o-deploy-falhou",
      "reel-venda-em-5-toques",
      "teaser-p1-improvisar-sob-pressao",
      "teaser-p2-teoria-na-pratica",
      "teaser-p3-da-dor-ao-sistema",
    ]);
    expect(posters).toEqual(["/entrevistas/record.webp", "/entrevistas/ufc.webp", "/entrevistas/verdes-mares.webp"]);
    expect(() => arquivosDeMidia(RAIZ)).not.toThrow();
  });

  it("copia vídeo, pôster e legenda, e nada além (sem site.json do pacote)", () => {
    const destino = mkdtempSync(join(tmpdir(), "midia-pedro-"));
    try {
      const urls = copiarMidia(RAIZ, destino);
      expect(urls).toContain("/midia/fixado-00-o-que-eu-faco/video-720p.mp4");
      for (const u of urls) expect(existsSync(join(destino, u)), u).toBe(true);
      expect(existsSync(join(destino, "midia", "fixado-00-o-que-eu-faco", "site.json"))).toBe(false);
    } finally {
      rmSync(destino, { recursive: true, force: true });
    }
  });

  it("canário: slug citado e ausente em public/ derruba o build com a lista do que falta", () => {
    const raiz = mkdtempSync(join(tmpdir(), "midia-pedro-raiz-"));
    try {
      mkdirSync(join(raiz, "content", "pedro"), { recursive: true });
      mkdirSync(join(raiz, "public"), { recursive: true });
      writeFileSync(join(raiz, "content", "pedro", "midia.pt.md"), '---\nvideos_bancada:\n  - slug: "nao-existe"\n    titulo: "x"\n---\n');
      expect(() => arquivosDeMidia(raiz)).toThrow(/nao-existe/);
    } finally {
      rmSync(raiz, { recursive: true, force: true });
    }
  });

  it("o conteúdo EN cita os mesmos arquivos que o PT", () => {
    const so = (i: string) => [...readFileSync(join(RAIZ, "content", "pedro", `midia.${i}.md`), "utf8").matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(so("en")).toEqual(so("pt"));
  });
});
