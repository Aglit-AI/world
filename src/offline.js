// Published at /offline.js. Only the anonymous game shell and immutable
// versioned client assets participate. All other traffic bypasses this worker.
const origin = self.location.origin, home = origin + '/';
const indexName = 'aglitica-offline-index-v2', bucket = 'aglitica-offline-client-v2:';
const maxFiles = 1200;
const publicAsset = /^(\/r\/[a-f0-9]{24})\/(?:src|assets)\/(?:[a-zA-Z0-9-][\w.-]*\/)*[a-zA-Z0-9-][\w.-]*\.(js|css|json|bin|vrm|glb|wasm|woff2|jpg|webp|png|svg)$/;
const clean = { credentials:'omit', mode:'same-origin', redirect:'error', referrerPolicy:'no-referrer' };
const releases = new Map();
let existing, queue = Promise.resolve();
const ignore = () => {};

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // Retire old entry points and their immutable mixer modules, never saves.
  for (const name of await caches.keys()) {
    if (name === 'aglitica-offline-index-v1' || name.startsWith('aglitica-offline-client-v1:')) await caches.delete(name);
  }
  await self.clients.claim();
})()));

function shareable(response) {
  return response.status === 200 && response.type === 'basic' && !response.redirected &&
    !response.headers.has('Set-Cookie') && !response.headers.has('Content-Range') &&
    !/private|no-store/i.test(response.headers.get('Cache-Control') || '') &&
    !/cookie|authorization|\*/i.test(response.headers.get('Vary') || '');
}

async function openRelease(release, create = false) {
  const name = bucket + release;
  if (!create && !releases.has(name)) {
    existing ||= caches.keys();
    if (!(await existing).includes(name) && !releases.has(name)) return;
  }
  if (!releases.has(name)) releases.set(name, (async () => {
    const cache = await caches.open(name);
    const files = new Set((await cache.keys()).map(r => r.url));
    return {cache, files, writing:new Map()};
  })());
  return releases.get(name);
}

function saveAsset(store, url, response) {
  if (store.writing.has(url)) return store.writing.get(url);
  const mime = response.headers.get('Content-Type') || '';
  if (store.files.size + store.writing.size >= maxFiles || !shareable(response) ||
      response.url !== url || !/\bimmutable\b/i.test(response.headers.get('Cache-Control') || '') ||
      /text\/html/i.test(mime) || (url.endsWith('.js') && !/javascript/i.test(mime)) ||
      Number(response.headers.get('Content-Length')) > 12 * 1024 * 1024) return false;
  const write = store.cache.put(url, response).then(() => {
    store.files.add(url);
    return true;
  }).finally(() => store.writing.delete(url));
  store.writing.set(url, write);
  return write;
}

async function asset(url, release) {
  const store = await openRelease(release).catch(ignore);
  if (store?.files.has(url)) {
    const cached = await store.cache.match(url).catch(ignore);
    if (cached) return {response:cached};
    store.files.delete(url);
  }
  const response = await fetch(url, {...clean, cache:'force-cache'});
  return {response, write:store && saveAsset(store, url, response.clone())};
}

async function matchedShell(response) {
  const release = response.headers.get('X-World-Client');
  if (!shareable(response) || response.url !== home || !/^\/r\/[a-f0-9]{24}$/.test(release) ||
      !/^text\/html/i.test(response.headers.get('Content-Type') || '')) return;
  const html = await response.clone().text();
  if (html.includes('src="' + release + '/src/main.js"') &&
      html.includes(release + '/assets/vendor/three/build/three.module.js') && html.includes('</html>')) return html;
}

async function landing() {
  // Never replace the last played page just because a new shell arrived.
  // A partial upgrade remains retryable on the next clean navigation.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 5000);
  try {
    const response = await fetch(home, {...clean, cache:'no-store', signal:abort.signal});
    if (response.ok ? await matchedShell(response) : response.status < 500 && response.status !== 429) return response;
    return await caches.match(home, {cacheName:indexName}).catch(ignore) || response;
  } catch (error) {
    const cached = await caches.match(home, {cacheName:indexName}).catch(ignore);
    if (cached) return cached;
    throw error;
  } finally { clearTimeout(timer); }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  // Older open releases must not be served retired recordings, even range reads.
  if (req.url.startsWith(home) && !/\/assets\/music\/(fight|boss)\.m4a$/.test(new URL(req.url).pathname) &&
      /^\/(?:r\/[a-f0-9]+\/)?(?:assets\/music|tools\/_songs)\/[^/]+\.m4a$/i.test(new URL(req.url).pathname)) {
    event.respondWith(new Response(null, {status:410}));
    return;
  }
  if (req.method !== 'GET' || !req.url.startsWith(home) || req.headers.has('Authorization') ||
      req.headers.has('Range') || req.headers.has('X-Journey-Owner') || req.cache === 'no-store') return;
  if (req.mode === 'navigate') {
    if (req.url === home || req.url === home + 'index.html') event.respondWith(landing());
    return;
  }
  const match = publicAsset.exec(req.url.slice(origin.length));
  if (!match || req.destination === 'audio' || req.destination === 'video') return;
  const result = asset(req.url, match[1]);
  event.respondWith(result.then(r => r.response));
  event.waitUntil(result.then(r => r.write).catch(ignore));
});

// Read only literal imports and local stylesheet references. No code is
// evaluated. Relative dependencies are resolved against their own module,
// and the release filter is reapplied even to the import map's mappings.
function followImports(url, source, imports, add) {
  function follow(ref) {
    if (!ref || /[?#:\\]/.test(ref)) return;
    if (!ref.startsWith('.') && !url.endsWith('.css')) {
      const key = Object.keys(imports).find(k => ref === k || (k.endsWith('/') && ref.startsWith(k)));
      if (!key) return;
      ref = imports[key] + ref.slice(key.length);
    }
    const child = new URL(ref, url);
    if (child.origin === origin && !child.search && !child.hash) add(child.pathname);
  }
  if (url.endsWith('.css')) {
    for (const [,ref] of source.matchAll(/(?:url\(\s*|@import\s*)['"]?([\w./-]+)/gi)) follow(ref);
    return;
  }
  for (const [,ref] of source.matchAll(/(?:^|;)\s*(?:import|export)\b\s*(?:[^;'"\x60]*?\bfrom\s*)?['"]([@\w./-]+)['"]/gm)) follow(ref);
  for (const [,ref] of source.matchAll(/new URL\(\s*['"](\.[\w./-]+\.css)['"]\s*,\s*import\.meta\.url/g)) follow(ref);
  // These two modules dynamically load the shared avatar renderer. The
  // other dynamic entries are discovered when that feature is actually used.
  if (url.endsWith('/src/anime/vrmhero.js')) {
    for (const [,ref] of source.matchAll(/\bimport\(\s*['"]([@\w./-]+)['"]\s*\)/g)) follow(ref);
  }
}

// Backfill from the browser's HTTP cache. Limit parallel reads so a fresh
// mobile tab can keep rendering as the dependency graph is expanded.
async function keepPlayed({release, area, paths}, client) {
  const shell = await fetch(home, {...clean, cache:'no-store'});
  if (shell.headers.get('X-World-Client') !== release) return;
  const html = await matchedShell(shell);
  if (!html) return;
  const index = await caches.open(indexName);
  const good = (await index.match(home))?.headers.get('X-World-Client');
  // Keep at most the last playable release and the one being prepared.
  // No other application cache or user storage is touched.
  for (const name of await caches.keys()) {
    if (name.startsWith(bucket) && name !== bucket + good && name !== bucket + release) {
      await caches.delete(name);
      releases.delete(name);
      existing = null;
    }
  }
  const store = await openRelease(release, true);
  const required = ['src/main.js','src/offline-client.js','assets/vendor/three/build/three.module.js',
    'assets/anime/world/world.json'];
  // The page's geometry preload is also a required asset below. Don't
  // backfill a second, uncompressed copy on every first play.
  if (!html.includes(release + '/assets/anime/world/world.bin.gz.bin')) required.push('assets/anime/world/world.bin');
  if (area === 'earth') required.push('src/berkeley/real.js','src/berkeley/model.json',
    'src/berkeley/places.json','src/berkeley/campus.json');
  if (area === 'dream') required.push('src/dream-runtime.js');
  const imports = JSON.parse(html.match(/<script\s+type="importmap">([\s\S]*?)<\/script>/)?.[1] || '{}').imports || {};
  const pending = [], seen = new Set();
  function add(path) {
    if (typeof path !== 'string' || seen.has(path) || publicAsset.exec(path)?.[1] !== release) return;
    seen.add(path);
    if (seen.size > maxFiles) throw Error('Offline asset limit reached');
    pending.push(origin + path);
  }
  for (const file of required) add(release + '/' + file);
  // Include every declared startup dependency even if Safari has already
  // discarded the corresponding PerformanceResourceTiming entries.
  for (const [,path] of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g)) {
    add(path);
  }
  for (const path of paths) add(path);
  let complete = true, next = 0;
  async function copy() {
    while (next < pending.length) {
      const url = pending[next++];
      try {
        if (store.writing.has(url)) await store.writing.get(url);
        const cached = store.files.has(url);
        const scan = (url.endsWith('.js') || url.endsWith('.css')) && (!cached || good !== release);
        // Avoid walking every source file again on normal repeat visits.
        if (cached && !scan) continue;
        const response = cached ? await store.cache.match(url) : await fetch(url, {...clean, cache:'force-cache'});
        if (!response) { complete = false; continue; }
        const content = scan && !cached ? response.clone() : response;
        if (!cached && !await saveAsset(store, url, response)) { complete = false; continue; }
        if (scan) followImports(url, await content.text(), imports, add);
      } catch { complete = false; }
    }
  }
  await Promise.all([copy(),copy(),copy()]);
  if (!complete) return;
  await index.put(home, shell);
  client.postMessage({type:'world-stored-v1', release});
}

self.addEventListener('message', event => {
  const data = event.data, client = event.source;
  if (data?.type !== 'world-played-v1' || client?.type !== 'window' ||
      !client.url.startsWith(home) || !/^\/r\/[a-f0-9]{24}$/.test(data.release) ||
      !Array.isArray(data.paths) || data.paths.length > maxFiles) return;
  queue = queue.catch(ignore).then(() => keepPlayed(data, client));
  event.waitUntil(queue.catch(ignore));
});
