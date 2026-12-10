import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "astro/zod";
import { esquemaSite, type SitePacote } from "../../src/midia/pacote";
import type { Idioma } from "../config/site";
import { CATEGORIAS_MIDIA, type esquemaMidia } from "../conteudo/esquemas";
import type { PecaLonga } from "../conteudo/midia-longa";

/**
 * Rodada 3, S7 (Q30/Q31/Q33/Q38/C02): o modelo da /midia. Junta o conteúdo (`content/pedro/midia.<idioma>.md`), o
 * manifesto da mídia longa (ADR 011) e os pacotes curtos da bancada (`public/midia/<slug>/site.json`, ADR 008).
 * Função pura sobre os 3, sem Astro: o build e o Vitest usam a mesma. Regra dura: TODA peça pronta aparece uma vez,
 * e só uma; peça a mais ou a menos derruba o build com a lista do que falta.
 */

export type DadosMidia = z.infer<typeof esquemaMidia>;
export type CategoriaMidia = (typeof CATEGORIAS_MIDIA)[number];

export interface LegendaPagina {
  idioma: "pt" | "en";
  src: string;
  srclang: string;
  rotulo: string;
  /** `captions` = a transcrição no idioma da fala (português); `subtitles` = a tradução. */
  kind: "captions" | "subtitles";
  padrao: boolean;
}

export interface VideoPagina {
  slug: string;
  hospedagem: "longa" | "curta";
  titulo: string;
  formato: "16:9" | "9:16";
  largura: number;
  altura: number;
  duracao_s: number;
  data: string;
  selo_ia: boolean;
  poster: string;
  src: string;
  legendas: LegendaPagina[];
}

export interface CategoriaPagina {
  id: CategoriaMidia;
  nome: string;
  /** Nome curto do sumário (opcional). */
  curto?: string | undefined;
  resumo: string;
  videos: VideoPagina[];
  fotos: number;
  duracao_s: number;
}

export type RegistroPagina = DadosMidia["registros"][number] & { completaVideo?: VideoPagina };

export interface ModeloMidia {
  categorias: CategoriaPagina[];
  registros: RegistroPagina[];
}

/** Pacotes curtos importados (`public/midia/<slug>/site.json`), validados pelo mesmo esquema do importador. */
export function lerPacotesCurtos(raiz = process.cwd()): Map<string, SitePacote> {
  const pasta = join(raiz, "public", "midia");
  const mapa = new Map<string, SitePacote>();
  for (const d of readdirSync(pasta, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const site = esquemaSite.parse(JSON.parse(readFileSync(join(pasta, d.name, "site.json"), "utf8")));
    if (site.slug !== d.name) throw new Error(`midia: site.json de ${d.name} declara slug ${site.slug}`);
    mapa.set(site.slug, site);
  }
  return mapa;
}

const PT = { idioma: "pt" as const, srclang: "pt-BR", rotulo: "Português", kind: "captions" as const };
const EN = { idioma: "en" as const, srclang: "en", rotulo: "English", kind: "subtitles" as const };

/** Legendas na ordem PT, EN; a padrão é a do idioma da página quando existe, senão a em português. */
function legendasDe(lista: Array<{ idioma: "pt" | "en"; src: string }>, idioma: Idioma): LegendaPagina[] {
  const temDaPagina = lista.some((l) => l.idioma === idioma);
  return [...lista]
    .sort((a, b) => (a.idioma === b.idioma ? 0 : a.idioma === "pt" ? -1 : 1))
    .map((l) => ({ ...(l.idioma === "pt" ? PT : EN), src: l.src, padrao: temDaPagina ? l.idioma === idioma : l.idioma === "pt" }));
}

function videoLongo(p: PecaLonga, titulo: string, selo_ia: boolean, idioma: Idioma): VideoPagina {
  const largo = p.formato === "16:9";
  return {
    slug: p.slug,
    hospedagem: "longa",
    titulo,
    formato: p.formato,
    largura: largo ? 1280 : 720,
    altura: largo ? 720 : 1280,
    duracao_s: p.duracao_s,
    data: p.data,
    selo_ia,
    poster: p.poster,
    src: p.src,
    legendas: legendasDe(p.legendas, idioma),
  };
}

/** Curto da bancada: 9:16, 720x1280 (contrato do ADR 008), legenda única em português. */
function videoCurto(s: SitePacote, titulo: string, idioma: Idioma): VideoPagina {
  const base = `/midia/${s.slug}`;
  return {
    slug: s.slug,
    hospedagem: "curta",
    titulo,
    formato: "9:16",
    largura: 720,
    altura: 1280,
    duracao_s: s.duracao_s,
    data: s.data,
    selo_ia: s.selo_ia,
    poster: `${base}/poster.webp`,
    src: `${base}/video-720p.mp4`,
    legendas: legendasDe([{ idioma: "pt", src: `${base}/legenda.vtt` }], idioma),
  };
}

function repetidos(lista: string[]): string[] {
  return [...new Set(lista.filter((x, i) => lista.indexOf(x) !== i))];
}

export function montarMidia(
  dados: DadosMidia,
  idioma: Idioma,
  longas: readonly PecaLonga[],
  curtas: ReadonlyMap<string, SitePacote>,
): ModeloMidia {
  const erros: string[] = [];

  // Categorias: as 7, na ordem do sumário.
  const ids = dados.categorias.map((c) => c.id);
  if (ids.join() !== CATEGORIAS_MIDIA.join()) erros.push(`categorias fora da ordem: ${ids.join(", ")}`);

  // Peças longas: o conjunto do conteúdo é o do manifesto, sem repetição.
  const porSlugLonga = new Map(longas.map((p) => [p.slug, p]));
  const citadasLongas = dados.longas.map((l) => l.peca);
  const faltamLongas = [...porSlugLonga.keys()].filter((s) => !citadasLongas.includes(s));
  const sobramLongas = citadasLongas.filter((s) => !porSlugLonga.has(s));
  if (faltamLongas.length) erros.push(`peça longa do manifesto fora da página: ${faltamLongas.join(", ")}`);
  if (sobramLongas.length) erros.push(`peça longa citada e ausente do manifesto: ${sobramLongas.join(", ")}`);
  if (repetidos(citadasLongas).length) erros.push(`peça longa repetida: ${repetidos(citadasLongas).join(", ")}`);

  // Curtos: cada pasta de public/midia aparece uma vez (registros + videos_bancada).
  const citadasCurtas = [...dados.registros.flatMap((r) => r.videos.map((v) => v.slug)), ...dados.videos_bancada.map((v) => v.slug)];
  const faltamCurtas = [...curtas.keys()].filter((s) => !citadasCurtas.includes(s));
  const sobramCurtas = citadasCurtas.filter((s) => !curtas.has(s));
  if (faltamCurtas.length) erros.push(`vídeo curto de public/midia fora da página: ${faltamCurtas.join(", ")}`);
  if (sobramCurtas.length) erros.push(`vídeo curto citado e ausente de public/midia: ${sobramCurtas.join(", ")}`);
  if (repetidos(citadasCurtas).length) erros.push(`vídeo curto repetido: ${repetidos(citadasCurtas).join(", ")}`);

  // Registros: os de TV trazem a entrevista completa (categoria na-tv); a palestra traz as fotos.
  const completas = dados.registros.flatMap((r) => (r.completa ? [r.completa] : []));
  const naTv = dados.longas.filter((l) => l.categoria === "na-tv").map((l) => l.peca);
  if ([...completas].sort().join() !== [...naTv].sort().join()) {
    erros.push(`as entrevistas completas dos registros (${completas.join(", ")}) não batem com as longas de na-tv (${naTv.join(", ")})`);
  }
  for (const r of dados.registros) {
    if (!r.completa && !r.fotos) erros.push(`registro ${r.evidencia} sem entrevista completa nem fotos`);
    if (r.videos.length) erros.push(`registro ${r.evidencia}: trechos ficam na categoria da série, não no registro`);
  }
  if (dados.videos_bancada.some((v) => v.categoria === "na-tv" || v.categoria === "palestra")) {
    erros.push("vídeo curto não entra em na-tv nem em palestra (essas vêm dos registros)");
  }
  if (erros.length) throw new Error(`midia: ${erros.join("; ")}`);

  const longaDe = (slug: string) => {
    const l = dados.longas.find((x) => x.peca === slug);
    const p = porSlugLonga.get(slug);
    if (!l || !p) throw new Error(`midia: peça longa ${slug}`);
    return videoLongo(p, l.titulo, l.selo_ia, idioma);
  };

  const registros: RegistroPagina[] = dados.registros.map((r) => (r.completa ? { ...r, completaVideo: longaDe(r.completa) } : { ...r }));

  const categorias: CategoriaPagina[] = dados.categorias.map((c) => {
    let videos: VideoPagina[] = [];
    let fotos = 0;
    if (c.id === "na-tv") videos = registros.flatMap((r) => (r.completaVideo ? [r.completaVideo] : []));
    else if (c.id === "palestra") fotos = registros.reduce((n, r) => n + (r.fotos?.length ?? 0), 0);
    else {
      videos = [
        ...dados.longas.filter((l) => l.categoria === c.id).map((l) => longaDe(l.peca)),
        ...dados.videos_bancada
          .filter((v) => v.categoria === c.id)
          .map((v) => videoCurto(curtas.get(v.slug) as SitePacote, v.titulo, idioma)),
      ];
    }
    return { ...c, videos, fotos, duracao_s: videos.reduce((s, v) => s + v.duracao_s, 0) };
  });
  return { categorias, registros };
}

/** "58 s", "1 min 21 s", "32 min 9 s" (o mesmo nos 2 idiomas). */
export function rotuloDuracao(segundos: number): string {
  const t = Math.round(segundos);
  const m = Math.floor(t / 60);
  const s = t % 60;
  if (m === 0) return `${s} s`;
  return s === 0 ? `${m} min` : `${m} min ${s} s`;
}

/** ISO 8601 para `<time datetime>`: "PT8M27S". */
export function duracaoIso(segundos: number): string {
  const t = Math.round(segundos);
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `PT${m ? `${m}M` : ""}${s || !m ? `${s}S` : ""}`;
}

/** Total de uma categoria no sumário, em minutos inteiros ("38 min"); abaixo de 1 min, em segundos. */
export function rotuloTotal(segundos: number): string {
  return segundos < 60 ? `${Math.round(segundos)} s` : `${Math.round(segundos / 60)} min`;
}
