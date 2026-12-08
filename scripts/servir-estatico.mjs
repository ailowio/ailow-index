// Servidor estático mínimo, sem dependência (W1-e): serve o dist-pedro para o E2E do subdomínio na porta 4330,
// sem disputar o `astro preview` do site (porta 4329, L-0012). Só para teste local/CI; produção usa o nginx.
// Uso: node scripts/servir-estatico.mjs <pasta> <porta> [host]
// Cada rota é um diretório com index.html (como o nginx faz); `/rota` redireciona para `/rota/`.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

function arquivoDe(raiz, caminhoUrl) {
  let relativo;
  try {
    relativo = decodeURIComponent(caminhoUrl);
  } catch {
    return { status: 400 };
  }
  if (relativo.includes("\0")) return { status: 400 };
  const alvo = resolve(raiz, `.${normalize(`/${relativo}`)}`);
  if (alvo !== raiz && !alvo.startsWith(raiz + sep)) return { status: 403 };
  let info;
  try {
    info = statSync(alvo);
  } catch {
    return { status: 404 };
  }
  if (info.isDirectory()) {
    if (!relativo.endsWith("/")) return { status: 301, location: `${relativo}/` };
    const indice = join(alvo, "index.html");
    try {
      if (statSync(indice).isFile()) return { status: 200, arquivo: indice };
    } catch {
      /* sem index.html: cai no 404 */
    }
    return { status: 404 };
  }
  return info.isFile() ? { status: 200, arquivo: alvo } : { status: 404 };
}

/** Cria o servidor (sem escutar), para o teste unitário e para a linha de comando. */
export function criarServidor(pasta) {
  const raiz = resolve(pasta);
  return createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const { pathname } = new URL(req.url ?? "/", "http://localhost");
    const r = arquivoDe(raiz, pathname);
    if (r.status === 301) {
      res.writeHead(301, { Location: r.location }).end();
      return;
    }
    if (r.status !== 200) {
      res.writeHead(r.status, { "Content-Type": "text/plain; charset=utf-8" }).end(`${r.status}\n`);
      return;
    }
    res.writeHead(200, { "Content-Type": TIPOS[extname(r.arquivo).toLowerCase()] ?? "application/octet-stream", "Cache-Control": "no-cache" });
    if (req.method === "HEAD") res.end();
    else createReadStream(r.arquivo).pipe(res);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [pasta, porta, host = "127.0.0.1"] = process.argv.slice(2);
  if (!pasta || !/^\d+$/.test(porta ?? "")) {
    console.error("uso: node scripts/servir-estatico.mjs <pasta> <porta> [host]");
    process.exit(2);
  }
  try {
    if (!statSync(pasta).isDirectory()) throw new Error("não é pasta");
  } catch {
    console.error(`servir-estatico: pasta inexistente: ${pasta} (rode \`npm run build:pedro\` antes)`);
    process.exit(1);
  }
  criarServidor(pasta).listen(Number(porta), host, () => console.log(`servir-estatico: ${pasta} em http://${host}:${porta}`));
}
