import type { AddressInfo } from "node:net";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarServidor } from "../../scripts/servir-estatico.mjs";

/** O servidor do E2E do pedro (W1-e): imita o nginx para rotas-diretório e não sai da pasta servida. */
let tmp = "";
let base = "";
let real: ReturnType<typeof criarServidor>;

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), "servir-estatico-"));
  mkdirSync(join(tmp, "site", "cases"), { recursive: true });
  writeFileSync(join(tmp, "site", "index.html"), "<p>home</p>");
  writeFileSync(join(tmp, "site", "cases", "index.html"), "<p>cases</p>");
  writeFileSync(join(tmp, "site", "robots.txt"), "User-agent: *\nDisallow: /\n");
  writeFileSync(join(tmp, "segredo.txt"), "fora da pasta servida");
  real = criarServidor(join(tmp, "site"));
  await new Promise<void>((ok) => real.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(real.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise((ok) => real.close(ok));
  rmSync(tmp, { recursive: true, force: true });
});

const pegar = (p: string, init?: RequestInit) => fetch(`${base}${p}`, { redirect: "manual", ...init });

describe("scripts/servir-estatico.mjs", () => {
  it("serve index.html da raiz e das rotas-diretório, com o content-type certo", async () => {
    const home = await pegar("/");
    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toMatch(/^text\/html/);
    expect(await home.text()).toBe("<p>home</p>");
    expect(await (await pegar("/cases/")).text()).toBe("<p>cases</p>");
    expect((await pegar("/robots.txt")).headers.get("content-type")).toMatch(/^text\/plain/);
  });

  it("rota sem barra final redireciona para a com barra (como o nginx)", async () => {
    const r = await pegar("/cases");
    expect(r.status).toBe(301);
    expect(r.headers.get("location")).toBe("/cases/");
  });

  it("rota inexistente é 404 e método de escrita é 405", async () => {
    expect((await pegar("/nao-existe/")).status).toBe(404);
    expect((await pegar("/", { method: "POST", body: "x" })).status).toBe(405);
  });

  it("canário: não sai da pasta servida (../, %2e%2e e barra invertida não alcançam arquivo de fora)", async () => {
    for (const p of ["/../segredo.txt", "/%2e%2e/segredo.txt", "/..%2fsegredo.txt", "/%2e%2e%5csegredo.txt"]) {
      const r = await pegar(p);
      expect(r.status, p).not.toBe(200);
      expect(await r.text(), p).not.toContain("fora da pasta servida");
    }
  });
});
