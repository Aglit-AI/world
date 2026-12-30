// Look-tests that need several game states in one picture. const K = await import('/src/characters/tools/checks.js?v=1'); K.run('moments')  -> K.state
// folk(list, cols, { hour }) draws villagers: list of [npcId, turn, distance, look height, crop]
import { getSkin } from '../vrmhero.js';
import { heightAt } from '../../core.js';
const G = window.__game, D = window.__dbg; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let o, c, i, cols, cw, ch;
export function start(n, k, w = 400, h = 300) { cols = k; cw = w; ch = h; i = 0; o = document.getElementById('integ'); if (o) o.remove(); o = document.createElement('canvas'); o.id = 'integ'; o.width = k * w; o.height = Math.ceil(n / k) * h; c = o.getContext('2d'); }
export function shot(crop = 1) { const cv = G.three.canvas, W = cv.width, H = cv.height, q = Math.min(W / cw, H / ch) * crop; c.drawImage(cv, (W - cw * q) / 2, (H - ch * q) / 2, cw * q, ch * q, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); i++; }
export function show() { const k = Math.min(innerWidth / o.width, innerHeight / o.height); o.style.cssText = `position:fixed;left:0;top:0;z-index:99999;width:${o.width * k}px!important;height:${o.height * k}px!important;max-width:none;max-height:none`; document.body.appendChild(o); }
export const state = { job: '', info: {} };
export function run(name, ...a) { state.job = 'running'; state.info = {}; jobs[name](...a).then(() => { state.job = 'ok'; }, (e) => { state.job = String(e.stack); }); return 1; }
const folkReady = async (n) => { for (let q = 0; q < 200 && !(n.humanoid && n.humanoid.skin); q++) { await wait(50); D.step(1); } };
export const jobs = {
  async folk(list, k, op = {}) {
    start(list.length, k, op.cw || 320, op.ch || 450); let last = ''; const cam = G.three.camera;
    for (const s of list) {
      const n = G.npcs.find((x) => x.id === s[0]); if (last !== s[0]) { last = s[0]; D.tp(n.x + Math.sin(n.yaw) * 3.2, n.z + Math.cos(n.yaw) * 3.2, n.yaw + Math.PI); if (op.hour !== undefined) D.time(op.hour); D.step(5); await folkReady(n); D.step(70); }
      const root = getSkin(G.player.heroId).group, h = n.humanoid, d = s[2] || 2.6, hy = s[3] || 0.95, was = cam.updateMatrixWorld;
      cam.updateMatrixWorld = function (x) { const a = h.root.rotation.y + s[1], p = h.root.position; root.visible = false; this.position.set(p.x + Math.sin(a) * d, p.y + hy + 0.12, p.z + Math.cos(a) * d); this.lookAt(p.x, p.y + hy - 0.03, p.z); return was.call(this, x); };
      try { D.step(12); shot(s[4] || 0.8); } finally { delete cam.updateMatrixWorld; root.visible = true; }
    }
    show();
  },
  async moments() {
    const I = window.I, dr = window.dr, info = state.info, P = G.player; start(8, 4);
    const n = G.npcs[0]; D.time(10); I.hero('niv'); D.tp(n.x + Math.sin(n.yaw) * 2.2, n.z + Math.cos(n.yaw) * 2.2, n.yaw + Math.PI); D.step(20); await folkReady(n); D.step(40); dr.tap('KeyF'); D.step(90); info.dialogue = G.mode; shot();
    for (let q = 0; q < 40 && G.mode !== 'play'; q++) { dr.tap(q % 2 ? 'KeyF' : 'Digit3'); D.step(12); } info.after = G.mode; info.quest = JSON.stringify(G.quests.active); await wait(30);
    for (const id of ['maren', 'niv']) { I.place({ at: 'square', hour: 11, hero: id }); P.pos.y += 40; P.vel.y = -3; D.step(25); dr.key('Space', true); D.step(20); dr.key('Space', false); D.step(25); I.view(2.4, 4.2, 0.1, 8); info[id] = P.state; shot(0.8); await wait(30); }
    I.place({ at: 'square', hour: 10, hero: 'sorrel' }); const HL = await import('../look/herolight.js'); let best = null;
    for (let a = 0; a < 360 && !best; a += 10) for (const r of [12, 18, 24, 30, 38]) { const x = -9 + Math.cos(a / 57.3) * r, z = 311 + Math.sin(a / 57.3) * r, s = HL.inShade(x, heightAt(x, z) + 1, z); if (s > 0.8) { best = [Math.round(x), Math.round(z), s]; break; } }
    info.spot = best; if (best) { D.tp(best[0], best[1], 0); D.time(10); D.step(60); I.view(2.6, 3.2, 0.1, 20); info.shade = getSkin('sorrel').light.shade; shot(0.8); } await wait(30);
    I.place({ at: 'square', hour: 14, hero: 'maren' }); I.view(2.7, 2.2, 0.45, 30); shot();
    I.place({ at: 'square', hour: 14, hero: 'tock' }); I.view(0, 5.2, 0.2, 30); shot(); await wait(30);
    I.place({ at: 'square', hour: 19.6, hero: 'sorrel' }); I.view(2.6, 3.4, 0.1, 30); shot(); I.place({ at: 'square', hour: 5.6, hero: 'niv' }); I.view(2.6, 3.4, 0.1, 30); shot(); show();
  },
};
