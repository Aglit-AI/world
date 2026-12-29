// A failed reporting request must never reject the game's module graph.
// Exports are live bindings so a slow connection can still enable Settings.
const noop = () => {};
export let cityStats = { available: false };
export let stability = {
  exception: noop, graphicsLost: noop, clearCheckpoint: noop, saved: noop,
  pending: () => false, takeRecovery: () => null, titleReady: noop,
};
export function exception(...args) { stability.exception(...args); }
export function cityHeaders(){
  try{return cityStats.cityHeaders?.()||{}}catch{return {}}
}
export function visit(...args) { cityStats.visit?.(...args); }

if (typeof window !== 'undefined') {
  import('./analytics/cities.js').then(stats => { cityStats = stats; }).catch(() => {});
}
const diagnostics = typeof window === 'undefined' ? Promise.resolve() :
  import('./recovery/stability.js').then(reports => {
    reports.startDiagnostics();
    stability = reports;
  }).catch(() => {});

// Only an interrupted session needs the previous checkpoint before boot.
// Give it a bounded head start, even on connections that silently drop requests.
export async function prepareRecovery() {
  try {
    if (!sessionStorage.getItem('world.activeGame.v1')) return;
  } catch { return; }
  let timer;
  try {
    await Promise.race([diagnostics, new Promise(resolve => { timer = setTimeout(resolve, 1200); })]);
  } finally { clearTimeout(timer); }
}
