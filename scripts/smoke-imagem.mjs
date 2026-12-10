// Smoke da imagem em execução (S11, job `imagem` do CI). Uso: node scripts/smoke-imagem.mjs http://127.0.0.1:8080
// Confere rotas, cabeçalhos de segurança, content-type do manifest, cache do sw.js, 404 e
// que TODO script inline servido tem o hash na CSP da própria resposta.
import { request } from "node:http";
import { scriptsSemHash } from "./csp.mjs";

const base = (process.argv[2] ?? "").replace(/\/$/, "");
if (!base) {
  console.error("uso: node scripts/smoke-imagem.mjs <url-base>");
  process.exit(2);
}

const falhas = [];
const conferir = (ok, msg) => {
  console.log(`${ok ? "ok   " : "FALHA"} ${msg}`);
  if (!ok) falhas.push(msg);
};

async function pegar(caminho) {
  return fetch(`${base}${caminho}`, { redirect: "manual" });
}

const HOST_PEDRO = "pedro.ailow.com.br";

/** Requisição com `Host` escolhido (o fetch do Node não é garantido para isso; node:http é). */
function pegarComHost(caminho, host, metodo = "GET", extras = {}) {
  const url = new URL(`${base}${caminho}`);
  return new Promise((resolver, rejeitar) => {
    const req = request(
      { hostname: url.hostname, port: url.port, path: `${url.pathname}${url.search}`, method: metodo, headers: { Host: host, ...extras } },
      (res) => {
        const pedacos = [];
        res.on("data", (c) => pedacos.push(c));
        res.on("end", () =>
          resolver({ status: res.statusCode ?? 0, cabecalhos: res.headers, corpo: Buffer.concat(pedacos).toString("utf8") }),
        );
      },
    );
    req.on("error", rejeitar);
    req.end();
  });
}

// V07 · 2026-11-20 · ADR 007 item 5: /pedro/entrevistas/ virou 301 (conferido abaixo); /na-tv/ entra no lugar.
for (const rota of ["/", "/pedro/", "/cartao/", "/apresentacao/", "/pulse/", "/cloud/", "/na-tv/"]) {
  const r = await pegar(rota);
  conferir(r.status === 200, `${rota} -> ${r.status}`);
  const csp = r.headers.get("content-security-policy") ?? "";
  conferir(csp.includes("default-src 'self'") && csp.includes("frame-ancestors 'none'"), `${rota} tem CSP estrita`);
  conferir(r.headers.get("x-content-type-options") === "nosniff", `${rota} tem nosniff`);
  conferir(r.headers.get("x-frame-options") === "DENY", `${rota} tem X-Frame-Options DENY`);
  conferir(/no-cache/.test(r.headers.get("cache-control") ?? ""), `${rota} revalida (no-cache)`);
  conferir(!r.headers.has("server") || !/\d/.test(r.headers.get("server")), `${rota} não expõe a versão do nginx`);
  const html = await r.text();
  const sem = scriptsSemHash(html, csp);
  conferir(sem.length === 0, `${rota}: todo script inline tem hash na CSP (${sem.length} sem)`);
}

const redirecionamento = await pegar("/pedro");
conferir(
  redirecionamento.status === 301 && redirecionamento.headers.get("location") === "/pedro/",
  `/pedro -> ${redirecionamento.status} ${redirecionamento.headers.get("location")}`,
);

for (const antiga of ["/pedro/entrevistas", "/pedro/entrevistas/"]) {
  const r = await pegar(antiga);
  conferir(r.status === 301 && r.headers.get("location") === "/na-tv/", `${antiga} -> ${r.status} ${r.headers.get("location")}`);
  conferir((r.headers.get("content-security-policy") ?? "").includes("default-src 'self'"), `${antiga} (301) tem CSP`);
}

const saude = await pegar("/health");
conferir(saude.status === 200 && (await saude.text()).trim() === "ok", `/health -> ${saude.status}`);

const sw = await pegar("/cartao/sw.js");
conferir(sw.status === 200, `/cartao/sw.js -> ${sw.status}`);
conferir(sw.headers.get("cache-control") === "no-cache", `sw.js Cache-Control = ${sw.headers.get("cache-control")}`);

const manifest = await pegar("/cartao/manifest.webmanifest");
conferir(manifest.status === 200, `manifest -> ${manifest.status}`);
conferir(
  (manifest.headers.get("content-type") ?? "").startsWith("application/manifest+json"),
  `manifest Content-Type = ${manifest.headers.get("content-type")}`,
);

const home = await (await pegar("/")).text();
const css = /href="(\/_astro\/[^"]+\.css)"/.exec(home)?.[1];
conferir(Boolean(css), "home referencia um CSS em /_astro/");
if (css) {
  const r = await pegar(css);
  conferir(/immutable/.test(r.headers.get("cache-control") ?? ""), `${css} é immutable`);
}

const inexistente = await pegar("/nao-existe-s11/");
conferir(inexistente.status === 404, `rota inexistente -> ${inexistente.status}`);

const metodo = await fetch(`${base}/`, { method: "POST", body: "x" });
conferir(metodo.status === 405, `POST / -> ${metodo.status}`);

// ---- Host padrão segue igual (W1-e): sem noindex, e Host desconhecido cai no apex (default_server) ----
{
  const r = await pegar("/");
  conferir(r.status === 200 && !r.headers.has("x-robots-tag"), `apex: / sem X-Robots-Tag (${r.headers.get("x-robots-tag")})`);
  const html = await r.text();
  conferir(!/<meta name="robots" content="noindex/.test(html), "apex: home sem meta noindex");
  const desconhecido = await pegarComHost("/", "host-desconhecido.exemplo");
  conferir(desconhecido.status === 200 && !desconhecido.cabecalhos["x-robots-tag"], `Host desconhecido -> apex (${desconhecido.status})`);
  conferir(desconhecido.corpo === html, "Host desconhecido serve a mesma home do apex");
}

// ---- pedro.ailow.com.br (W1-e, D-P01/D-P02): mesmo container, outro dist, sempre não indexável ----
{
  const NOINDEX = "noindex, nofollow";
  const rotasPedro = ["/", "/cases/", "/cv/", "/stack/", "/diario/", "/trajetoria/", "/midia/", "/en/"];
  let homePedro = "";
  for (const rota of rotasPedro) {
    const r = await pegarComHost(rota, HOST_PEDRO);
    conferir(r.status === 200, `pedro ${rota} -> ${r.status}`);
    conferir(r.cabecalhos["x-robots-tag"] === NOINDEX, `pedro ${rota} tem X-Robots-Tag "${r.cabecalhos["x-robots-tag"]}"`);
    const csp = r.cabecalhos["content-security-policy"] ?? "";
    conferir(csp.includes("default-src 'self'") && csp.includes("frame-ancestors 'none'"), `pedro ${rota} tem CSP estrita`);
    conferir(r.cabecalhos["x-content-type-options"] === "nosniff", `pedro ${rota} tem nosniff`);
    conferir(/no-cache/.test(r.cabecalhos["cache-control"] ?? ""), `pedro ${rota} revalida (Cache-Control ${r.cabecalhos["cache-control"]})`);
    conferir(/<meta name="robots" content="noindex, nofollow">/.test(r.corpo), `pedro ${rota} tem meta robots noindex`);
    const sem = scriptsSemHash(r.corpo, csp);
    conferir(sem.length === 0, `pedro ${rota}: todo script inline tem hash na CSP do pedro (${sem.length} sem)`);
    if (rota === "/") homePedro = r.corpo;
  }

  const robots = await pegarComHost("/robots.txt", HOST_PEDRO);
  conferir(robots.status === 200 && /^Disallow: \/$/m.test(robots.corpo), `pedro /robots.txt -> ${robots.status}, Disallow: /`);
  conferir(robots.cabecalhos["x-robots-tag"] === NOINDEX, "pedro /robots.txt tem X-Robots-Tag");
  conferir(!/sitemap/i.test(robots.corpo), "pedro /robots.txt sem sitemap");

  const apexHome = await (await pegar("/")).text();
  conferir(homePedro.length > 0 && homePedro !== apexHome, "pedro serve um site diferente do apex (outra raiz)");

  const css = /href="(\/_astro\/[^"]+\.css)"/.exec(homePedro)?.[1];
  conferir(Boolean(css), "pedro: home referencia um CSS em /_astro/");
  if (css) {
    const r = await pegarComHost(css, HOST_PEDRO);
    conferir(r.status === 200 && /max-age=31536000/.test(r.cabecalhos["cache-control"] ?? ""), `pedro ${css} cache longo (${r.cabecalhos["cache-control"]})`);
    conferir(r.cabecalhos["x-robots-tag"] === NOINDEX, `pedro ${css} tem X-Robots-Tag`);
  }

  const inexistente404 = await pegarComHost("/nao-existe-pedro/", HOST_PEDRO);
  conferir(inexistente404.status === 404, `pedro rota inexistente -> ${inexistente404.status}`);
  conferir(inexistente404.cabecalhos["x-robots-tag"] === NOINDEX, "pedro 404 tem X-Robots-Tag");
  conferir(/<meta name="robots" content="noindex, nofollow">/.test(inexistente404.corpo), "pedro 404 tem meta robots noindex");

  const oculto = await pegarComHost("/.git/config", HOST_PEDRO);
  conferir(oculto.status === 404 && oculto.cabecalhos["x-robots-tag"] === NOINDEX, `pedro arquivo oculto -> ${oculto.status}`);

  const post = await pegarComHost("/", HOST_PEDRO, "POST");
  conferir(post.status === 405, `pedro POST / -> ${post.status}`);

  // Rodada 3 (ADR 011): o mp4 longo entra por ADD --checksum; o <video> pede faixas (206) para pular no tempo.
  const mp4 = "/midia-longa/a03-apresentacao/video-720p.mp4";
  const faixa = await pegarComHost(mp4, HOST_PEDRO, "GET", { Range: "bytes=0-1" });
  conferir(faixa.status === 206, `pedro ${mp4} com Range -> ${faixa.status}`);
  conferir(faixa.cabecalhos["content-type"] === "video/mp4", `pedro ${mp4} Content-Type ${faixa.cabecalhos["content-type"]}`);
  conferir(/^bytes 0-1\/\d+$/.test(faixa.cabecalhos["content-range"] ?? ""), `pedro ${mp4} Content-Range ${faixa.cabecalhos["content-range"]}`);
  conferir(faixa.cabecalhos["x-robots-tag"] === NOINDEX, `pedro ${mp4} tem X-Robots-Tag`);
  const legenda = await pegarComHost("/midia-longa/a03-apresentacao/legenda.pt.vtt", HOST_PEDRO);
  conferir(legenda.status === 200 && /^text\/vtt/.test(legenda.cabecalhos["content-type"] ?? ""), `pedro legenda do A03 -> ${legenda.status} ${legenda.cabecalhos["content-type"]}`);
}

if (falhas.length > 0) {
  console.error(`\n${falhas.length} falha(s) no smoke.`);
  process.exit(1);
}
console.log("\nsmoke ok");
