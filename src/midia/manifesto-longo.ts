import { z } from "astro/zod";
import { FORMATOS, TIPOS } from "./pacote.ts";

/**
 * Manifesto da mídia longa (ADR 011): `src-pedro/conteudo/midia-longa.json`, gravado pelo importador e lido pelas
 * páginas e pelo teste que confere o Dockerfile. Sem imports relativos além do contrato (roda no Node puro).
 */

export const RELEASE_TAG = "midia-longa-2026-12-10";
export const REPOSITORIO = "ailowio/ailow-index";

export const urlDaRelease = (slug: string) =>
  `https://github.com/${REPOSITORIO}/releases/download/${RELEASE_TAG}/${slug}.mp4`;
export const caminhoServido = (slug: string, arquivo: string) => `/midia-longa/${slug}/${arquivo}`;
/** Destino do mp4 dentro da imagem (nginx do pedro, `root /usr/share/nginx/pedro`). */
export const destinoNaImagem = (slug: string) => `/usr/share/nginx/pedro/midia-longa/${slug}/video-720p.mp4`;

const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const slug = z.string().max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const esquemaPecaLonga = z
  .object({
    slug,
    titulo: z.string().trim().min(1).max(120),
    tipo: z.enum(TIPOS),
    formato: z.enum(FORMATOS),
    duracao_s: z.number().positive(),
    data,
    aprovado_em: data,
    bytes: z.number().int().positive(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/, "sha256 em hexadecimal minúsculo (64 caracteres)"),
    url: z.url(),
    src: z.string().regex(/^\/midia-longa\/[a-z0-9-]+\/video-720p\.mp4$/),
    poster: z.string().regex(/^\/midia-longa\/[a-z0-9-]+\/poster\.webp$/),
    legendas: z
      .array(
        z
          .object({ idioma: z.enum(["pt", "en"]), src: z.string().regex(/^\/midia-longa\/[a-z0-9-]+\/legenda\.(pt|en)\.vtt$/) })
          .strict(),
      )
      .min(1),
    fatos: z.array(z.string().regex(/^#\d{1,4}$/)),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.url !== urlDaRelease(p.slug)) ctx.addIssue({ code: "custom", path: ["url"], message: "url fora da release" });
    if (p.src !== caminhoServido(p.slug, "video-720p.mp4")) ctx.addIssue({ code: "custom", path: ["src"], message: "src não bate com o slug" });
    if (p.poster !== caminhoServido(p.slug, "poster.webp")) ctx.addIssue({ code: "custom", path: ["poster"], message: "poster não bate com o slug" });
    for (const [i, l] of p.legendas.entries()) {
      if (l.src !== caminhoServido(p.slug, `legenda.${l.idioma}.vtt`)) {
        ctx.addIssue({ code: "custom", path: ["legendas", i, "src"], message: "legenda não bate com slug e idioma" });
      }
    }
  });

export const esquemaManifestoLongo = z
  .object({
    versao: z.literal(1),
    release: z.literal(RELEASE_TAG),
    pecas: z.array(esquemaPecaLonga),
  })
  .strict()
  .superRefine((m, ctx) => {
    const vistos = new Set<string>();
    for (const [i, p] of m.pecas.entries()) {
      if (vistos.has(p.slug)) ctx.addIssue({ code: "custom", path: ["pecas", i, "slug"], message: "slug repetido" });
      vistos.add(p.slug);
    }
  });

export type PecaLonga = z.infer<typeof esquemaPecaLonga>;
export type ManifestoLongo = z.infer<typeof esquemaManifestoLongo>;

export const manifestoVazio = (): ManifestoLongo => ({ versao: 1, release: RELEASE_TAG, pecas: [] });

/** Insere ou troca a peça e devolve o manifesto ordenado por slug (saída estável no diff). */
export function comPeca(m: ManifestoLongo, peca: PecaLonga): ManifestoLongo {
  const pecas = [...m.pecas.filter((p) => p.slug !== peca.slug), peca].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  return esquemaManifestoLongo.parse({ ...m, pecas });
}
