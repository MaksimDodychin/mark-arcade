// Пересборка только «Планеты игр». Не изменяет другие игры или иконки.
// index.html остаётся исходником; собственный блок обновления удаляется и вставляется заново.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = dirname(fileURLToPath(import.meta.url));
// MARK_PLANET_DIR позволяет пересобрать опубликованный репозиторий прямо в его корне.
const PWA = process.env.MARK_PLANET_DIR ? resolve(process.env.MARK_PLANET_DIR) : join(DIR, 'pwa');
// Shared, self-contained templates. Existing builders can keep their manifests and icons.
function createUpdater({ prefix, assets = ['./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png'] }) {
  const swReg = String.raw`
<script>
/* scoped PWA updater: the installed offline copy stays until a verified replacement activates. */
(function () {
  var scope = new URL('./', location.href).href;
  var pending = '', checking = false, registrationPromise = null;
  function banner(text) {
    var d = document.getElementById('updBanner');
    if (!d) { d = document.createElement('div'); d.id = 'updBanner';
      d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;background:#0b1220ee;color:#7dd3fc;font:900 15px system-ui;padding:10px 18px;border-radius:14px;border:2px solid #7dd3fc55;box-shadow:0 8px 24px #0009';
      document.body.appendChild(d); }
    d.textContent = text; return d;
  }
  function register() {
    if (!('serviceWorker' in navigator)) return Promise.resolve(null);
    if (!registrationPromise) registrationPromise = navigator.serviceWorker.register(new URL('sw.js', scope).href,
      { scope: scope, updateViaCache: 'none' }).catch(function (e) { registrationPromise = null; throw e; });
    return registrationPromise;
  }
  function navigate(version) {
    var url = new URL(location.href); url.searchParams.set('v', version);
    if (url.href === location.href) location.reload(); else location.replace(url.href);
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (pending) navigate(pending);
  });
  async function version() {
    var url = new URL('version.json', scope); url.searchParams.set('t', Date.now());
    var response = await fetch(url.href, { cache: 'no-store' });
    if (!response.ok) throw new Error('version unavailable');
    var value = await response.json();
    if (!value || typeof value.v !== 'string' || !/^[a-zA-Z0-9._-]{1,80}$/.test(value.v)) throw new Error('invalid version');
    return value.v;
  }
  async function applyUpdate(next) {
    try {
      if (typeof next !== 'string') next = await version();
      if (next === window.__APP_VER) return false;
      if (pending === next) return true;
      pending = next; banner('🔄 Обновляю игру…');
      var reg = await register();
      if (reg) {
        // The worker verifies index.html, fills its new cache, then takes over atomically.
        await reg.update();
      } else {
        var target = new URL('index.html', scope); target.searchParams.set('v', next);
        var response = await fetch(target.href, { cache: 'reload' });
        if (!response.ok) throw new Error('update unavailable');
        var match = (await response.text()).match(/window\.__APP_VER\s*=\s*["']([^"']+)["']/);
        if (!match || match[1] !== next) throw new Error('update not ready');
        navigate(next);
      }
      setTimeout(function () { if (pending) { pending = ''; var d = document.getElementById('updBanner'); if (d) d.remove(); } }, 20000);
      return true;
    } catch (_) {
      pending = ''; var d = banner('📴 Обновление пока недоступно — игра работает офлайн');
      setTimeout(function () { d.remove(); }, 3500); return false;
    }
  }
  async function checkVersion(show) {
    if (checking || pending) return false; checking = true;
    try {
      var next = await version();
      if (next === window.__APP_VER) {
        if (show === true) { var d = banner('✅ У тебя самая свежая версия'); setTimeout(function () { d.remove(); }, 2500); }
        return false;
      }
      var action = function () { return applyUpdate(next); };
      if (window.__onUpdate) window.__onUpdate(action); else await action();
      return true;
    } catch (_) {
      if (show === true) { var d = banner('📴 Нет интернета — игра работает офлайн'); setTimeout(function () { d.remove(); }, 2500); }
      return false;
    } finally { checking = false; }
  }
  window.__forceUpdate = function () { return applyUpdate(); };
  window.__checkUpdate = function () { return checkVersion(true); };
  window.addEventListener('load', function () {
    register().catch(function () {});
    setTimeout(checkVersion, 500); setTimeout(checkVersion, 4000);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkVersion(); });
  window.addEventListener('online', function () { checkVersion(); });
  setInterval(checkVersion, 60000);
})();
</script>
`;
  const sw = String.raw`// Scoped offline application updater; version changes with the payload and updater.
const VERSION = '__SWVER__';
const PREFIX = ${JSON.stringify(prefix)};
const CACHE = PREFIX + VERSION;
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL('index.html', SCOPE).href;
const ASSETS = ${JSON.stringify(assets.filter(a=>a!=='./'&&a!=='./index.html'))};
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
`;
  return { swReg, sw };
}


const pictures = readdirSync(join(PWA,'img')).filter(f=>/\.(png|jpg|jpeg|webp)$/i.test(f) && !/^[a-z0-9]+-\d+\.jpg$/i.test(f)).sort();
const icons = readdirSync(PWA).filter(f=>/\.png$/i.test(f)).sort();
const models = readdirSync(join(PWA,'models')).filter(f=>/\.json$/i.test(f)).sort();
const assets = ['./manifest.webmanifest','./three.module.min.js','./villain-viewer.js',...models.map(f=>'./models/'+f),...icons.map(f=>'./'+f),...pictures.map(f=>'./img/'+f)];
const {swReg,sw} = createUpdater({prefix:'markgames-',assets});
const oldRegister = "if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));";
let html=readFileSync(join(PWA,'index.html'),'utf8')
  .replace(/<!-- PLANETA_UPDATER_START -->[\s\S]*?<!-- PLANETA_UPDATER_END -->\n?/g,'')
  .replace(oldRegister,'');
if((html.match(/<\/body>/g)||[]).length!==1)throw new Error('Expected one body in lobby source');
const block = '<!-- PLANETA_UPDATER_START -->\n<script>window.__APP_VER="__APPVER__";</script>\n'+swReg+'<!-- PLANETA_UPDATER_END -->\n';
const normalized=html.replace('</body>',block+'</body>');
const digest=createHash('sha256').update(normalized).update(sw);
for(const asset of assets)digest.update(asset).update(readFileSync(join(PWA,asset)));
const VER=digest.digest('hex').slice(0,10);
writeFileSync(join(PWA,'index.html'),normalized.replaceAll('__APPVER__',VER));
writeFileSync(join(PWA,'sw.js'),sw.replaceAll('__SWVER__',VER));
writeFileSync(join(PWA,'version.json'),JSON.stringify({v:VER}));
console.log('✅ Планета игр: безопасное обновление',VER,'· файлов:',assets.length+2);
