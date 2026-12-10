import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  closeSync,
  ftruncateSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TETOS_LONGO, esquemaSite } from "../../src/midia/pacote";
import { importarPacote, validarPacote } from "../../src/midia/validar";
import { esquemaManifestoLongo, urlDaRelease } from "../../src/midia/manifesto-longo";

/**
 * Rodada 3 (D-R3-01, ADR 011): pacote longo (`hospedagem: "release"`), com tetos próprios.
 * Os pacotes são montados em pasta temporária; os "grandes" são arquivos esparsos (só o tamanho conta).
 */
let tmp: string;
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "midia-longa-"));
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
});

const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom", "latin1"), Buffer.alloc(64, 1)]);
const WEBP = Buffer.concat([Buffer.from("RIFF", "latin1"), Buffer.alloc(4), Buffer.from("WEBP", "latin1"), Buffer.alloc(32, 2)]);
const VTT = "WEBVTT\n\n1\n00:00:00.000 --> 00:00:02.000\nOlá, eu sou o Pedro.\n";

const siteBase = {
  slug: "peca-longa",
  titulo: "Peça longa de teste",
  tipo: "apresentacao",
  hospedagem: "release",
  formato: "16:9",
  duracao_s: 600,
  data: "2026-12-10",
  aprovado_por: "Pedro",
  aprovado_em: "2026-12-10",
  fatos: [],
  selo_ia: false,
};

interface Opcoes {
  site?: Record<string, unknown>;
  bytesVideo?: number;
  arquivos?: string[];
}

/** Monta `tmp/origem/<slug>` com os arquivos pedidos (padrão: pacote longo completo PT+EN). */
function montar(op: Opcoes = {}): string {
  const site = { ...siteBase, ...(op.site ?? {}) };
  const pasta = join(tmp, "origem", String(site.slug));
  mkdirSync(pasta, { recursive: true });
  writeFileSync(join(pasta, "site.json"), JSON.stringify(site, null, 2));
  const lista = op.arquivos ?? ["video-720p.mp4", "poster.webp", "legenda.pt.vtt", "legenda.en.vtt"];
  for (const nome of lista) {
    const alvo = join(pasta, nome);
    if (nome.endsWith(".mp4")) {
      writeFileSync(alvo, MP4);
      if (op.bytesVideo) {
        const fd = openSync(alvo, "r+");
        ftruncateSync(fd, op.bytesVideo);
        closeSync(fd);
      }
    } else if (nome.endsWith(".webp")) writeFileSync(alvo, WEBP);
    else writeFileSync(alvo, VTT);
  }
  return pasta;
}

const textos = (r: { erros: string[] }) => r.erros.join(" | ");
const dirs = () => ({
  destino: join(tmp, "public-pedro", "midia-longa"),
  releaseDir: join(tmp, "release"),
  manifesto: join(tmp, "midia-longa.json"),
});
const importar = (pasta: string, extra: { substituir?: boolean } = {}) =>
  importarPacote(pasta, { destino: join(tmp, "curto"), longo: dirs(), ...extra });

describe("pacote longo: o que passa", () => {
  it("aceita o pacote longo completo (PT + EN)", () => {
    const r = validarPacote(montar());
    expect(r.erros).toEqual([]);
    expect(r.site?.hospedagem).toBe("release");
  });

  it("aceita 35 min e 250 MB exatos (bitrate dentro de 1,6 Mbps)", () => {
    const r = validarPacote(
      montar({ site: { duracao_s: TETOS_LONGO.videoSegundos }, bytesVideo: 250_000_000, arquivos: ["video-720p.mp4", "poster.webp", "legenda.pt.vtt"] }),
    );
    expect(r.erros).toEqual([]);
  });
});

describe("pacote longo: canários (cada um é recusado inteiro)", () => {
  it("36 min passa do teto de duração", () => {
    const r = validarPacote(montar({ site: { duracao_s: 36 * 60 } }));
    expect(textos(r)).toMatch(/duracao_s/);
    expect(r.arquivos).toEqual([]);
  });

  it("260 MB passa do teto de bytes", () => {
    const r = validarPacote(montar({ site: { duracao_s: 1800 }, bytesVideo: 260_000_000 }));
    expect(textos(r)).toMatch(/video-720p\.mp4: 260000000 bytes passa do teto de 250000000/);
  });

  it("sem legenda.pt.vtt", () => {
    const r = validarPacote(montar({ arquivos: ["video-720p.mp4", "poster.webp", "legenda.en.vtt"] }));
    expect(textos(r)).toMatch(/legenda\.pt\.vtt: obrigatória/);
  });

  it("bitrate médio acima de 1,6 Mbps (200 MB em 10 min = 2,67 Mbps)", () => {
    const r = validarPacote(montar({ bytesVideo: 200_000_000 }));
    expect(textos(r)).toMatch(/bitrate/);
  });

  it("sem formato", () => {
    const { formato: _f, ...semFormato } = siteBase;
    const pasta = montar();
    writeFileSync(join(pasta, "site.json"), JSON.stringify(semFormato));
    expect(textos(validarPacote(pasta))).toMatch(/formato/);
  });

  it("youtube_id junto com hospedagem release", () => {
    const r = validarPacote(montar({ site: { tipo: "entrevista", youtube_id: "abcdefghijk" } }));
    expect(r.erros.length).toBeGreaterThan(0);
  });

  it("legenda.vtt (nome do pacote curto) num pacote longo", () => {
    const r = validarPacote(montar({ arquivos: ["video-720p.mp4", "poster.webp", "legenda.pt.vtt", "legenda.vtt"] }));
    expect(textos(r)).toMatch(/legenda\.vtt/);
  });

  it("legenda.pt.vtt num pacote curto (sem hospedagem)", () => {
    const { hospedagem: _h, formato: _f, ...curto } = siteBase;
    const pasta = montar({ site: { ...curto, tipo: "teaser", duracao_s: 30 }, arquivos: ["video-720p.mp4", "poster.webp", "legenda.vtt", "legenda.pt.vtt"] });
    writeFileSync(join(pasta, "site.json"), JSON.stringify({ ...curto, tipo: "teaser", duracao_s: 30 }));
    expect(textos(validarPacote(pasta))).toMatch(/legenda\.pt\.vtt.*só em pacote longo/);
  });

  it("pacote curto continua com teto de 10 MB e 90 s (o contrato antigo não mudou)", () => {
    const { hospedagem: _h, formato: _f, ...curto } = siteBase;
    const pasta = montar({ site: { ...curto, tipo: "teaser", duracao_s: 120 }, arquivos: ["video-720p.mp4", "poster.webp", "legenda.vtt"] });
    writeFileSync(join(pasta, "site.json"), JSON.stringify({ ...curto, tipo: "teaser", duracao_s: 120 }));
    expect(textos(validarPacote(pasta))).toMatch(/duracao_s/);
  });
});

describe("importação do pacote longo", () => {
  it("copia pôster e legendas para o destino, o mp4 para a prévia e para o conjunto da release, e grava o manifesto", () => {
    const pasta = montar();
    const r = importar(pasta);
    expect(r.erros).toEqual([]);
    const d = dirs();
    for (const nome of ["poster.webp", "legenda.pt.vtt", "legenda.en.vtt", "video-720p.mp4"]) {
      expect(existsSync(join(d.destino, "peca-longa", nome)), nome).toBe(true);
    }
    expect(existsSync(join(d.releaseDir, "peca-longa.mp4"))).toBe(true);
    const manifesto = esquemaManifestoLongo.parse(JSON.parse(readFileSync(d.manifesto, "utf8")));
    const peca = manifesto.pecas[0];
    expect(peca.sha256).toBe(createHash("sha256").update(MP4).digest("hex"));
    expect(peca.bytes).toBe(MP4.length);
    expect(peca.url).toBe(urlDaRelease("peca-longa"));
    expect(peca.src).toBe("/midia-longa/peca-longa/video-720p.mp4");
    expect(peca.poster).toBe("/midia-longa/peca-longa/poster.webp");
    expect(peca.legendas).toEqual([
      { idioma: "pt", src: "/midia-longa/peca-longa/legenda.pt.vtt" },
      { idioma: "en", src: "/midia-longa/peca-longa/legenda.en.vtt" },
    ]);
    expect(peca.formato).toBe("16:9");
  });

  it("recusa slug existente sem --substituir e aceita com ele; o manifesto não duplica", () => {
    const pasta = montar();
    expect(importar(pasta).erros).toEqual([]);
    expect(textos(importar(pasta))).toMatch(/já existe/);
    expect(importar(pasta, { substituir: true }).erros).toEqual([]);
    const manifesto = JSON.parse(readFileSync(dirs().manifesto, "utf8"));
    expect(manifesto.pecas).toHaveLength(1);
  });

  it("o manifesto fica ordenado por slug", () => {
    expect(importar(montar({ site: { slug: "zzz" } })).erros).toEqual([]);
    expect(importar(montar({ site: { slug: "aaa" } })).erros).toEqual([]);
    const manifesto = JSON.parse(readFileSync(dirs().manifesto, "utf8"));
    expect(manifesto.pecas.map((p: { slug: string }) => p.slug)).toEqual(["aaa", "zzz"]);
  });

  it("pacote recusado não copia nada nem grava manifesto", () => {
    const r = importar(montar({ arquivos: ["video-720p.mp4", "poster.webp"] }));
    expect(r.erros.length).toBeGreaterThan(0);
    expect(existsSync(dirs().destino)).toBe(false);
    expect(existsSync(dirs().releaseDir)).toBe(false);
    expect(existsSync(dirs().manifesto)).toBe(false);
  });

  it("pacote longo sem as pastas de destino do longo é recusado (não cai no destino curto)", () => {
    const r = importarPacote(montar(), { destino: join(tmp, "curto") });
    expect(textos(r)).toMatch(/pacote longo/);
    expect(existsSync(join(tmp, "curto"))).toBe(false);
  });
});

describe("manifesto e URL da release", () => {
  it("a URL é a da release midia-longa-2026-12-10 do próprio repositório", () => {
    expect(urlDaRelease("a03-apresentacao")).toBe(
      "https://github.com/ailowio/ailow-index/releases/download/midia-longa-2026-12-10/a03-apresentacao.mp4",
    );
  });

  it("recusa sha256 inválido e campo desconhecido", () => {
    const peca = {
      slug: "x",
      titulo: "X",
      tipo: "apresentacao",
      formato: "16:9",
      duracao_s: 10,
      data: "2026-12-10",
      aprovado_em: "2026-12-10",
      bytes: 10,
      sha256: "abc",
      url: urlDaRelease("x"),
      src: "/midia-longa/x/video-720p.mp4",
      poster: "/midia-longa/x/poster.webp",
      legendas: [{ idioma: "pt", src: "/midia-longa/x/legenda.pt.vtt" }],
      fatos: [],
    };
    const base = { versao: 1, release: "midia-longa-2026-12-10", pecas: [peca] };
    expect(esquemaManifestoLongo.safeParse(base).success).toBe(false);
    expect(esquemaManifestoLongo.safeParse({ ...base, pecas: [{ ...peca, sha256: "a".repeat(64) }] }).success).toBe(true);
    expect(esquemaManifestoLongo.safeParse({ ...base, pecas: [{ ...peca, sha256: "a".repeat(64), extra: 1 }] }).success).toBe(false);
  });

  it("o esquema do site aceita hospedagem release e recusa valor desconhecido", () => {
    expect(esquemaSite.safeParse(siteBase).success).toBe(true);
    expect(esquemaSite.safeParse({ ...siteBase, hospedagem: "s3" }).success).toBe(false);
  });
});
