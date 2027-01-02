const CACHE_STATIC = 'cidadao-br-static-v29';
const CACHE_DATA = 'cidadao-br-data-v29';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './data/orgaos-uf.json',
  './data/partidos-tse.json',
  './data/ies-uf.json',
  './data/siconfi-rgf.json',
  './data/cgu-sancoes.json',
  './data/cgu-emendas.json',
  './data/radar-canetadas.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_STATIC)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_STATIC && k !== CACHE_DATA).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 1. HTML principal + feed diário (radar-canetadas.json) -> Network-First (sempre mostra a versão/notícias novas de 1ª; offline cai no cache)
  if (url.origin === self.location.origin) {
    const isFreshFirst =
      req.mode === 'navigate' ||
      url.pathname.endsWith('/') ||
      url.pathname.endsWith('/index.html') ||
      url.pathname.endsWith('/radar-canetadas.json');
    if (isFreshFirst) {
      const target = url.pathname.includes('/data/') ? CACHE_DATA : CACHE_STATIC;
      event.respondWith(
        caches.open(target).then(async (cache) => {
          try {
            const netRes = await fetch(req);
            if (netRes && netRes.status === 200) cache.put(req, netRes.clone());
            return netRes;
          } catch (_) {
            return (await cache.match(req)) || (target === CACHE_STATIC ? await cache.match('./index.html') : undefined);
          }
        })
      );
      return;
    }

    // Demais arquivos locais e JSONs de data/ -> Stale-While-Revalidate
    const targetCache = url.pathname.includes('/data/') ? CACHE_DATA : CACHE_STATIC;
    event.respondWith(
      caches.open(targetCache).then(async (cache) => {
        const cached = await cache.match(req);
        const netPromise = fetch(req)
          .then((res) => {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || netPromise;
      })
    );
    return;
  }

  // 2. APIs públicas oficiais -> Network-First com fallback para cache offline
  if (/gov\.br$/.test(url.hostname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_DATA).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
