// =============================================================================
// trapping/first.js - the first hunt (TRAPPING.md): a hunter's stake west of the village with a loop hanging from it. Whoever walks up to it
// gets three pictures on the screen, a small foe to try them on, and a gift when all three are lit: lay, catch, hush.
// Everybody may do it in their own time; the stake itself is the same for all. Nothing is locked behind it.
// =============================================================================
import * as THREE from 'three';
import { G, on, grant, heightAt } from '../../../../core.js';
import { WEAPONS } from '../../content/data.js';
import { toonMat, outlineTree } from '../../../../rendering/toon.js';

const AT = { x: -66, z: 350 }, FOE = 'gloomkin_scrapper', GIFT = 'reedpoint', NEAR = 8, LEAVE = 60;
const L = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const STEPS = [
  { pic: '<g ' + L + '><ellipse cx="12" cy="15" rx="8.500" ry="4.500"/><path d="M12 3v6M9.300 6.600 12 9.400l2.700-2.800"/></g>', key: '4', text: 'Lay a snare' },
  { pic: '<g ' + L + '><ellipse cx="12" cy="17.500" rx="8" ry="3.500"/><circle cx="12" cy="9.500" r="5"/><path d="M9.800 8.800l1.200.9M14.200 8.800l-1.200.9M10.600 12h2.800M18.500 5c1 .8 1 2 .2 2.900"/></g>', key: '', text: 'Lead it in, wear it down' },
  { pic: '<g ' + L + '><path d="M3.500 14c0-4.600 3.700-7.500 8.500-7.500s8.500 2.900 8.500 7.500c0 2.800-3.500 4.500-8.500 4.500S3.500 16.800 3.500 14zM8 10.500l1.500 2M12 9.500v2.200M16 10.500l-1.500 2"/></g>', key: '4', text: 'Give it the bun' },
];
const CSS = `
.trp-first{position:absolute;left:16px;top:212px;transform:translateX(-14px);display:flex;flex-direction:column;gap:6px;z-index:20;pointer-events:none;opacity:0;transition:opacity .3s,transform .3s}.trp-first.on{opacity:1;transform:none}
.trp-first>div{display:flex;align-items:center;gap:9px;width:214px;box-sizing:border-box;padding:6px 10px;border-radius:12px 4px 12px 4px;background:rgba(24,18,44,.78);color:#fff8ea;font:600 16px/1.2 var(--f-body);opacity:.6;transition:opacity .25s,box-shadow .25s}
.trp-first svg{flex:none;width:34px;height:34px}.trp-first span{flex:1}.trp-first .at{opacity:1;box-shadow:0 0 0 3px #ffd36b}.trp-first .done{opacity:.95;box-shadow:0 0 0 2px #8fe0a0;color:#b9f2c4}
html.tc-on .trp-first kbd{display:none}@media (max-width:760px),(max-height:480px){.trp-first{top:134px;left:12px}.trp-first>div{display:none;width:auto;font-size:14px;padding:4px 9px}.trp-first .at{display:flex}}`;
let post = null, lamp = null, strip = null, on_ = false, slow = 0, foeT = 0, t = 0;
const flags = () => G.quests.flags, step = () => flags().firsthunt | 0;         // 0 not begun, 1..3 the picture that is next, 4 done

function build(scene) {
  const g = new THREE.Group(), wood = toonMat('#8a6242'), pale = toonMat('#d9b98a'), rope = toonMat('#8fb35a'), dark = toonMat('#4a3450'), cloth = toonMat('#e2694f');
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.setScalar(s); g.add(q); return q; };
  add(new THREE.CylinderGeometry(0.075, 0.1, 2.3, 8), wood, 0, 1.1, 0, 0, 0, 0.05); add(new THREE.ConeGeometry(0.1, 0.22, 8), wood, -0.06, 2.34, 0, 0, 0, 0.05);
  add(new THREE.CylinderGeometry(0.045, 0.055, 0.95, 7), wood, 0.36, 1.92, 0, 0, 0, -1.35);
  // the board: three small carvings, the same three as on the screen
  add(new THREE.BoxGeometry(1.15, 0.5, 0.07), pale, 0.02, 1.32, 0.1, 0, 0, 0.03); for (const s of [1, -1]) add(new THREE.BoxGeometry(0.06, 0.58, 0.09), wood, 0.02 + 0.58 * s, 1.32 + 0.017 * s, 0.1, 0, 0, 0.03);
  add(new THREE.TorusGeometry(0.11, 0.02, 6, 18), dark, -0.34, 1.31, 0.15); add(new THREE.SphereGeometry(0.1, 12, 8), dark, 0.02, 1.33, 0.13, 0, 0, 0, 1); add(new THREE.TorusGeometry(0.14, 0.014, 6, 18), dark, 0.02, 1.25, 0.15, 1.2);
  add(new THREE.SphereGeometry(0.11, 12, 6, 0, 6.283, 0, 1.571), dark, 0.38, 1.29, 0.13);
  // a loop hanging from the arm, a scrap of cloth in the wind
  add(new THREE.TorusGeometry(0.24, 0.028, 7, 22), rope, 0.72, 1.52, 0, 0, 0.5, 0); add(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 6), rope, 0.72, 1.9, 0); add(new THREE.SphereGeometry(0.05, 8, 6), rope, 0.72, 1.77, 0);
  const flag = new THREE.Shape(); flag.moveTo(0, 0); flag.lineTo(0.5, -0.12); flag.lineTo(0.36, -0.2); flag.lineTo(0.46, -0.34); flag.lineTo(0, -0.26); add(new THREE.ExtrudeGeometry(flag, { depth: 0.012, bevelEnabled: false }), cloth, -0.06, 2.24, 0, 0, Math.PI - 0.3, 0);
  for (const [x, z, s] of [[-0.3, 0.2, 0.17], [0.26, -0.18, 0.21], [0.2, 0.28, 0.12]]) add(new THREE.DodecahedronGeometry(1, 0), toonMat('#a7a3a0'), x, 0.05, z, x, z, 0, s);
  lamp = add(new THREE.SphereGeometry(0.1, 12, 9), toonMat('#ffd98a', { emissive: '#ffb84a', emissiveIntensity: 0.9 }), -0.22, 1.98, 0.02); add(new THREE.CylinderGeometry(0.06, 0.09, 0.05, 8), dark, -0.22, 2.09, 0.02);
  g.position.set(AT.x, heightAt(AT.x, AT.z), AT.z); g.rotation.y = 0.9; g.scale.setScalar(1.15); outlineTree(g, 0.016); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
function draw() {
  const hud = document.querySelector('.L-hud'); if (!hud) return;
  if (!strip || !strip.isConnected) {
    strip = document.createElement('div'); strip.className = 'trp-first'; strip.setAttribute('role', 'status');
    for (const s of STEPS) { const d = document.createElement('div'); d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + s.pic + '</svg><span>' + s.text + '</span>' + (s.key ? '<kbd>' + s.key + '</kbd>' : ''); strip.append(d); }
    hud.append(strip);
  }
  const n = step(); [...strip.children].forEach((d, i) => { d.className = i + 1 < n ? 'done' : i + 1 === n ? 'at' : ''; }); strip.classList.toggle('on', on_);
}
function to(n) { if (step() >= n || step() === 0) return; flags().firsthunt = n; if (G.sys.audio && G.sys.audio.play) G.sys.audio.play('chime', { x: AT.x, z: AT.z, vol: 0.6, pitch: 1 + n * 0.12 }); draw(); }
/** Something small to try it on, if nobody is about: in a shared world the server puts it there. */
function foe() {
  const p = G.player.pos; if (G.enemies.some((e) => e.alive && !e._wild && (e.defId === FOE || e.aggro) && Math.hypot(e.x - p.x, e.z - p.z) < 22)) return;       // not a grazing animal, nor one that does not care
  const x = AT.x - 9, z = AT.z + 5, net = G.sys.net; if (net && net.live) net.link.send({ t: 'call', d: FOE, x, z }); else if (G.sys.enemies && G.sys.enemies.spawnAt) G.sys.enemies.spawnAt(FOE, x, z, 1);
}
export function update(dt) {
  t += dt; if (lamp) lamp.scale.setScalar(1 + 0.07 * Math.sin(t * 2.3));
  if ((slow -= dt) > 0 || !post || G.mode !== 'play') return; slow = 0.3;
  const n = step(), P = G.player, d = Math.hypot(P.pos.x - AT.x, P.pos.z - AT.z);
  if (!n && d < NEAR && P.state === 'ground') { flags().firsthunt = 1; on_ = true; if (G.sys.trapping) G.sys.trapping.choose('snare'); draw(); return; }
  const want = n > 0 && n < 4 && d < LEAVE; if (want !== on_ && !(n === 4)) { on_ = want; draw(); }
  if (n === 2 && on_ && performance.now() > foeT) { foeT = performance.now() + 9000; foe(); }
}
export function init() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); post = build(G.three.scene);
  on('trap:laid', () => to(2)); on('trap:caught', () => { if (step() === 2) to(3); });
  on('trap:hushed', (e) => {
    const n = step(); if (!e.mine || !n || n === 4) return; to(4);
    setTimeout(() => { on_ = false; draw(); grant(Object.hasOwn(WEAPONS, GIFT) ? 'weapon:' + GIFT : 'trap_net', 1, 'quest'); }, 2600);
  });
  on('game:start', () => { on_ = false; });
}
