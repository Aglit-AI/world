// Reload with every module fetched again, whatever the server caches: import('/src/anime/tools/reload.js?' + Date.now())
const seen = new Set();
async function crawl(u) {
  if (seen.has(u)) return; seen.add(u); const r = await fetch(u, { cache: "reload" }), t = r.ok ? await r.text() : ""; if (!u.endsWith('.js')) return;
  const ps = []; for (const m of t.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) ps.push(crawl(new URL(m[1], new URL(u, location.href)).pathname)); await Promise.all(ps);
}
for (const u of ['/index.html', '/src/ui.css', '/src/main.js', '/src/anime/tools/integ.js', '/src/anime/tools/drive.js', '/src/anime/tools/shots.js', '/src/anime/villagers.js']) await crawl(u);
location.reload();
