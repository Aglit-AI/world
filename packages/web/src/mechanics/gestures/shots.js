// Pictures of every movement in the real game, for looking at (from the console: S = await import('/src/mechanics/gestures/shots.js')).
//   S.start()                                begins a game of its own, interface hidden
//   S.at(x, z, hour)                         the hero there
//   S.show(S.sheet([[id, seconds, view, zoom, high]…]))   one real frame per cell: view front, side, q or an angle
//   S.measure()                              hands that miss, wrists forced too far, hands inside head or chest
import * as THREE from 'three';
import { act, stop, playing } from './index.js';
import { MOVES } from './moves.js';
const G = window.__game, D = window.__dbg, VIEW = { front: 0, q: 0.6, side: Math.PI / 2, back: Math.PI, ql: -0.7, sr: -Math.PI / 2 };
export const errors = [];
const ce = console.error; console.error = (...a) => { errors.push(a.map((x) => String((x && x.stack) || x)).join(' ').slice(0, 500)); ce.apply(console, a); };
export function start() {
  const st = document.createElement('style'); st.textContent = '#ui-root,#boot-screen{display:none!important}'; document.head.appendChild(st);
  window.__core.emit('ui:newGame', {}); D.unlockAll(); D.step(5); G.mode = 'play'; return G.mode;
}
export function at(x, z, hour = 11, weather = 'clear') { D.tp(x, z, 0); D.time(hour); G.env.weather = weather; G.env.weatherT = 500; D.step(20); return G.player.pos.y; }
/** One frame of `who` from close by, without the interface. */
export function frame(h, view = 'q', zoom = 1, high = 0.5) {
  const c = G.three.camera, a = h.root.rotation.y + (VIEW[view] === undefined ? +view : VIEW[view]), tall = h.height * h.root.scale.y, d = tall * 2.6 / zoom, p = h.root.position, y = p.y + tall * high;
  const keep = [c.position.clone(), c.quaternion.clone(), c.fov, c.aspect]; c.position.set(p.x + Math.sin(a) * d, y + 0.12 * d, p.z + Math.cos(a) * d); c.fov = 28; c.lookAt(p.x, y, p.z); c.updateProjectionMatrix(); c.updateMatrixWorld();
  G.three.renderer.render(G.three.scene, c); const out = G.three.renderer.domElement;
  return { out, back() { c.position.copy(keep[0]); c.quaternion.copy(keep[1]); c.fov = keep[2]; c.updateProjectionMatrix(); c.updateMatrixWorld(); } };
}
export function draw(ctx, h, x, y, w, t, label, view, zoom, high) {
  const f = frame(h, view, zoom, high), W = f.out.width, H = f.out.height, k = Math.min(W, H * w / t); ctx.drawImage(f.out, (W - k) / 2, (H - k * t / w) / 2, k, k * t / w, x, y, w, t); f.back();
  ctx.fillStyle = '#0f0d1acc'; ctx.fillRect(x, y + t - 20, w, 20); ctx.fillStyle = '#f4efe4'; ctx.font = '14px sans-serif'; ctx.fillText(label, x + 6, y + t - 6);
}
export function canvas(n, cols, w, t) { const c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(n / cols) * t; return c; }
const ready = (h) => { G.three.renderer.setRenderTarget(null); if (h.gest) { stop(h, true); for (let n = 0; n < 14; n++) h.update(1 / 60, 0); } h.setAnim('idle'); };
export function pose(h, id, secs, o = {}) { ready(h); act(h, id, { quiet: true, dur: 99, ...o }); const n = Math.round(secs * 30); for (let k = 0; k < n; k++) h.update(1 / 30, 0); h.root.updateMatrixWorld(true); }
export function sheet(cells, cols = 6, w = 200, t = 250, h = G.player.hum) {
  const c = canvas(cells.length, cols, w, t), x = c.getContext('2d');
  cells.forEach(([id, secs, view = 'q', zoom = 1.25, high], i) => { pose(h, id, secs); draw(x, h, (i % cols) * w, Math.floor(i / cols) * t, w, t, MOVES[id].name, view, zoom, high); });
  ready(h); return c;
}
/** Lays a sheet over the game, to be looked at. show(null) takes it away. */
export function show(c) {
  let d = document.getElementById('gesture-sheet'); if (!c) { if (d) d.remove(); return; }
  if (!d) { d = document.createElement('div'); d.id = 'gesture-sheet'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#222'; document.body.append(d); }
  const k = Math.min(innerWidth / c.width, innerHeight / c.height); c.style.cssText = `display:block;width:${c.width * k}px;height:${c.height * k}px`; d.replaceChildren(c);
}
const LHA = 9, RHA = 13, TIPS = ['Index', 'Middle', 'Little', 'Thumb'];
/** For each movement: cm each hand misses its place (left/right), degrees its wrist is asked for too much, cm a hand is inside the head, inside the chest. */
export function measure(ids = Object.keys(MOVES), h = G.player.hum, steps = 24) {
  const sk = h.skin, out = {}, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), hip = new THREE.Vector3(), up = new THREE.Vector3(), c = {}, B = sk.bones, u = h.height / 1.6, f = (x) => Math.round(x * 10) / 10;
  for (const id of ids) {
    const m = MOVES[id]; if (m.two) continue; const R = { miss: [0, 0], wrist: [0, 0], head: 0, chest: 0 }, secs = m.dur ? m.dur - m.out : 7; pose(h, id, m.in + 0.05); if (!h.gest) { out[id] = 'did not start'; continue; }
    h.gest.log = (n, at, palm, got) => { const i = n === 'L' ? LHA : RHA, k = n === 'L' ? 0 : 1; v.copy(palm).applyQuaternion(sk.wq[i]).add(sk.wp[i]); R.miss[k] = Math.max(R.miss[k], v.distanceTo(at) * sk.scale * 100); R.wrist[k] = Math.max(R.wrist[k], Math.max(Math.abs(got.short), Math.abs(got.over)) * 57.3); };
    for (let i = 0; i < steps && h.gest; i++) {
      h.update((secs - m.in) / steps, 0); h.root.updateMatrixWorld(true); h.headPos(c); a.set(c.x, c.y, c.z); B.hips.getWorldPosition(hip); (B.upperChest || B.chest).getWorldPosition(up).sub(hip);
      for (const s of ['left', 'right']) for (const n of [s + 'Hand', ...TIPS.map((t) => s + t + 'Distal')]) { if (!B[n]) continue; B[n].getWorldPosition(v); R.head = Math.max(R.head, (0.088 * u - v.distanceTo(a)) * 100); b.copy(v).sub(hip); const t = Math.max(0, Math.min(1, b.dot(up) / up.lengthSq())); R.chest = Math.max(R.chest, (0.075 * u - b.addScaledVector(up, -t).length()) * 100); }
    }
    out[id] = [R.miss.map(f).join('/'), R.wrist.map(Math.round).join('/'), f(R.head), f(R.chest)].join('  ');
  }
  ready(h); return out;
}
export { act, stop, playing, MOVES };
