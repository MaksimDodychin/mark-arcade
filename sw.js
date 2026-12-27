// Scoped offline application updater; version changes with the payload and updater.
const VERSION = 'bd87468969';
const PREFIX = "markgames-";
const CACHE = PREFIX + VERSION;
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL('index.html', SCOPE).href;
const ASSETS = ["./manifest.webmanifest","./three.module.min.js","./villain-viewer.js","./models/adventure-0.json","./models/adventure-1.json","./models/art-catcher.json","./models/art-crystal.json","./models/art-cup.json","./models/art-device.json","./models/art-horn.json","./models/art-key.json","./models/art-remote.json","./models/art-rose.json","./models/art-tape.json","./models/duel3d-0.json","./models/dustmaze-0.json","./models/dustmaze-1.json","./models/emoplanet-0.json","./models/emoplanet-1.json","./models/emoplanet-2.json","./models/emoplanet-3.json","./models/emoplanet-4.json","./models/ghostlife-0.json","./models/ghostlife-1.json","./models/ghostlife-2.json","./models/kart-0.json","./models/matshtorm-0.json","./models/matshtorm-1.json","./models/nightshift-0.json","./models/obzhora-0.json","./models/phantom-0.json","./models/phantom-1.json","./models/phantom-2.json","./models/phantom-3.json","./models/polthotel-0.json","./models/polthotel-1.json","./models/polthotel-2.json","./models/polthotel-3.json","./models/polthotel-4.json","./models/polthotel-5.json","./models/polthotel-6.json","./models/spider-0.json","./models/technobunt-0.json","./models/technobunt-1.json","./models/technobunt-2.json","./models/zasosalo-0.json","./models/zasosalo-1.json","./models/zasosalo-2.json","./models/zasosalo-3.json","./models/zasosalo-4.json","./models/zasosalo-5.json","./models/zasosalo-6.json","./apple-touch-icon.png","./favicon-64.png","./icon-192.png","./icon-512-maskable.png","./icon-512.png","./img/adventure-hd-20261031-1.jpg","./img/adventure-hd-20261031-2.jpg","./img/adventure-hd-20261031-3.jpg","./img/adventure-hd-20261122-1.jpg","./img/adventure-hd-20261122-2.jpg","./img/adventure-hd-20261122-3.jpg","./img/adventure-icon.png","./img/art-catcher.webp","./img/art-crystal.webp","./img/art-cup.webp","./img/art-device.webp","./img/art-horn.webp","./img/art-key.webp","./img/art-remote.webp","./img/art-rose.webp","./img/art-tape.webp","./img/bitva-hd-20261031-1.jpg","./img/bitva-hd-20261031-2.jpg","./img/bitva-hd-20261031-3.jpg","./img/bitva-hd-20261122-1.jpg","./img/bitva-hd-20261122-2.jpg","./img/bitva-hd-20261122-3.jpg","./img/bitva-icon.png","./img/brain-hd-20261031-1.jpg","./img/brain-hd-20261031-2.jpg","./img/brain-hd-20261031-3.jpg","./img/brain-hd-20261122-1.jpg","./img/brain-hd-20261122-2.jpg","./img/brain-hd-20261122-3.jpg","./img/brain-icon.png","./img/draw-hd-20261031-1.jpg","./img/draw-hd-20261031-2.jpg","./img/draw-hd-20261031-3.jpg","./img/draw-hd-20261122-1.jpg","./img/draw-hd-20261122-2.jpg","./img/draw-hd-20261122-3.jpg","./img/draw-icon.png","./img/duel3d-hd-20261031-1.jpg","./img/duel3d-hd-20261031-2.jpg","./img/duel3d-hd-20261031-3.jpg","./img/duel3d-hd-20261122-1.jpg","./img/duel3d-hd-20261122-2.jpg","./img/duel3d-hd-20261122-3.jpg","./img/duel3d-icon.png","./img/dustmaze-hd-20261031-1.jpg","./img/dustmaze-hd-20261031-2.jpg","./img/dustmaze-hd-20261031-3.jpg","./img/dustmaze-hd-20261122-1.jpg","./img/dustmaze-hd-20261122-2.jpg","./img/dustmaze-hd-20261122-3.jpg","./img/dustmaze-icon.png","./img/emoplanet-hd-20261031-1.jpg","./img/emoplanet-hd-20261031-2.jpg","./img/emoplanet-hd-20261031-3.jpg","./img/emoplanet-hd-20261122-1.jpg","./img/emoplanet-hd-20261122-2.jpg","./img/emoplanet-hd-20261122-3.jpg","./img/emoplanet-icon.png","./img/ghostlife-hd-20261031-1.jpg","./img/ghostlife-hd-20261031-2.jpg","./img/ghostlife-hd-20261031-3.jpg","./img/ghostlife-hd-20261122-1.jpg","./img/ghostlife-hd-20261122-2.jpg","./img/ghostlife-hd-20261122-3.jpg","./img/ghostlife-icon.png","./img/kart-hd-20261031-1.jpg","./img/kart-hd-20261031-2.jpg","./img/kart-hd-20261031-3.jpg","./img/kart-hd-20261122-1.jpg","./img/kart-hd-20261122-2.jpg","./img/kart-hd-20261122-3.jpg","./img/kart-icon.png","./img/matshtorm-hd-20261031-1.jpg","./img/matshtorm-hd-20261031-2.jpg","./img/matshtorm-hd-20261031-3.jpg","./img/matshtorm-hd-20261122-1.jpg","./img/matshtorm-hd-20261122-2.jpg","./img/matshtorm-hd-20261122-3.jpg","./img/matshtorm-icon.png","./img/nightshift-hd-20261031-1.jpg","./img/nightshift-hd-20261031-2.jpg","./img/nightshift-hd-20261031-3.jpg","./img/nightshift-hd-20261122-1.jpg","./img/nightshift-hd-20261122-2.jpg","./img/nightshift-hd-20261122-3.jpg","./img/nightshift-icon.png","./img/obzhora-hd-20261031-1.jpg","./img/obzhora-hd-20261031-2.jpg","./img/obzhora-hd-20261031-3.jpg","./img/obzhora-hd-20261122-1.jpg","./img/obzhora-hd-20261122-2.jpg","./img/obzhora-hd-20261122-3.jpg","./img/obzhora-icon.png","./img/party-hd-20261031-1.jpg","./img/party-hd-20261031-2.jpg","./img/party-hd-20261031-3.jpg","./img/party-hd-20261122-1.jpg","./img/party-hd-20261122-2.jpg","./img/party-hd-20261122-3.jpg","./img/party-icon.png","./img/phantom-hd-20261031-1.jpg","./img/phantom-hd-20261031-2.jpg","./img/phantom-hd-20261031-3.jpg","./img/phantom-hd-20261122-1.jpg","./img/phantom-hd-20261122-2.jpg","./img/phantom-hd-20261122-3.jpg","./img/phantom-icon.png","./img/polthotel-hd-20261031-1.jpg","./img/polthotel-hd-20261031-2.jpg","./img/polthotel-hd-20261031-3.jpg","./img/polthotel-hd-20261122-1.jpg","./img/polthotel-hd-20261122-2.jpg","./img/polthotel-hd-20261122-3.jpg","./img/polthotel-icon.png","./img/spider-hd-20261031-1.jpg","./img/spider-hd-20261031-2.jpg","./img/spider-hd-20261031-3.jpg","./img/spider-hd-20261122-1.jpg","./img/spider-hd-20261122-2.jpg","./img/spider-hd-20261122-3.jpg","./img/spider-icon.png","./img/superheroes-20261206-1.jpg","./img/superheroes-20261206-2.jpg","./img/superheroes-20261206-3.jpg","./img/superheroes-icon.png","./img/superheroes-party-20261212.png","./img/technobunt-hd-20261031-1.jpg","./img/technobunt-hd-20261031-2.jpg","./img/technobunt-hd-20261031-3.jpg","./img/technobunt-hd-20261122-1.jpg","./img/technobunt-hd-20261122-2.jpg","./img/technobunt-hd-20261122-3.jpg","./img/technobunt-icon.png","./img/zasosalo-hd-20261031-1.jpg","./img/zasosalo-hd-20261031-2.jpg","./img/zasosalo-hd-20261031-3.jpg","./img/zasosalo-hd-20261122-1.jpg","./img/zasosalo-hd-20261122-2.jpg","./img/zasosalo-hd-20261122-3.jpg","./img/zasosalo-icon.png"];
const belongs = url => url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Installation must fail if the new HTML is missing, stale, or only half deployed.
    const response = await fetch(new Request(INDEX, { cache: 'reload' }));
    if (!response.ok) throw new Error('New application document unavailable');
    const match = (await response.clone().text()).match(/window\.__APP_VER\s*=\s*["']([^"']+)["']/);
    if (!match || match[1] !== VERSION) throw new Error('New application version not deployed yet');
    const cache = await caches.open(CACHE);
    await cache.put(INDEX, response.clone());
    await cache.put(SCOPE.href, response);
    await Promise.all(ASSETS.map(async asset => {
      try {
        const url = new URL(asset, SCOPE).href;
        const result = await fetch(new Request(url, { cache: 'reload' }));
        if (result.ok) await cache.put(url, result);
      } catch (_) {} // An optional icon never invalidates the already verified game document.
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    // ⚠️ ЖАЛОБА МАРКА 19.09.2026: при ПЕРВОМ заходе воркер перезагружал страницу
    //    на ?v=…, и созданная комната тут же пропадала. Перезагружаем окна ТОЛЬКО
    //    если действительно заменили старую версию, а не поставили первую.
    const hadOld = names.some(name => name.startsWith(PREFIX) && name !== CACHE);
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
    const windows = hadOld ? await self.clients.matchAll({ type: 'window' }) : [];
    for (const client of windows) {
      const url = new URL(client.url);
      if (!belongs(url) || url.searchParams.get('v') === VERSION) continue;
      url.searchParams.set('v', VERSION);
      // Do not await navigation: it can wait for this activation to finish.
      client.navigate(url.href).catch(() => {});
    }
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!belongs(url) || url.pathname === new URL('version.json', SCOPE).pathname) return;
  const doc = event.request.mode === 'navigate' || event.request.destination === 'document';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(doc ? INDEX : event.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const result = await fetch(event.request);
      if (result.ok) await cache.put(event.request, result.clone());
      return result;
    } catch (_) {
      return doc ? (await cache.match(INDEX)) || Response.error() : Response.error();
    }
  })());
});
