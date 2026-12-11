import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dimensoesWebp } from "../../src/fotos/webp";
import { TETOS } from "../../src/midia/pacote";
import { CATEGORIAS_MIDIA, esquemaMidia } from "../../src-pedro/conteudo/esquemas";
import { pecasLongas } from "../../src-pedro/conteudo/midia-longa";
import {
  type DadosMidia,
  duracaoIso,
  lerPacotesCurtos,
  montarMidia,
  rotuloDuracao,
  rotuloTotal,
} from "../../src-pedro/lib/midia-pagina";
import { lerArquivo, RAIZ } from "./conteudo-fs";

/**
 * Rodada 3, S7 (Q30/Q31/Q32/Q33/Q38/C02): a /midia mostra TODAS as peças prontas, cada uma uma vez: as longas do
 * manifesto (ADR 011) e os curtos de public/midia (ADR 008); sumário por categoria com contagem e duração; a palestra
 * com 3 a 6 fotos WebP ≤ 80 KB com alt. O conjunto renderizado de verdade (HTML) é conferido no E2E
 * (`e2e/pedro/r3-midia.e2e.ts`); aqui, o modelo que a página usa e os canários.
 */

const IDIOMAS = ["pt", "en"] as const;
const dadosDe = (idioma: (typeof IDIOMAS)[number]): DadosMidia => esquemaMidia.parse(lerArquivo(`midia.${idioma}.md`).dados);
const curtas = lerPacotesCurtos(RAIZ);
const pastasCurtas = readdirSync(join(RAIZ, "public", "midia"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const slugsLongos = pecasLongas.map((p) => p.slug).sort();
const todos = (idioma: (typeof IDIOMAS)[number]) =>
  montarMidia(dadosDe(idioma), idioma, pecasLongas, curtas).categorias.flatMap((c) => c.videos);

describe("/midia: todas as peças prontas, cada uma uma vez (Q30/Q38/C02)", () => {
  // 2026-12-11 (colheita, autorizado pelo Pedro): +1 longa (sebrae-comunica-2026): 9 longas, 21 vídeos.
  it("o manifesto tem as 9 longas e public/midia os 12 curtos (o universo do teste)", () => {
    expect(slugsLongos).toHaveLength(9);
    expect(pastasCurtas).toHaveLength(12);
    expect([...curtas.keys()].sort()).toEqual(pastasCurtas);
  });

  for (const idioma of IDIOMAS) {
    it(`${idioma}: conjunto da página = manifesto + pastas (21 vídeos), sem repetição`, () => {
      const slugs = todos(idioma).map((v) => v.slug);
      expect(slugs).toHaveLength(21);
      expect(new Set(slugs).size).toBe(21);
      expect([...slugs].sort()).toEqual([...slugsLongos, ...pastasCurtas].sort());
    });

    it(`${idioma}: FDS Ubajara e Tiozão do Thai ficam fora`, () => {
      expect(todos(idioma).filter((v) => /ubajara|tiozao|thai/.test(v.slug))).toEqual([]);
    });
  }

  describe("canários: peça a mais ou a menos derruba o build", () => {
    const dados = dadosDe("pt");

    it("pasta nova em public/midia sem lugar na página reprova", () => {
      const comExtra = new Map(curtas);
      const base = curtas.get("pitch-ailow-cloud");
      if (!base) throw new Error("pitch ausente");
      comExtra.set("peca-nova", { ...base, slug: "peca-nova" });
      expect(() => montarMidia(dados, "pt", pecasLongas, comExtra)).toThrow(/fora da página: peca-nova/);
    });

    it("peça nova no manifesto sem lugar na página reprova", () => {
      const extra = { ...(pecasLongas[0] as (typeof pecasLongas)[number]), slug: "longa-nova" };
      expect(() => montarMidia(dados, "pt", [...pecasLongas, extra], curtas)).toThrow(/longa do manifesto fora da página: longa-nova/);
    });

    it("peça tirada do conteúdo reprova (longa e curta)", () => {
      const semLonga = { ...dados, longas: dados.longas.filter((l) => l.peca !== "entrevista-p3-da-dor-ao-sistema") };
      expect(() => montarMidia(semLonga, "pt", pecasLongas, curtas)).toThrow(/entrevista-p3-da-dor-ao-sistema/);
      const semCurta = { ...dados, videos_bancada: dados.videos_bancada.filter((v) => v.slug !== "teaser-p3-da-dor-ao-sistema") };
      expect(() => montarMidia(semCurta, "pt", pecasLongas, curtas)).toThrow(/teaser-p3-da-dor-ao-sistema/);
    });

    it("peça repetida reprova", () => {
      const dup = { ...dados, videos_bancada: [...dados.videos_bancada, dados.videos_bancada[0] as DadosMidia["videos_bancada"][number]] };
      expect(() => montarMidia(dup, "pt", pecasLongas, curtas)).toThrow(/repetid/);
    });

    it("entrevista completa de TV fora dos registros reprova", () => {
      const semCompleta = { ...dados, registros: dados.registros.map((r) => ({ ...r, completa: undefined })) };
      expect(() => montarMidia(semCompleta, "pt", pecasLongas, curtas)).toThrow(/entrevistas completas/);
    });
  });
});

describe("/midia: sumário por categoria (Q33)", () => {
  for (const idioma of IDIOMAS) {
    const modelo = montarMidia(dadosDe(idioma), idioma, pecasLongas, curtas);

    // 2026-12-11 (colheita, autorizado pelo Pedro): 8ª categoria, "reconhecimentos", logo depois de "na-tv", com o
    // vídeo do Sebrae Comunica 2026 (não é entrevista de TV nem palestra: não cabe nos registros).
    it(`${idioma}: as 8 categorias na ordem, com a contagem de cada uma`, () => {
      expect(modelo.categorias.map((c) => c.id)).toEqual([...CATEGORIAS_MIDIA]);
      expect(CATEGORIAS_MIDIA.slice(0, 3)).toEqual(["apresentacao", "na-tv", "reconhecimentos"]);
      expect(Object.fromEntries(modelo.categorias.map((c) => [c.id, c.videos.length || c.fotos]))).toEqual({
        apresentacao: 1,
        "na-tv": 3,
        reconhecimentos: 1,
        "serie-entrevistas": 6,
        "ailow-cloud": 6,
        "o-que-eu-faco": 2,
        "chao-de-fabrica": 2,
        palestra: 4,
      });
      expect(modelo.categorias.find((c) => c.id === "palestra")?.videos).toEqual([]);
    });

    it(`${idioma}: duração total por categoria é a soma das peças (UFC 32:09 + Record 2:45 + Globo 3:19 = 38 min)`, () => {
      const naTv = modelo.categorias.find((c) => c.id === "na-tv");
      expect(naTv?.videos.map((v) => v.slug)).toEqual(["tv-ufc-experiencias-inspiradoras", "tv-cidade-record", "tv-verdes-mares-globo"]);
      expect(rotuloTotal(naTv?.duracao_s ?? 0)).toBe("38 min");
      expect(rotuloTotal(modelo.categorias[0]?.duracao_s ?? 0)).toBe("8 min");
    });

    it(`${idioma}: cada categoria tem nome e uma linha de resumo`, () => {
      for (const c of modelo.categorias) {
        expect(c.nome.length, c.id).toBeGreaterThan(0);
        expect(c.resumo.length, c.id).toBeGreaterThan(40);
      }
    });
  }
});

describe("/midia: cada peça com formato, legenda, selo e arquivos certos", () => {
  for (const idioma of IDIOMAS) {
    const videos = todos(idioma);

    it(`${idioma}: formato e dimensões do manifesto (longas) e 9:16 720x1280 (curtos)`, () => {
      for (const v of videos) {
        const longa = pecasLongas.find((p) => p.slug === v.slug);
        expect(v.formato, v.slug).toBe(longa ? longa.formato : "9:16");
        expect([v.largura, v.altura], v.slug).toEqual(v.formato === "16:9" ? [1280, 720] : [720, 1280]);
      }
    });

    it(`${idioma}: exatamente 1 legenda PT (captions) por vídeo; a padrão é a do idioma da página quando existe`, () => {
      for (const v of videos) {
        expect(v.legendas.filter((l) => l.kind === "captions" && l.idioma === "pt"), v.slug).toHaveLength(1);
        const padrao = v.legendas.filter((l) => l.padrao);
        expect(padrao, v.slug).toHaveLength(1);
        const temDaPagina = v.legendas.some((l) => l.idioma === idioma);
        expect(padrao[0]?.idioma, v.slug).toBe(temDaPagina ? idioma : "pt");
      }
      const a03 = videos.find((v) => v.slug === "a03-apresentacao");
      expect(a03?.legendas.map((l) => [l.idioma, l.kind, l.padrao])).toEqual([
        ["pt", "captions", idioma === "pt"],
        ["en", "subtitles", idioma === "en"],
      ]);
    });

    it(`${idioma}: pôster, legenda e (curto) vídeo existem no disco; o mp4 longo vem da release, não do git`, () => {
      for (const v of videos) {
        const pasta = v.hospedagem === "longa" ? "public-pedro" : "public";
        expect(statSync(join(RAIZ, pasta, v.poster)).isFile(), v.poster).toBe(true);
        for (const l of v.legendas) expect(statSync(join(RAIZ, pasta, l.src)).isFile(), l.src).toBe(true);
        if (v.hospedagem === "curta") expect(statSync(join(RAIZ, "public", v.src)).isFile(), v.src).toBe(true);
        else expect(v.src).toBe(`/midia-longa/${v.slug}/video-720p.mp4`);
      }
    });

    it(`${idioma}: selo de IA igual ao do pacote (curtos: site.json; longas: o filme do Projeto Final e os episódios P1 a P3)`, () => {
      for (const v of videos) {
        if (v.hospedagem === "curta") expect(v.selo_ia, v.slug).toBe(curtas.get(v.slug)?.selo_ia);
      }
      // S9 (D-R3-S9-04): o `site.json` dos episódios diz false, mas o pacote de publicação da própria série
      // (PUBLICAR.md: "VO ElevenLabs em todos; clone HeyGen no P1 e P3") confirma voz gerada nos 3. A03, TVs e
      // teasers (só fala real, conferido na transcrição de cada teaser) continuam sem selo.
      expect(
        videos
          .filter((v) => v.hospedagem === "longa" && v.selo_ia)
          .map((v) => v.slug)
          .sort(),
      ).toEqual([
        "ailow-projeto-final-master",
        "entrevista-p1-improvisar-sob-pressao",
        "entrevista-p2-teoria-na-pratica",
        "entrevista-p3-da-dor-ao-sistema",
      ]);
    });
  }
});

type FotoPalestra = NonNullable<DadosMidia["registros"][number]["fotos"]>[number];

/** Problemas de uma foto da palestra (lista vazia = ok): WebP real, ≤ 80 KB, dimensões declaradas, alt descritivo. */
function problemasFoto(buf: Buffer, f: FotoPalestra): string[] {
  const p: string[] = [];
  if (buf.length > TETOS.posterBytes) p.push(`${f.arquivo}: ${buf.length} bytes > ${TETOS.posterBytes}`);
  try {
    const d = dimensoesWebp(buf);
    if (d.largura !== f.largura || d.altura !== f.altura) p.push(`${f.arquivo}: ${d.largura}x${d.altura} ≠ declarado`);
  } catch (e) {
    p.push(`${f.arquivo}: ${(e as Error).message}`);
  }
  if (f.alt.trim().length < 30) p.push(`${f.arquivo}: alt curto`);
  return p;
}

describe("/midia: fotos da palestra (Q32, procedimento V13 do ADR 008)", () => {
  const pasta = join(RAIZ, "public-pedro", "fotos", "sindigrafica");
  for (const idioma of IDIOMAS) {
    const fotos = dadosDe(idioma).registros.flatMap((r) => r.fotos ?? []);

    it(`${idioma}: 3 a 6 fotos, WebP real ≤ 80 KB, dimensões declaradas iguais às do arquivo, alt descritivo`, () => {
      expect(fotos.length).toBeGreaterThanOrEqual(3);
      expect(fotos.length).toBeLessThanOrEqual(6);
      expect(fotos.flatMap((f) => problemasFoto(readFileSync(join(RAIZ, "public-pedro", f.arquivo)), f))).toEqual([]);
    });
  }

  it("PT e EN citam os mesmos arquivos, e nenhum arquivo da pasta fica órfão", () => {
    const de = (i: "pt" | "en") => dadosDe(i).registros.flatMap((r) => (r.fotos ?? []).map((f) => f.arquivo));
    expect(de("en")).toEqual(de("pt"));
    expect(readdirSync(pasta).map((n) => `/fotos/sindigrafica/${n}`).sort()).toEqual([...de("pt")].sort());
  });

  it("canário: arquivo que não é WebP, foto acima de 80 KB, dimensão trocada, alt vazio e 2 ou 7 fotos reprovam", () => {
    const foto = dadosDe("pt").registros[3]?.fotos?.[0] as FotoPalestra;
    const real = readFileSync(join(RAIZ, "public-pedro", foto.arquivo));
    expect(problemasFoto(real, foto)).toEqual([]);
    expect(problemasFoto(Buffer.from("isto nao e um webp, so texto"), foto).join()).toMatch(/WebP/);
    expect(problemasFoto(Buffer.concat([real, Buffer.alloc(TETOS.posterBytes)]), foto).join()).toMatch(/bytes >/);
    expect(problemasFoto(real, { ...foto, largura: foto.largura + 1 }).join()).toMatch(/≠ declarado/);
    expect(problemasFoto(real, { ...foto, alt: "foto" }).join()).toMatch(/alt curto/);
    const esquema = esquemaMidia.shape.registros.element.shape.fotos;
    expect(esquema.safeParse([foto, foto]).success).toBe(false);
    expect(esquema.safeParse(Array(7).fill(foto)).success).toBe(false);
    expect(esquema.safeParse([{ ...foto, alt: "" }, foto, foto]).success).toBe(false);
  });
});

describe("/midia: rótulos de duração", () => {
  it("segundos, minutos e o ISO do <time>", () => {
    expect(rotuloDuracao(58)).toBe("58 s");
    expect(rotuloDuracao(80.77)).toBe("1 min 21 s");
    expect(rotuloDuracao(507.43)).toBe("8 min 27 s");
    expect(rotuloDuracao(1929.49)).toBe("32 min 9 s");
    expect(rotuloDuracao(120)).toBe("2 min");
    expect(duracaoIso(507.43)).toBe("PT8M27S");
    expect(duracaoIso(58)).toBe("PT58S");
    expect(duracaoIso(120)).toBe("PT2M");
    expect(rotuloTotal(45)).toBe("45 s");
  });
});
