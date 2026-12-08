import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * W1-e (D-P01, D-P02): o nginx da imagem atende dois hosts. O apex continua o `default_server`; o `server`
 * do pedro nasce não indexável em CADA location (o `add_header` do nginx não herda de nível acima).
 * Lê os arquivos como texto; o job `imagem` do CI sobe o container de verdade (scripts/smoke-imagem.mjs).
 * Estes testes ACRESCENTAM garantias; os testes de test/imagem-nginx.test.ts seguem como estavam.
 */
const raiz = resolve(import.meta.dirname, "../..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");

const nginx = ler("ops/web/nginx.conf");
const seguranca = ler("ops/web/seguranca.conf");
const segurancaPedro = ler("ops/web/seguranca-pedro.conf");
const dockerfile = ler("Dockerfile");
const dockerignore = ler(".dockerignore");

const INCLUDE_PEDRO = "include /etc/nginx/ailow/seguranca-pedro.conf;";

/** `types { ... }` tem chaves aninhadas dentro de um location; sai do texto antes de recortar blocos. */
const semTypes = (t: string) => t.replace(/types\s*\{[^}]*\}/g, "TYPES;");

/** Blocos `server { ... }` de primeiro nível (fecham com `}` na coluna 0). */
function servers(texto: string): string[] {
  return [...semTypes(texto).matchAll(/^server \{[\s\S]*?^\}/gm)].map((m) => m[0]);
}

const bloco = (texto: string, serverName: string) => {
  const achado = servers(texto).find((s) => new RegExp(`server_name\\s+${serverName.replace(/\./g, "\\.")};`).test(s));
  expect(achado, `server com server_name ${serverName}`).toBeDefined();
  return achado as string;
};

const locations = (server: string) => [...server.matchAll(/location\s+[^{]+\{[^}]*\}/g)].map((m) => m[0]);

/** Quantas vezes `default_server` aparece em diretivas `listen` do arquivo (comentários não contam). */
function defaultServers(texto: string): number {
  return texto
    .split(/\r?\n/)
    .filter((l) => !l.trim().startsWith("#"))
    .filter((l) => /^\s*listen\s[^;]*\bdefault_server\b/.test(l)).length;
}

/** Locations do server que NÃO incluem o arquivo de cabeçalhos do pedro (lista vazia = tudo coberto). */
function locationsSemNoindex(server: string): string[] {
  return locations(server).filter((l) => !l.includes(INCLUDE_PEDRO));
}

const apex = bloco(nginx, "_");
const pedro = bloco(nginx, "pedro.ailow.com.br");

describe("nginx: dois hosts na mesma imagem (D-P01)", () => {
  it("há exatamente dois server, e exatamente um default_server: o apex", () => {
    expect(servers(nginx)).toHaveLength(2);
    expect(defaultServers(nginx)).toBe(1);
    expect(apex).toMatch(/listen\s+8080\s+default_server;/);
    expect(apex).toMatch(/root\s+\/usr\/share\/nginx\/html;/);
    expect(pedro).not.toMatch(/default_server/);
  });

  it("o server do pedro atende só o host dele, em outra raiz, na mesma porta interna", () => {
    expect(pedro).toMatch(/listen\s+8080;/);
    expect(pedro).toMatch(/server_name\s+pedro\.ailow\.com\.br;/);
    expect(pedro).toMatch(/root\s+\/usr\/share\/nginx\/pedro;/);
    expect(pedro).toMatch(/server_tokens\s+off;/);
    expect(pedro).toMatch(/client_max_body_size\s+1k;/);
    expect(pedro).toMatch(/absolute_redirect\s+off;/);
    expect(pedro).toMatch(/\$request_method !~ \^\(GET\|HEAD\)\$/);
    expect(pedro).toMatch(/access_log\s+\/dev\/stdout\s+ailow_json;/);
  });

  it("o apex não perdeu nada: /health, /pedro/entrevistas e o cache do cartão seguem no server padrão", () => {
    expect(apex).toContain("location = /health");
    expect(apex).toContain("location = /pedro/entrevistas/");
    expect(apex).toContain("location = /cartao/sw.js");
    expect(apex).toContain("include /etc/nginx/ailow/csp-hashes.conf;");
    expect(apex).not.toMatch(/seguranca-pedro/);
    expect(apex).not.toMatch(/X-Robots-Tag/i);
  });

  it("o pedro usa a CSP por hash própria e a raiz própria (nada do apex)", () => {
    expect(pedro).toContain("include /etc/nginx/ailow/csp-hashes-pedro.conf;");
    expect(pedro).not.toMatch(/include\s+\/etc\/nginx\/ailow\/csp-hashes\.conf;/);
    expect(pedro).not.toMatch(/include\s+\/etc\/nginx\/ailow\/seguranca\.conf;/);
  });
});

describe("nginx pedro: noindex em toda location (D-P02)", () => {
  it("toda location do server pedro inclui seguranca-pedro.conf (que traz o X-Robots-Tag)", () => {
    const locs = locations(pedro);
    expect(locs.length).toBeGreaterThanOrEqual(5);
    expect(locationsSemNoindex(pedro)).toEqual([]);
  });

  it("não há add_header solto no server pedro: os cabeçalhos vêm só do include (sem herança incerta)", () => {
    expect(pedro).not.toMatch(/add_header/);
  });

  it("cobre HTML, assets com hash, imagens, arquivo oculto e a página 404", () => {
    for (const cabecalho of ["location /", "location ^~ /_astro/", "location ~* \\.(webp", "location ~ /\\.", "location @nao_encontrado"]) {
      expect(pedro, cabecalho).toContain(cabecalho);
    }
    expect(pedro).toMatch(/error_page\s+404\s+@nao_encontrado;/);
  });

  it("a página 404 do pedro é HTML com meta robots noindex e status 404", () => {
    const b = locations(pedro).find((l) => l.includes("@nao_encontrado")) ?? "";
    expect(b).toMatch(/return\s+404\s+"/);
    expect(b).toContain('<meta name=\\"robots\\" content=\\"noindex, nofollow\\">');
    expect(b).toMatch(/default_type\s+text\/html;/);
  });

  it("HTML revalida e assets com hash ficam em cache longo", () => {
    const raizHtml = locations(pedro).find((l) => /^location \/ \{/.test(l)) ?? "";
    expect(raizHtml).toMatch(/expires\s+-1;/);
    expect(raizHtml).toMatch(/try_files\s+\$uri\s+\$uri\/\s+=404;/);
    const astro = locations(pedro).find((l) => l.startsWith("location ^~ /_astro/")) ?? "";
    expect(astro).toMatch(/expires\s+1y;/);
  });

  it("canário: tirar o include de uma location faz a checagem reprovar", () => {
    const quebrado = pedro.replace(INCLUDE_PEDRO, "# include removido");
    expect(locationsSemNoindex(quebrado).length).toBeGreaterThan(0);
    // e a versão intacta passa (a checagem não reprova tudo por padrão)
    expect(locationsSemNoindex(pedro)).toEqual([]);
  });

  it("canário: um segundo default_server faz a contagem reprovar", () => {
    const duplicado = nginx.replace("listen 8080;", "listen 8080 default_server;");
    expect(defaultServers(duplicado)).toBe(2);
    expect(defaultServers(nginx.replace(/ default_server/g, ""))).toBe(0);
  });
});

describe("ops/web/seguranca-pedro.conf", () => {
  const cabecalhos = (t: string) =>
    t
      .split(/\r?\n/)
      .filter((l) => l.startsWith("add_header "))
      .sort();

  it("traz o X-Robots-Tag noindex, nofollow", () => {
    expect(segurancaPedro).toContain('add_header X-Robots-Tag "noindex, nofollow" always;');
  });

  it("CSP por hash própria: variável do pedro, sem a do apex, sem unsafe-inline/eval em script, sem terceiros", () => {
    const csp = /add_header Content-Security-Policy "([^"]+)" always;/.exec(segurancaPedro)?.[1] ?? "";
    const script = csp.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
    expect(script).toContain("$csp_script_hashes_pedro");
    expect(script).not.toMatch(/\$csp_script_hashes(?!_pedro)/);
    expect(script).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/https?:|\*/);
  });

  it("é o seguranca.conf do apex mais o noindex: nenhum outro cabeçalho diverge (anti-deriva)", () => {
    const esperado = cabecalhos(
      seguranca.replace("$csp_script_hashes", "$csp_script_hashes_pedro").concat('\nadd_header X-Robots-Tag "noindex, nofollow" always;\n'),
    );
    expect(cabecalhos(segurancaPedro)).toEqual(esperado);
  });

  it("HSTS continua só no Traefik", () => {
    expect(segurancaPedro).not.toMatch(/Strict-Transport-Security/i);
  });

  it("canário: sem a linha do X-Robots-Tag a checagem de conteúdo reprova", () => {
    const sem = segurancaPedro.replace(/add_header X-Robots-Tag[^\n]*\n/, "");
    expect(sem).not.toContain('add_header X-Robots-Tag "noindex, nofollow" always;');
  });
});

describe("Dockerfile e .dockerignore: o segundo build entra na imagem (W1-e)", () => {
  const instrucoes = dockerfile.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#"));
  const ignorados = dockerignore.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));

  it("o estágio de build leva o que o build do pedro lê", () => {
    for (const origem of ["astro.pedro.config.mjs", "src-pedro", "public-pedro"]) {
      expect(
        instrucoes.some((l) => new RegExp(`^COPY\\s+${origem.replace(/\./g, "\\.")}\\b`).test(l)),
        `COPY ${origem}`,
      ).toBe(true);
      expect(ignorados, `.dockerignore: !${origem}`).toContain(`!${origem}`);
    }
  });

  it("gera os hashes de CSP do dist-pedro num arquivo próprio, com a variável do pedro", () => {
    expect(dockerfile).toMatch(/node scripts\/csp\.mjs dist-pedro \/site\/csp-hashes-pedro\.conf csp_script_hashes_pedro/);
  });

  it("o runtime copia dist-pedro para /usr/share/nginx/pedro e os dois arquivos de conf novos", () => {
    expect(dockerfile).toMatch(/COPY --from=build \/site\/dist-pedro \/usr\/share\/nginx\/pedro/);
    expect(dockerfile).toMatch(/COPY --from=build \/site\/csp-hashes-pedro\.conf \/etc\/nginx\/ailow\/csp-hashes-pedro\.conf/);
    expect(dockerfile).toMatch(/COPY ops\/web\/seguranca-pedro\.conf \/etc\/nginx\/ailow\/seguranca-pedro\.conf/);
  });

  it("segue sem root e com os mesmos dois FROM; comentário só em linha própria (L-0001)", () => {
    const users = instrucoes.filter((l) => /^USER\s/i.test(l.trim()));
    expect(users[users.length - 1].trim()).toBe("USER 101");
    expect(instrucoes.filter((l) => /^FROM\s/i.test(l))).toHaveLength(2);
    for (const l of instrucoes) expect(l, l).not.toMatch(/\s#\s/);
  });

  it("guarda: quando content/pedro existir, o Dockerfile e o .dockerignore têm de levá-lo ao build", () => {
    if (!existsSync(join(raiz, "content", "pedro"))) return;
    expect(instrucoes.some((l) => /^COPY\s+content\b/.test(l)), "COPY content no Dockerfile").toBe(true);
    expect(ignorados).toContain("!content");
  });
});
