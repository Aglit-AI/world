// Contact sheets of the heroes in the running game: const C = await import('/src/characters/tools/costume-game.js'); await C.start(); await C.sheet([...])
// Saving is switched off in this tab while it is in use.
const G = window.__game, D = window.__dbg;
export let DR = null; const IDS = ['sorrel', 'niv', 'tock', 'maren'], wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function start(hour = 10) {
  Storage.prototype.setItem = function () {}; Storage.prototype.removeItem = function () {};
  for (let i = 0; i < 600 && G.mode === 'boot'; i++) await wait(100);
  if (G.mode === 'title') { const b = [...document.querySelectorAll('button')], c = b.find((x) => /Continue/.test(x.innerText)) || b.find((x) => /New Game/.test(x.innerText)); c.click(); }
  for (let i = 0; i < 200 && G.mode !== 'play'; i++) { D.step(1); await wait(50); }
  DR = await import('/src/characters/tools/drive.js'); D.unlockAll(); D.time(hour); DR.step(20); return DR.state();
}
export async function go(id) { for (let t = 0; t < 12 && G.player.heroId !== id; t++) { DR.step(20); DR.tap('Digit' + (G.party.members.indexOf(id) + 1)); } for (let k = 0; k < 300 && !DR.skin(id); k++) { DR.step(1); await wait(40); } DR.step(20); }
export function view(dyaw, dist, pitch = 0.12, n = 30) { for (let k = 0; k < n; k++) { G.cam.yaw = G.player.yaw + dyaw; G.cam.dist = dist; G.cam.pitch = pitch; DR.step(1); } }
/** shots: [async () => { … step until the wanted frame is drawn }, crop] */
export async function sheet(shots, cols, cw = 255, ch = 530) {
  const cv = document.getElementById('game-canvas'); let o = document.getElementById('shotc'); if (!o) { o = document.createElement('canvas'); o.id = 'shotc'; document.body.appendChild(o); }
  o.width = cols * cw; o.height = Math.ceil(shots.length / cols) * ch; const c = o.getContext('2d'); let i = 0;
  for (const [f, crop = 0.7, cy = 0.5] of shots) { await f(); const w = cv.width, h = cv.height, s = Math.min(w / cw, h / ch) * crop; c.drawImage(cv, (w - cw * s) / 2, (h - ch * s) * cy, cw * s, ch * s, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); i++; }
  const k = Math.min(innerWidth / o.width, innerHeight / o.height); o.style.cssText = `position:fixed;left:0;top:0;z-index:99999;display:block;width:${o.width * k}px!important;height:${o.height * k}px!important;max-width:none`; return DR.log;
}
export const hide = () => { const o = document.getElementById('shotc'); if (o) o.remove(); };
export { IDS };
