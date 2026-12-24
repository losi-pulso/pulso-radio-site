/* PULSO PWA — atualização segura, sem apagar dados do usuário */
const PULSO_CACHE = 'pulso-shell-v6-0-3';
const PULSO_OWNED_CACHE_PREFIX = 'pulso-shell-';

self.addEventListener('install', () => {
  // Aguarda a confirmação do usuário quando já existe uma versão controlando a página.
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(PULSO_OWNED_CACHE_PREFIX) && key !== PULSO_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'PULSO_SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML sempre tenta a rede primeiro para que a versão publicada chegue rapidamente.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(PULSO_CACHE);
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put('/', response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) || (await cache.match('/')) || Response.error();
      }
    })());
    return;
  }

  // Apenas arquivos estáticos do próprio PULSO; APIs, autenticação e dados dinâmicos ficam fora do cache.
  if (/\.(?:css|js|mjs|png|jpg|jpeg|webp|svg|woff2?|ttf|ico)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(PULSO_CACHE);
      const cached = await cache.match(request);
      const network = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => null);
      return cached || (await network) || Response.error();
    })());
  }
});
