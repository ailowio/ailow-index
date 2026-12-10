// Integração Astro do build do pedro (D-R05): a mídia (vídeos, legendas, pôsteres) já está no git em `public/midia/`
// e `public/entrevistas/` (pacote da bancada, ADR 008), usada pelo ailow.com.br. O subdomínio a leva para o dist-pedro
// no build, SEM duplicar no git, e SÓ o que o conteúdo (`content/pedro/midia.*.md`) cita. No `astro dev`, um
// middleware serve os mesmos arquivos (com Range, que o <video> pede).
import { cpSync, createReadStream, existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ARQUIVOS_DO_PACOTE = ["video-720p.mp4", "poster.webp", "legenda.vtt"];
const TIPOS = { ".mp4": "video/mp4", ".webp": "image/webp", ".vtt": "text/vtt; charset=utf-8" };

/**
 * Lê os slugs de vídeo e os pôsteres citados pelo conteúdo (todas as línguas). Regex simples de propósito: os
 * esquemas (`esquemaMidia`) já travam o formato desses dois campos, e o teste confere contra o conteúdo.
 */
export function usadosPeloConteudo(raiz) {
  const pasta = join(raiz, "content", "pedro");
  const slugs = new Set();
  const posters = new Set();
  for (const nome of readdirSync(pasta)) {
    if (!/^midia\.[a-z]{2}\.md$/.test(nome)) continue;
    const texto = readFileSync(join(pasta, nome), "utf8");
    for (const m of texto.matchAll(/^\s*-?\s*slug:\s*"([a-z0-9-]+)"/gm)) slugs.add(m[1]);
    for (const m of texto.matchAll(/^\s*poster:\s*"(\/entrevistas\/[a-z0-9-]+\.webp)"/gm)) posters.add(m[1]);
  }
  return { slugs: [...slugs].sort(), posters: [...posters].sort() };
}

/** Caminhos (relativos à raiz do site) que o pedro serve, cada um com o arquivo de origem em `public/`. */
export function arquivosDeMidia(raiz) {
  const { slugs, posters } = usadosPeloConteudo(raiz);
  const publico = join(raiz, "public");
  const lista = [];
  for (const slug of slugs) {
    for (const arq of ARQUIVOS_DO_PACOTE) lista.push({ url: `/midia/${slug}/${arq}`, origem: join(publico, "midia", slug, arq) });
  }
  for (const p of posters) lista.push({ url: p, origem: join(publico, p) });
  const ausentes = lista.filter((a) => !existsSync(a.origem)).map((a) => a.url);
  if (ausentes.length) throw new Error(`midia-pedro: arquivo citado pelo conteúdo e ausente em public/: ${ausentes.join(", ")}`);
  return lista;
}

/** Copia a mídia citada para a pasta de saída (hook `astro:build:done`). Devolve as URLs copiadas. */
export function copiarMidia(raiz, destino) {
  const lista = arquivosDeMidia(raiz);
  for (const a of lista) cpSync(a.origem, join(destino, a.url), { recursive: true });
  return lista.map((a) => a.url);
}

/**
 * Mídia longa (ADR 011): `public-pedro/midia-longa/<slug>/video-720p.mp4` é só a prévia local (fora do git e da
 * imagem). Em produção o mp4 vem do `ADD --checksum` do Dockerfile; o build não pode levá-lo ao dist-pedro (o
 * `COPY --from=build` do dist por cima dobraria o peso da imagem). Pôster e legendas ficam. Devolve o que removeu.
 */
export function removerPreviasLongas(destino) {
  const pasta = join(destino, "midia-longa");
  if (!existsSync(pasta)) return [];
  const removidos = [];
  for (const slug of readdirSync(pasta)) {
    const mp4 = join(pasta, slug, "video-720p.mp4");
    if (existsSync(mp4)) {
      rmSync(mp4);
      removidos.push(`/midia-longa/${slug}/video-720p.mp4`);
    }
  }
  return removidos;
}

/** Middleware do dev: serve só as URLs da lista, com suporte a Range. */
export function servirMidia(raiz) {
  const porUrl = new Map(arquivosDeMidia(raiz).map((a) => [a.url, a.origem]));
  return (req, res, proximo) => {
    const url = (req.url ?? "").split("?")[0];
    const origem = porUrl.get(url);
    if (!origem || (req.method !== "GET" && req.method !== "HEAD")) return proximo();
    const tamanho = statSync(origem).size;
    const tipo = TIPOS[extname(origem)] ?? "application/octet-stream";
    const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    if (faixa) {
      const ini = faixa[1] === "" ? Math.max(tamanho - Number(faixa[2]), 0) : Number(faixa[1]);
      const fim = faixa[1] === "" || faixa[2] === "" ? tamanho - 1 : Math.min(Number(faixa[2]), tamanho - 1);
      if (ini > fim || ini >= tamanho) {
        res.writeHead(416, { "Content-Range": `bytes */${tamanho}` }).end();
        return;
      }
      res.writeHead(206, { "Content-Type": tipo, "Accept-Ranges": "bytes", "Content-Range": `bytes ${ini}-${fim}/${tamanho}`, "Content-Length": fim - ini + 1 });
      if (req.method === "HEAD") res.end();
      else createReadStream(origem, { start: ini, end: fim }).pipe(res);
      return;
    }
    res.writeHead(200, { "Content-Type": tipo, "Accept-Ranges": "bytes", "Content-Length": tamanho });
    if (req.method === "HEAD") res.end();
    else createReadStream(origem).pipe(res);
  };
}

export function midiaPedro() {
  let raiz = process.cwd();
  return {
    name: "midia-pedro",
    hooks: {
      "astro:config:done": ({ config }) => {
        raiz = resolve(fileURLToPath(config.root));
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use(servirMidia(raiz));
      },
      "astro:build:done": ({ dir, logger }) => {
        const copiados = copiarMidia(raiz, resolve(fileURLToPath(dir)));
        logger.info(`mídia do pacote da bancada copiada para o dist: ${copiados.length} arquivos`);
        const previas = removerPreviasLongas(resolve(fileURLToPath(dir)));
        if (previas.length) logger.info(`prévias locais da mídia longa fora do dist: ${previas.length} mp4`);
      },
    },
  };
}
