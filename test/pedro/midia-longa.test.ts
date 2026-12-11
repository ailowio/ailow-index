import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { removerPreviasLongas } from "../../scripts/integracao-midia-pedro.mjs";
import { destinoNaImagem, esquemaManifestoLongo, urlDaRelease } from "../../src/midia/manifesto-longo";
import { manifestoLongo, pecaLonga } from "../../src-pedro/conteudo/midia-longa";

/**
 * Rodada 3 (D-R3-01, ADR 011): mídia longa no próprio site. O manifesto é a fonte; o Dockerfile (ADD --checksum),
 * o nginx, o .gitignore/.dockerignore e a integração do build têm de concordar com ele.
 */
const raiz = resolve(import.meta.dirname, "../..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");
const dockerfile = ler("Dockerfile");

interface Add {
  hash: string;
  url: string;
  destino: string;
  flags: string;
  linha: number;
}

/** Linhas `ADD --checksum=sha256:<hash> [flags] <url> <destino>` do Dockerfile. */
function adds(texto: string): Add[] {
  const saida: Add[] = [];
  for (const [i, linha] of texto.split(/\r?\n/).entries()) {
    const m = /^ADD\s+--checksum=sha256:([0-9a-f]{64})((?:\s+--[a-z]+=\S+)*)\s+(https:\/\/\S+)\s+(\/\S+)\s*$/.exec(linha);
    if (m) saida.push({ hash: m[1], flags: m[2].trim(), url: m[3], destino: m[4], linha: i + 1 });
  }
  return saida;
}

/** Divergências entre o manifesto e os ADD do Dockerfile (lista vazia = de acordo). */
function divergencias(texto: string, pecas: { slug: string; sha256: string; url: string }[]): string[] {
  const lidos = adds(texto);
  const erros: string[] = [];
  for (const p of pecas) {
    const a = lidos.find((x) => x.destino === destinoNaImagem(p.slug));
    if (!a) erros.push(`${p.slug}: sem ADD para ${destinoNaImagem(p.slug)}`);
    else {
      if (a.hash !== p.sha256) erros.push(`${p.slug}: sha256 do ADD (${a.hash}) difere do manifesto (${p.sha256})`);
      if (a.url !== p.url) erros.push(`${p.slug}: url do ADD (${a.url}) difere do manifesto (${p.url})`);
    }
  }
  for (const a of lidos) {
    if (!pecas.some((p) => destinoNaImagem(p.slug) === a.destino)) erros.push(`ADD sem peça no manifesto: ${a.destino}`);
  }
  return erros;
}

describe("manifesto da mídia longa", () => {
  it("é válido e cada peça aponta para a release e para o caminho servido pelo slug", () => {
    expect(esquemaManifestoLongo.safeParse(manifestoLongo).success).toBe(true);
    for (const p of manifestoLongo.pecas) {
      expect(p.url).toBe(urlDaRelease(p.slug));
      expect(p.src).toBe(`/midia-longa/${p.slug}/video-720p.mp4`);
    }
  });

  it("A03: caminhos exatos que a home usa", () => {
    const a03 = pecaLonga("a03-apresentacao");
    expect(a03?.src).toBe("/midia-longa/a03-apresentacao/video-720p.mp4");
    expect(a03?.poster).toBe("/midia-longa/a03-apresentacao/poster.webp");
    expect(a03?.legendas).toEqual([
      { idioma: "pt", src: "/midia-longa/a03-apresentacao/legenda.pt.vtt" },
      { idioma: "en", src: "/midia-longa/a03-apresentacao/legenda.en.vtt" },
    ]);
  });

  // 2026-12-11 (colheita, autorizado pelo Pedro): +1 peça, o vídeo do Sebrae Comunica 2026 (master v6 aprovado).
  it("as 9 peças longas aprovadas estão no manifesto", () => {
    expect(manifestoLongo.pecas.map((p) => p.slug)).toEqual([
      "a03-apresentacao",
      "ailow-projeto-final-master",
      "entrevista-p1-improvisar-sob-pressao",
      "entrevista-p2-teoria-na-pratica",
      "entrevista-p3-da-dor-ao-sistema",
      "sebrae-comunica-2026",
      "tv-cidade-record",
      "tv-ufc-experiencias-inspiradoras",
      "tv-verdes-mares-globo",
    ]);
  });

  it("respeita os tetos longos: ≤ 250 MB, ≤ 35 min e média ≤ 1,6 Mbps", () => {
    for (const p of manifestoLongo.pecas) {
      expect(p.bytes, p.slug).toBeLessThanOrEqual(250_000_000);
      expect(p.duracao_s, p.slug).toBeLessThanOrEqual(35 * 60);
      expect((p.bytes * 8) / p.duracao_s, p.slug).toBeLessThanOrEqual(1_600_000);
    }
  });

  it("cada peça tem pôster e legendas versionados em public-pedro/midia-longa (e legenda PT sempre)", () => {
    for (const p of manifestoLongo.pecas) {
      expect(existsSync(join(raiz, "public-pedro", p.poster)), p.poster).toBe(true);
      expect(p.legendas.some((l) => l.idioma === "pt"), `${p.slug} sem legenda PT`).toBe(true);
      for (const l of p.legendas) expect(existsSync(join(raiz, "public-pedro", l.src)), l.src).toBe(true);
    }
  });
});

describe("Dockerfile x manifesto (ADD --checksum)", () => {
  it("o Dockerfile e o manifesto concordam em slug, hash, url e destino", () => {
    expect(divergencias(dockerfile, manifestoLongo.pecas)).toEqual([]);
    expect(adds(dockerfile)).toHaveLength(manifestoLongo.pecas.length);
  });

  it("todo ADD é legível pelo nginx (uid 101, modo 0644) e vem antes do COPY do dist-pedro", () => {
    const iDist = dockerfile.split(/\r?\n/).findIndex((l) => /^COPY\s+--from=build\s+\/site\/dist-pedro\s/.test(l)) + 1;
    expect(iDist).toBeGreaterThan(0);
    for (const a of adds(dockerfile)) {
      expect(a.flags, a.destino).toContain("--chown=101:101");
      expect(a.flags, a.destino).toContain("--chmod=0644");
      expect(a.linha, a.destino).toBeLessThan(iDist);
    }
  });

  it("as pastas de destino já existem (0755, dono 101) antes dos ADD: o --chmod=0644 do ADD tiraria o x da pasta que ele criasse", () => {
    // CI do PR #58 (2026-12-10): o ADD criou /usr/share/nginx/pedro sem x e o nginx respondeu 403 em "/".
    const linhas = dockerfile.split(/\r?\n/);
    const iInstall = linhas.findIndex((l) => /install -d -o 101 -g 101 -m 0755/.test(l));
    expect(iInstall, "sem install -d das pastas da mídia longa").toBeGreaterThan(-1);
    const bloco = [];
    for (let i = iInstall; i < linhas.length; i++) {
      bloco.push(linhas[i]);
      if (!linhas[i].trimEnd().endsWith("\\")) break;
    }
    const criadas = bloco.join(" ").split(/[\s\\]+/).filter((t) => t.startsWith("/usr/share/nginx/pedro"));
    expect(criadas).toContain("/usr/share/nginx/pedro");
    expect(criadas).toContain("/usr/share/nginx/pedro/midia-longa");
    for (const a of adds(dockerfile)) {
      const pasta = a.destino.slice(0, a.destino.lastIndexOf("/"));
      expect(criadas, `${pasta} não é pré-criada`).toContain(pasta);
      expect(iInstall + 1, a.destino).toBeLessThan(a.linha);
    }
  });

  it("comentário em linha própria: nenhuma linha ADD tem # no meio (L-0001)", () => {
    for (const l of dockerfile.split(/\r?\n/)) if (l.startsWith("ADD ")) expect(l).not.toContain("#");
  });

  it("canário: hash trocado, url trocada, ADD removido e ADD órfão reprovam", () => {
    const pecas = manifestoLongo.pecas;
    const primeiro = adds(dockerfile)[0];
    expect(divergencias(dockerfile.replace(primeiro.hash, "0".repeat(64)), pecas).join(" ")).toMatch(/sha256 do ADD/);
    expect(divergencias(dockerfile.replace(primeiro.url, `${primeiro.url}x`), pecas).join(" ")).toMatch(/url do ADD/);
    const semLinha = dockerfile
      .split("\n")
      .filter((l) => !l.includes(primeiro.destino))
      .join("\n");
    expect(divergencias(semLinha, pecas).join(" ")).toMatch(/sem ADD/);
    const orfao = `ADD --checksum=sha256:${"a".repeat(64)} --chown=101:101 --chmod=0644 https://exemplo.test/x.mp4 ${destinoNaImagem("fantasma")}`;
    expect(divergencias(`${dockerfile}\n${orfao}`, pecas).join(" ")).toMatch(/ADD sem peça/);
  });

  it("o mp4 nunca entra por COPY: nem o contexto do build nem o git carregam a prévia", () => {
    expect(ler(".gitignore")).toContain("public-pedro/midia-longa/*/video-720p.mp4");
    const di = ler(".dockerignore").split(/\r?\n/);
    const iPublic = di.indexOf("!public-pedro");
    const iExclusao = di.indexOf("public-pedro/midia-longa/*/video-720p.mp4");
    expect(iPublic).toBeGreaterThanOrEqual(0);
    // No .dockerignore a última regra que casa vence: a exclusão tem de vir DEPOIS da liberação.
    expect(iExclusao).toBeGreaterThan(iPublic);
  });
});

describe("o mp4 local não vai para o dist-pedro", () => {
  it("removerPreviasLongas apaga só video-720p.mp4 e mantém pôster e legendas", () => {
    const dist = mkdtempSync(join(tmpdir(), "dist-longa-"));
    try {
      const pasta = join(dist, "midia-longa", "peca");
      mkdirSync(pasta, { recursive: true });
      for (const n of ["video-720p.mp4", "poster.webp", "legenda.pt.vtt"]) writeFileSync(join(pasta, n), "x");
      expect(removerPreviasLongas(dist)).toEqual(["/midia-longa/peca/video-720p.mp4"]);
      expect(existsSync(join(pasta, "video-720p.mp4"))).toBe(false);
      expect(existsSync(join(pasta, "poster.webp"))).toBe(true);
      expect(existsSync(join(pasta, "legenda.pt.vtt"))).toBe(true);
      expect(removerPreviasLongas(join(dist, "nao-existe"))).toEqual([]);
    } finally {
      rmSync(dist, { recursive: true, force: true });
    }
  });

  it("o hook de fim de build chama a remoção (canário: sem a chamada, a prévia iria para a imagem)", () => {
    const fonte = ler("scripts/integracao-midia-pedro.mjs");
    const hook = fonte.slice(fonte.indexOf('"astro:build:done"'));
    expect(hook).toContain("removerPreviasLongas(");
    expect(fonte.replace(/removerPreviasLongas\(resolve/, "x(resolve")).not.toEqual(fonte);
  });
});

describe("nginx do pedro serve a mídia longa", () => {
  const nginx = ler("ops/web/nginx.conf");
  const pedro = nginx.slice(nginx.indexOf("server_name pedro.ailow.com.br;"));
  const bloco = /location \^~ \/midia-longa\/ \{[\s\S]*?\n {4}\}/.exec(pedro)?.[0] ?? "";

  it("tem location próprio com cabeçalhos do pedro, tipos de mp4/vtt/webp, charset do vtt e cache longo", () => {
    expect(bloco).not.toBe("");
    expect(bloco).toContain("include /etc/nginx/ailow/seguranca-pedro.conf;");
    expect(bloco).toMatch(/video\/mp4\s+mp4;/);
    expect(bloco).toMatch(/text\/vtt\s+vtt;/);
    expect(bloco).toMatch(/image\/webp\s+webp;/);
    expect(bloco).toMatch(/charset_types\s+text\/vtt;/);
    expect(bloco).toMatch(/expires\s+30d;/);
    expect(bloco).toMatch(/try_files\s+\$uri\s+=404;/);
  });

  it("nada desliga o Range (max_ranges 0, add_header solto) e a CSP libera media-src 'self'", () => {
    expect(nginx).not.toMatch(/max_ranges/);
    expect(pedro).not.toMatch(/add_header/);
    expect(ler("ops/web/seguranca-pedro.conf")).toMatch(/media-src 'self';/);
  });

  it("canário: se o location sumisse, o mp4 cairia no location / (no-cache) e a checagem reprova", () => {
    const sem = pedro.replace(bloco, "");
    expect(/location \^~ \/midia-longa\/ \{/.test(sem)).toBe(false);
    expect(/location \^~ \/midia-longa\/ \{/.test(pedro)).toBe(true);
  });
});
