// Service worker mínimo: permite instalar o site como app e abrir mesmo com internet instável.
// - Só mexe em pedidos GET do próprio site.
// - Só guarda respostas completas e bem-sucedidas (nada de 404/500 nem respostas parciais).
// - Sem internet entrega o que já foi visitado; para uma página nova, entrega a página inicial do site
//   (o Angular resolve a rota). A página inicial é buscada pelo escopo, que funciona também em subcaminho.
const CACHE = 'hm-v2';

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(limparCachesAntigos());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(responder(e, req));
});

async function limparCachesAntigos() {
  const nomes = await caches.keys();
  await Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n)));
  await self.clients.claim();
}

async function responder(e, req) {
  try {
    const res = await fetch(req);
    if (res.status === 200 && res.type === 'basic') {
      const copia = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(req, copia)));
    }
    return res;
  } catch {
    const guardada = await caches.match(req);
    if (guardada) return guardada;
    return req.mode === 'navigate' ? caches.match(self.registration.scope, { ignoreSearch: true }) : undefined;
  }
}
