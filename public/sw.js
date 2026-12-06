// Service worker do Nerd Out: guarda os arquivos do app no aparelho,
// para o app abrir mesmo sem internet (os dados já ficam guardados pelo próprio app).
// - Páginas: tenta a internet primeiro (para pegar a versão nova); sem internet, usa a cópia.
// - Arquivos do app (_expo, assets, ícones): usa a cópia; se não tiver, baixa e guarda.
const CACHE = 'nerd-out-v1';
const BASE = '/nerd-out/';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE, BASE + 'manifest.json'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const pedido = event.request;
  const url = new URL(pedido.url);
  if (pedido.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (pedido.mode === 'navigate') {
    event.respondWith(
      fetch(pedido)
        .then((resposta) => {
          const copia = resposta.clone();
          caches.open(CACHE).then((c) => c.put(BASE, copia));
          return resposta;
        })
        .catch(() => caches.match(BASE)),
    );
    return;
  }

  event.respondWith(
    caches.match(pedido).then(
      (guardado) =>
        guardado ||
        fetch(pedido).then((resposta) => {
          if (resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE).then((c) => c.put(pedido, copia));
          }
          return resposta;
        }),
    ),
  );
});
