import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { confDeHashes, hashesDoDist, scriptsInline, scriptsSemHash } from "../../scripts/csp.mjs";
import { htmls } from "./varredura";

/**
 * W1-e: a CSP por hash também cobre o dist-pedro (D-P01, D-P02). Constrói o subdomínio de verdade numa pasta
 * temporária (como build-pedro.test.ts), roda o scripts/csp.mjs como o Dockerfile roda e confere que TODO
 * `<script>` inline de TODA página tem o hash no trecho gerado.
 */
const raiz = resolve(import.meta.dirname, "../..");
let tmp = "";
let dist = "";

beforeAll(() => {
  // Dentro do repositório (o Astro renomeia arquivos entre pastas e não cruza drives); ignorada pelo git.
  tmp = mkdtempSync(join(raiz, "test", ".tmp-build-csp-pedro-"));
  dist = join(tmp, "dist-pedro");
  const r = spawnSync(process.execPath, [join(raiz, "scripts", "build-pedro-teste.mjs")], {
    cwd: raiz,
    encoding: "utf8",
    timeout: 180_000,
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: "1",
      PEDRO_OUT_DIR: dist,
      PEDRO_CACHE_DIR: join(tmp, "cache"),
    },
  });
  expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
}, 200_000);

afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("CSP por hash do dist-pedro", () => {
  it("todo script inline de toda página do pedro tem o hash no trecho gerado", () => {
    const hashes = hashesDoDist(dist);
    expect(hashes.length).toBeGreaterThanOrEqual(1);
    const csp = `script-src 'self' ${hashes.join(" ")}`;
    const paginas = htmls(dist);
    expect(paginas.length).toBeGreaterThan(20);
    for (const p of paginas) expect(scriptsSemHash(readFileSync(p, "utf8"), csp), p).toEqual([]);
  });

  it("canário: 1 byte a mais num script inline do pedro deixa o script sem hash", () => {
    const csp = `script-src 'self' ${hashesDoDist(dist).join(" ")}`;
    const html = readFileSync(join(dist, "index.html"), "utf8");
    const [primeiro] = scriptsInline(html);
    expect(primeiro, "a home do pedro tem script inline").toBeTruthy();
    expect(scriptsSemHash(html.replace(primeiro, `${primeiro};`), csp)).toHaveLength(1);
  });

  it("o trecho gerado usa a variável do pedro quando o nome é passado, e a do apex por padrão", () => {
    expect(confDeHashes(["'sha256-abc='"], "csp_script_hashes_pedro")).toMatch(/^set \$csp_script_hashes_pedro "'sha256-abc='";$/m);
    expect(confDeHashes(["'sha256-abc='"])).toMatch(/^set \$csp_script_hashes "'sha256-abc='";$/m);
  });

  it("a linha de comando grava o arquivo do pedro com a variável do pedro", () => {
    const saida = join(tmp, "csp-hashes-pedro.conf");
    const r = spawnSync(process.execPath, [join(raiz, "scripts", "csp.mjs"), dist, saida, "csp_script_hashes_pedro"], {
      encoding: "utf8",
    });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const conf = readFileSync(saida, "utf8");
    expect(conf).toMatch(/^set \$csp_script_hashes_pedro "('sha256-[A-Za-z0-9+/=]+' ?)+";$/m);
    expect(conf).not.toMatch(/set \$csp_script_hashes "/);
  });

  it("nome de variável inválido na linha de comando é recusado (nada de injetar diretiva no nginx)", () => {
    const r = spawnSync(process.execPath, [join(raiz, "scripts", "csp.mjs"), dist, join(tmp, "x.conf"), "a b; return 200"], {
      encoding: "utf8",
    });
    expect(r.status).not.toBe(0);
  });
});
