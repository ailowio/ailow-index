import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * W1-e (D-P01, D-P02): a stack ganha SÓ o router `ailow-index-pedro` e o middleware `ailow-index-pedro-noindex`.
 * O arquivo-base é o texto do commit e91d5b6 (test/fixtures/stack-index-e91d5b6.yaml), guardado como fixture
 * porque o checkout do CI é raso e não tem esse commit. Acrescenta garantias; test/deploy-stack.test.ts segue igual.
 */
const raiz = resolve(import.meta.dirname, "../..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");
const linhas = (t: string) => t.split(/\r?\n/);

const antigo = linhas(ler("test/fixtures/stack-index-e91d5b6.yaml"));
const atual = linhas(ler("ops/stack/index.yaml"));

/** Linhas do `antigo` que não aparecem, na mesma ordem, dentro de `novo` (lista vazia = só houve acréscimo). */
function linhasPerdidas(base: string[], novo: string[]): string[] {
  const perdidas: string[] = [];
  let i = 0;
  for (const l of base) {
    const j = novo.indexOf(l, i);
    if (j === -1) perdidas.push(l);
    else i = j + 1;
  }
  return perdidas;
}

const semComentarios = (ls: string[]) => ls.filter((l) => !l.trim().startsWith("#"));
const labelsDoRouter = (ls: string[], router: string) =>
  semComentarios(ls)
    .map((l) => l.trim())
    .filter((l) => l.startsWith(`- traefik.http.routers.${router}.`));

describe("stack: o que já existia não muda (D-P01)", () => {
  it("todas as linhas do arquivo-base seguem idênticas e na mesma ordem (só houve acréscimo)", () => {
    expect(linhasPerdidas(antigo, atual)).toEqual([]);
  });

  it("os routers ailow-index e ailow-index-www têm as mesmas labels de antes", () => {
    for (const r of ["ailow-index", "ailow-index-www"]) {
      expect(labelsDoRouter(atual, r), r).toEqual(labelsDoRouter(antigo, r));
      expect(labelsDoRouter(atual, r).length, r).toBeGreaterThanOrEqual(5);
    }
  });

  it("a mudança é só acréscimo de linhas e todas as novas são do pedro", () => {
    const novas = atual.filter((l) => !antigo.includes(l));
    expect(novas.length).toBeGreaterThan(0);
    for (const l of novas) {
      if (l.trim() === "" || l.trim().startsWith("#")) continue;
      expect(l, l).toContain("ailow-index-pedro");
    }
    expect(atual.length).toBeGreaterThan(antigo.length);
  });

  it("canário: apagar ou alterar uma linha antiga faz a checagem reprovar", () => {
    const apagada = atual.filter((l) => !l.includes("ailow-index-www.rule="));
    expect(linhasPerdidas(antigo, apagada)).toHaveLength(1);
    const alterada = atual.map((l) => l.replace("ailow-index-hsts.headers.stsSeconds=31536000", "ailow-index-hsts.headers.stsSeconds=1"));
    expect(linhasPerdidas(antigo, alterada)).toHaveLength(1);
  });
});

describe("stack: router e middleware do pedro (D-P02)", () => {
  const labels = labelsDoRouter(atual, "ailow-index-pedro");
  const texto = semComentarios(atual).join("\n");

  it("o router só casa com o Host pedro.ailow.com.br, com TLS, mesmo entrypoint e resolvedor", () => {
    expect(labels).toContain("- traefik.http.routers.ailow-index-pedro.rule=Host(`pedro.ailow.com.br`)");
    // `$` guardado numa constante: a interpolação `${...}` é do Compose, não deste arquivo.
    const c = "$";
    expect(labels).toContain(`- traefik.http.routers.ailow-index-pedro.entrypoints=${c}{ENTRYPOINT:-websecure}`);
    expect(labels).toContain("- traefik.http.routers.ailow-index-pedro.tls=true");
    expect(labels).toContain(
      `- traefik.http.routers.ailow-index-pedro.tls.certresolver=${c}{CERT_RESOLVER:?defina CERT_RESOLVER (nome do resolvedor ACME do Traefik)}`,
    );
    expect(labels).toContain("- traefik.http.routers.ailow-index-pedro.service=ailow-index");
  });

  it("a regra do router não casa com nenhum outro host nem com PathPrefix", () => {
    const regra = labels.find((l) => l.includes(".rule=")) ?? "";
    expect(regra.match(/Host\(/g)).toHaveLength(1);
    expect(regra).not.toMatch(/\|\||PathPrefix|HostRegexp|&&/);
    // nenhum outro router (apex, www) passou a casar com o host do pedro
    for (const r of ["ailow-index", "ailow-index-www"]) {
      const regraOutro = labelsDoRouter(atual, r).find((l) => l.includes(".rule=")) ?? "";
      expect(regraOutro, r).not.toContain("pedro.ailow.com.br");
    }
  });

  it("reaproveita o HSTS e acrescenta o middleware noindex, nessa ordem", () => {
    expect(labels).toContain("- traefik.http.routers.ailow-index-pedro.middlewares=ailow-index-hsts,ailow-index-pedro-noindex");
    expect(texto).toContain("traefik.http.middlewares.ailow-index-hsts.headers.stsSeconds=31536000");
  });

  it("o middleware noindex existe e define X-Robots-Tag: noindex, nofollow", () => {
    expect(texto).toContain(
      "traefik.http.middlewares.ailow-index-pedro-noindex.headers.customResponseHeaders.X-Robots-Tag=noindex, nofollow",
    );
  });

  it("todo middleware citado por algum router está definido (sem referência solta)", () => {
    const definidos = new Set([...texto.matchAll(/traefik\.http\.middlewares\.([a-z0-9-]+)\./g)].map((m) => m[1]));
    const citados = [...texto.matchAll(/routers\.[a-z0-9-]+\.middlewares=([^\n'"]+)/g)].flatMap((m) => m[1].split(","));
    expect(citados.length).toBeGreaterThanOrEqual(4);
    for (const nome of citados) expect(definidos.has(nome.trim()), nome).toBe(true);
  });

  it("o pedro aponta para o mesmo serviço e não cria outro (a porta continua a do nginx)", () => {
    expect(texto).not.toMatch(/services\.ailow-index-pedro/);
    expect(texto.match(/loadbalancer\.server\.port=8080/g)).toHaveLength(1);
  });

  it("canário: um middleware citado e não definido seria apanhado", () => {
    const quebrado = texto.replace("traefik.http.middlewares.ailow-index-pedro-noindex.headers", "traefik.http.middlewares.outro.headers");
    const definidos = new Set([...quebrado.matchAll(/traefik\.http\.middlewares\.([a-z0-9-]+)\./g)].map((m) => m[1]));
    expect(definidos.has("ailow-index-pedro-noindex")).toBe(false);
  });
});
