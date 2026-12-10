/*
 * Service worker do pedro.ailow.com.br (rodada 3, Q01): só a casca, para o app ser instalável e abrir as páginas já
 * visitadas sem rede. Mesmo padrão do Ailow Pulse/Cloud e do cartão do apex: cache com versão no nome, páginas pela
 * rede primeiro (versão nova sempre que houver internet) e arquivos com hash do Astro do cache primeiro.
 *
 * REGRA (travada por test/pedro/r3-casca-pwa.test.ts, com canário): vídeo, legenda, mídia e PDF NUNCA passam por
 * aqui nem vão para o cache: `.mp4`, `.vtt`, `/midia/`, `/midia-longa/`, `.pdf`, qualquer pedido com Range, outra
 * origem e método diferente de GET seguem direto para a rede, como se não houvesse service worker.
 */
const VERSAO = "pedro-casca-v1";
const NUCLEO = ["/", "/en/", "/manifest.webmanifest", "/icones/icone-192.png"];

/** Pedidos que o service worker não toca (nem responde, nem guarda). */
function foraDoServiceWorker(req, url) {
  if (req.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;
  if (req.headers.has("range")) return true;
  const p = url.pathname.toLowerCase();
  if (p.startsWith("/midia/") || p.startsWith("/midia-longa/")) return true;
  return /\.(mp4|webm|m4v|mov|vtt|pdf)$/.test(p);
}

/** Arquivos estáticos guardados: os do Astro (nome com hash), os ícones e a foto da casca. */
function estatico(p) {
  return (
    p.startsWith("/_astro/") ||
    p.startsWith("/icones/") ||
    p.startsWith("/pedro-foto/") ||
    p === "/favicon.svg" ||
    p === "/favicon-32.png" ||
    p === "/apple-touch-icon.png" ||
    p === "/manifest.webmanifest"
  );
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(VERSAO)
      .then((c) => c.addAll(NUCLEO))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("pedro-") && k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function guardar(chave, resp) {
  if (resp && resp.status === 200 && resp.type === "basic") {
    const c = await caches.open(VERSAO);
    await c.put(chave, resp.clone());
  }
  return resp;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (foraDoServiceWorker(req, url)) return;

  if (req.mode === "navigate") {
    // Página: rede primeiro; sem rede, a mesma página guardada, ou a home do idioma.
    const home = url.pathname.startsWith("/en/") ? "/en/" : "/";
    e.respondWith(
      fetch(req)
        .then((r) => guardar(req, r))
        .catch(() => caches.match(req).then((hit) => hit || caches.match(home))),
    );
    return;
  }

  if (!estatico(url.pathname)) return;
  // Estáticos: do cache primeiro; o que não estiver guardado vem da rede e fica.
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => guardar(req, r))));
});
