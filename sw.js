// Guarda o curso na primeira visita e o serve sem rede depois. Gerado por scripts/publicar.mjs.
const GUARDADO = 'curso-7144cecfbe3c';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-mascara-512.png', 'icone-180.png'];

self.addEventListener('install', (evento) => {
  // { cache: 'reload' } ignora a cópia do navegador: o que entra aqui é o que está publicado
  evento.waitUntil(
    caches.open(GUARDADO)
      .then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('curso-') && n !== GUARDADO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== self.location.origin) return;
  evento.respondWith((async () => {
    const guardado = await caches.open(GUARDADO);
    // toda navegação dentro do site é a mesma página; as rotas ficam depois do "#"
    const achado = await guardado.match(pedido.mode === 'navigate' ? './' : pedido, { ignoreSearch: true });
    if (achado) return achado;
    try {
      return await fetch(pedido);
    } catch {
      return (await guardado.match('./')) ?? Response.error();
    }
  })());
});
