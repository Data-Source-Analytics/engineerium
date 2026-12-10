/* ══════════════════════════════════════════════════════════════
   SERVICE WORKER «Инженериума»
   Стратегии: app shell + runtime-кэш → полное офлайн-обучение.
   Версию поднимаем при каждом изменении контента.
   ══════════════════════════════════════════════════════════════ */
const VERSION = 'engineerium-v1.2.1';
const STATIC_CACHE = `eng-static-${VERSION}`;
const RUNTIME_CACHE = `eng-runtime-${VERSION}`;

/* База путей — из scope регистрации: "/" в корне домена,
   "/<repo>/" при хостинге на GitHub Pages */
const BASE = new URL(self.registration.scope).pathname;
const PRECACHE = [
  BASE,
  `${BASE}manifest.webmanifest`,
  `${BASE}favicon.svg`,
  `${BASE}icons/icon-192.png`,
  `${BASE}icons/icon-512.png`
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith('eng-') && k !== STATIC_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // внешние ресурсы не обслуживаем

  /* навигация: сеть → кэш оболочки */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((c) => c.put(BASE, copy));
          return res;
        })
        .catch(() => caches.match(BASE).then((r) => r || caches.match(req)))
    );
    return;
  }

  /* иммутабельные ассеты Next.js и PDF-конспекты — кэш вперёд */
  if (url.pathname.startsWith(`${BASE}_next/static/`) || url.pathname.startsWith(`${BASE}icons/`) || url.pathname.startsWith(`${BASE}conspects/`) || url.pathname === `${BASE}favicon.svg`) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
            return res;
          })
      )
    );
    return;
  }

  /* прочее — сеть вперёд с записью в runtime-кэш */
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
