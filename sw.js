const CACHE_PREFIX = 'y4n-ci-blog-';
const CACHE_NAME = CACHE_PREFIX + 'mxk510wb';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const home = await fetch('/', { cache: 'no-cache' });
    if (!home.ok) throw new Error('Homepage unavailable');
    await cache.put('/', home.clone());
    // Include the current hashed styles and scripts, not every media asset.
    const html = await home.text();
    const files = Array.from(html.matchAll(/(?:src|href)="(\/_astro\/[^"]+\.(?:js|css))"/g), m => m[1]);
    files.push('/fonts/inter-400.woff2', '/fonts/inter-700.woff2', '/fonts/outfit-700.woff2');
    await Promise.allSettled([...new Set(files)].map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin
    || request.headers.has('Range') || request.cache === 'no-store'
    || ['audio', 'video'].includes(request.destination)
    || /^\/(?:admin|api)(?:\/|$)/.test(url.pathname)) return;

  const page = request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')
    || !url.pathname.split('/').pop().includes('.');
  const immutable = url.pathname.startsWith('/_astro/');
  // Filter and simulation state lives in the URL, not the static HTML.
  const path = url.pathname.replace(/\/index\.html$/, '/');
  const key = page ? (path.endsWith('/') || path.split('/').pop().includes('.') ? path : path + '/') : request;
  const cache = caches.open(CACHE_NAME).catch(() => null);
  const read = async () => (await cache)?.match(key);
  const response = (async () => {
    if (immutable) {
      const hit = await read();
      if (hit) return { result: hit };
    }
    try {
      const result = await fetch(request, page ? { cache: 'no-cache' } : undefined);
      if (result.status === 200 && !result.redirected && !result.headers.get('cache-control')?.includes('no-store')) {
        return { result, copy: result.clone() };
      }
      return { result };
    } catch (error) {
      const hit = await read();
      if (hit) return { result: hit };
      if (request.mode === 'navigate') {
        return { result: new Response(
          '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>离线阅读</title><p>当前离线，这一页还没有缓存。</p><a href="/" target="_self">返回首页</a></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        ) };
      }
      throw error;
    }
  })();
  event.respondWith(response.then(({ result }) => result));
  event.waitUntil(response.then(async ({ copy }) => {
    if (copy) await (await cache)?.put(key, copy);
  }).catch(() => {}));
});
