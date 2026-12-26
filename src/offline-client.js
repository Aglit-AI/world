import { G, on } from './core.js';

// The worker cannot see the navigation and module graph that installed it.
// Record only paths in this release. Never send it search terms, external
// addresses, auth callbacks or game API requests.
let started = false;
export function registerOffline() {
  const release = new URL(import.meta.url).pathname.match(/^(\/r\/[a-f0-9]{24})\/src\/offline-client\.js$/)?.[1];
  const loopback = location.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (started || !release || (location.protocol !== 'https:' && !loopback)) return;
  let workers;
  try { workers = navigator.serviceWorker; } catch { return; }
  if (!workers) return;
  started = true;
  const seen = new Set();
  function remember(url) {
    if (seen.size >= 1200 || !url.startsWith(location.origin + release + '/')) return;
    const path = url.slice(location.origin.length);
    if (/^\/r\/[a-f0-9]{24}\/(src|assets)\/[\w./-]+\.(js|css|json|bin|vrm|glb|wasm|woff2|jpg|webp|png|svg)$/.test(path)) seen.add(path);
  }
  for (const el of document.querySelectorAll('link[rel=modulepreload],link[rel=stylesheet],link[rel=preload],script[type=module][src]')) {
    remember(el.href || el.src);
  }
  const collect = entries => {
    for (const entry of entries) {
      if (entry.responseStatus >= 400) continue;
      // Safari can expose no status for blocked imports. An optional reporting
      // file must never veto saving an otherwise playable offline release.
      if (!entry.responseStatus && entry.name.startsWith(location.origin + release + '/src/analytics/')) continue;
      remember(entry.name);
    }
  };
  // Browsers normally keep only the first 250 resource timings. Keep up
  // with imports requested while Play and the worker are both starting.
  let observer;
  try {
    collect(performance.getEntriesByType('resource'));
    observer = new PerformanceObserver(list => collect(list.getEntries()));
    observer.observe({type:'resource', buffered:true});
  } catch { /* Static preload links still cover the initial module graph. */ }

  let timer, active, sent = '', recorded = 0;
  function played() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!active || !['play','menu','dialogue','dead'].includes(G.mode)) return;
      const area = G.sys.real ? 'earth' : 'dream';
      if (sent === area) return;
      if (active.scriptURL !== location.origin + '/offline.js') return;
      recorded = seen.size;
      try {
        active.postMessage({type:'world-played-v1', release, area, paths:[...seen]});
        sent = area;
      } catch { sent = ''; }
    }, 1500);
  }
  Promise.resolve().then(() => workers.register('/offline.js', { scope:'/', updateViaCache:'none' }))
    .then(() => workers.ready)
    .then(reg => {
      active = reg.active;
      if (!active || active.scriptURL !== location.origin + '/offline.js') return observer?.disconnect();
      on('game:start', played);
      on('ui:fullWorld', played);
      window.addEventListener('online', () => { sent = ''; played(); });
      workers.addEventListener('controllerchange', () => {
        active = workers.controller;
        sent = '';
        played();
      });
      workers.addEventListener('message', e => {
        if (e.source === active && e.data?.type === 'world-stored-v1' && e.data.release === release) {
          document.documentElement.dataset.offlineReady = release;
          observer?.disconnect();
          // Some costumes and textures finish between the first snapshot
          // and the worker taking control. Catch that interval once.
          if (seen.size > recorded) { sent = ''; played(); }
          else seen.clear();
        }
      });
      if (G.mode !== 'title' && G.mode !== 'boot') played();
    }).catch(() => observer?.disconnect()); // Browser storage is optional, including in private tabs.
}
