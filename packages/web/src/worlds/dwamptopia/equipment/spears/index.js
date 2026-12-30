// =============================================================================
// spears/index.js - throwing a spear, seeing it stick, and pulling it back; the guarded poke; which spear is in whose hands (SPEARS.md).
// combat.js asks move(kind) before every attack. Everything that hurts goes through combat.js, so the server's limits hold for it.
// A thrown spear is one object with one owner: 'me' or another player's figure. It is drawn here, for everybody the same way.
// =============================================================================
import * as THREE from 'three';
import { G, on, heightAt, weaponByUid } from '../../../../core.js';
import { weaponTypeOf } from '../arms.js';
import { act as takeBody } from '../../../../characters/player.js';
import { outlineTree } from '../../../../rendering/toon.js';
import { ALT, FLIGHT, LOOKS } from './rules.js';
import { spearModel, dress } from './look.js';

const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _h = new THREE.Vector3();
const flying = new Map();                                   // owner -> { state, m, pos, vel, t, pr, foe, off, id, back }
let ask = null, scene = null, calling = false, wantT = 0;
const btns = [];

const active = () => G.player && G.player.heroId;
const mine = () => { const h = G.party.heroes[active()], w = h && weaponByUid(h.weapon); return w && LOOKS[w.id] ? w.id : 'reedpoint'; };
const armed = () => !!active() && weaponTypeOf(active()) === 'spear';
const body = (who) => (who === 'me' ? G.player.hum : who.shown);
export const away = (who = 'me') => flying.has(who);

/** combat.js: what this attack becomes, or null for the ordinary one. A spear that is out comes back first. */
export function move(kind) {
  if (!armed()) return null;
  const f = flying.get('me'), a = ask; ask = null;
  if (f) { if (kind === 'normal' || kind === 'charged') return f.state === 'back' ? null : ALT.pull; home('me'); return null; }
  if (a === 'throw' && kind === 'charged') return ALT.throw;
  if (kind === 'normal' && G.sys.defence && G.sys.defence.guarding && G.sys.defence.guarding()) return ALT.poke;
  return null;
}
/** The button: throws, or calls back. */
export function toss() {
  const P = G.player; if (G.sys.real || G.mode !== 'play' || !armed() || P.ride || P.seat || P.shape) return false;
  if (P.action || P.state === 'hitstun' || P.state === 'dash') { wantT = 0.8; return true; }       // in the middle of something: right after it
  wantT = 0; if (P.state !== 'ground') return false;
  if (!away()) ask = 'throw';
  const a = G.sys.combat.tryAction('charged'); ask = null; return !!a && a.dur > 0 && takeBody(a) !== false;
}

// ---- the spear on its way -------------------------------------------------------------------------------------------------------
function idOf(who) { if (who === 'me') return mine(); const l = who.look && who.look.get(who.hero); return l && LOOKS[l.weapon] ? l.weapon : 'reedpoint'; }
function ownerOf(pr) {
  let best = null, bd = 6.25; const see = (who, p) => { const d = (p.x - pr.x) ** 2 + (p.z - pr.z) ** 2 + (p.y + 1 - pr.y) ** 2; if (d < bd) { bd = d; best = who; } };
  if (pr.owner === 'hero') return 'me';
  const net = G.sys.net; if (net && net.live && net.heroes) for (const f of net.heroes.all()) if (f.shown) see(f, f.pos);
  return best;
}
function leave(pr) {
  if (!pr || pr.visual !== 'spear' || calling) return; const who = ownerOf(pr); if (!who) return; home(who);
  const id = idOf(who), h = body(who), m = spearModel(id, (h && h.k) || 1); outlineTree(m, 0.012); m.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(m);
  flying.set(who, { state: 'fly', m, id, pr, prId: pr.id, pos: new THREE.Vector3(pr.x, pr.y, pr.z), vel: new THREE.Vector3(pr.vx, pr.vy, pr.vz), t: 0, foe: null, off: new THREE.Vector3(), wob: 0, h });
  hide(h);
}
/** The figure that threw it has empty hands until it is back; whatever it holds by then is seen again. */
function hide(h) { if (h && h.weaponShown && h.setWeaponVisible) h.setWeaponVisible(false); }
const holds = (who, f) => { const h = body(who); return !!h && h === f.h && !!h.weapon && h.weapon.type === 'spear'; };
function home(who) {
  const f = flying.get(who); if (!f) return; flying.delete(who); if (f.back && f.back.id === f.backId) f.back.life = 0; scene.remove(f.m); f.m.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (f.h && f.h.setWeaponVisible) f.h.setWeaponVisible(true);
}
function stick(f, foe) {
  f.state = 'stuck'; f.t = 0; f.wob = 1; f.foe = foe || null; if (foe) f.off.set(f.pos.x - foe.x, f.pos.y - foe.y, f.pos.z - foe.z);
  if (G.sys.fx && G.sys.fx.spawn && !foe) G.sys.fx.spawn('dust', { x: f.pos.x, y: f.pos.y, z: f.pos.z });
}
function callBack(who) {
  const f = flying.get(who); if (!f || f.state === 'back') return; f.state = 'back'; f.t = 0; f.foe = null;
  if (who !== 'me') return; const d = hand('me').sub(f.pos), l = d.length() || 1;
  // what comes back hits what stands between: one shot that passes through everything, of the same strength for all
  calling = true; f.back = G.sys.combat.spawnProjectile({ owner: 'hero', heroId: active(), x: f.pos.x, y: f.pos.y, z: f.pos.z, dx: d.x / l, dy: d.y / l, dz: d.z / l, speed: FLIGHT.BACK, radius: 0.6, life: l / FLIGHT.BACK, pierce: 9,
    mult: FLIGHT.MULT, poise: FLIGHT.POISE, kind: 'charged', element: 'none', visual: 'spear' }); calling = false; if (f.back) f.backId = f.back.id;
}
function hand(who) { const h = body(who), p = who === 'me' ? G.player.pos : who.pos; if (h && h.handR && h.handR.getWorldPosition) return h.handR.getWorldPosition(_h); return _h.set(p.x, p.y + 1.1, p.z); }
function step(who, f, dt) {
  f.t += dt; const p = who === 'me' ? G.player.pos : who.pos;
  if (who !== 'me' && !who.shown) return home(who);
  if (f.state === 'fly') {
    const live = f.pr && f.pr.alive && f.pr.id === f.prId;
    if (live) { f.vel.set(f.pr.vx, f.pr.vy, f.pr.vz); f.pos.set(f.pr.x, f.pr.y, f.pr.z); }
    else {
      if (f.pr) { f.pr = null; let foe = null, bd = 1e9; for (const e of G.enemies) { if (!e.alive || e.removed) continue; const d = Math.hypot(e.x - f.pos.x, e.z - f.pos.z) - (e.radius || 0.5); if (d < 1.1 && d < bd && f.pos.y < e.y + (e.height || 1) + 0.6) { bd = d; foe = e; } } if (foe) return stick(f, foe); }
      f.vel.y -= 14 * dt; f.pos.addScaledVector(f.vel, dt);
    }
    const g = Math.max(heightAt(f.pos.x, f.pos.z), 0); if (f.pos.y <= g + 0.45 && !live) { f.pos.y = g + 0.45; if (f.vel.y > -6) f.vel.y = -0.45 * Math.hypot(f.vel.x, f.vel.z); stick(f); }
    if (f.t > 4) return home(who);
  } else if (f.state === 'stuck') {
    if (f.foe) { if (f.foe.alive && !f.foe.removed) f.pos.set(f.foe.x + f.off.x, f.foe.y + f.off.y, f.foe.z + f.off.z); else { f.foe = null; f.vel.set(0, -3, 0); f.pr = null; f.state = 'fly'; f.t = 0; } }
    if (who === 'me' && (f.t > FLIGHT.KEEP || f.pos.distanceTo(p) > FLIGHT.FAR)) return home(who);
    if (who !== 'me' && f.t > FLIGHT.KEEP + 3) return home(who);
  } else {
    const h = hand(who), l = _d.copy(h).sub(f.pos).length(), s = FLIGHT.BACK * dt; if (l <= s + 0.3 || f.t > 1.6) return home(who);
    f.vel.copy(_d); f.pos.addScaledVector(_d, s / l); f.m.position.copy(f.pos); f.m.quaternion.setFromUnitVectors(UP, _d.normalize().negate()); return undefined;      // the shaft first, into the hand
  }
  f.wob = Math.max(0, f.wob - dt * 1.8); _d.copy(f.vel).normalize(); if (f.wob) { _d.x += Math.sin(f.t * 55) * 0.09 * f.wob * f.wob; _d.normalize(); }
  f.m.quaternion.setFromUnitVectors(UP, _d); f.m.position.copy(f.pos).addScaledVector(_d, -1.1 * f.m.scale.x); return undefined;       // pos is where the point is
}

// ---- every frame ----------------------------------------------------------------------------------------------------------------
let wasId = null, dressT = 0;
export function update(dt) {
  if (wantT > 0 && (wantT -= dt) > 0 && !G.player.action && G.player.state === 'ground') toss();
  if (wasId !== active()) { wasId = active(); home('me'); }
  if (flying.has('me') && (!armed() || G.player.state === 'dead')) home('me');
  for (const [who, f] of flying) { if (!holds(who, f)) { home(who); continue; } step(who, f, dt); if (flying.has(who)) hide(f.h); }      // another weapon or another hero: it is home
  if ((dressT -= dt) < 0) { dressT = 0.25; look('me'); const net = G.sys.net; if (net && net.live && net.heroes) for (const f of net.heroes.all()) if (f.shown) look(f); buttons(); }
}
function look(who) { const h = body(who); if (h && h.weapon && h.weapon.type === 'spear') dress(h.weapon, idOf(who), h.k || 1, (m) => outlineTree(m, 0.012)); }
// the button: beside the trap button, and among the thumb buttons on a phone. It points out, or back while the spear is away
const PIC = ['M4 20 16 8M20.500 3.500l-2.200 6.200-4-4z', 'M20 4 8.500 15.500M3.500 20.500l2.200-6.200 4 4zM12.500 20c4.500-.500 7-3 7.500-7.500'].map((d) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>');
function button(cls, css) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'trp spr ' + cls; b.style.cssText = css; b.innerHTML = '<span class="p"></span><kbd>`</kbd>';
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!e.button) toss(); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); btns.push(b); return b;
}
function buttons() {
  const hud = document.querySelector('.L-hud'), br = hud && hud.querySelector('.hud-br'), tp = hud && hud.querySelector('.tc-pad'), have = armed(), out = away() ? 1 : 0;
  if (have && br && !br.querySelector('.spr')) br.prepend(button('', '')); if (have && tp && !tp.querySelector('.spr')) tp.append(button('tc-b', '--lx:338px;--ly:38px;--px:98px;--py:330px;--d:46px'));
  for (const b of btns) { b.style.display = have ? '' : 'none'; if (b.dataset.o !== String(out)) { b.dataset.o = out; b.querySelector('.p').innerHTML = PIC[out]; b.setAttribute('aria-label', out ? 'Pull the spear back' : 'Throw the spear'); b.title = b.getAttribute('aria-label') + ' (`)'; } }
}
/** Where my spear is, told with the call back so that others see it come from the same place. */
export const spot = () => { const f = flying.get('me'); return f ? [f.pos.x, f.pos.y, f.pos.z] : null; };
/** net/heroes.js: another player began a charged move; the call back brings theirs home from where they say it is. */
export function others(who, m) { const f = flying.get(who); if (m.i !== ALT.pull.i || !f) return; if (m.a) f.pos.set(m.a[0], m.a[1], m.a[2]); callBack(who); }
export const debug = () => [...flying].map(([w, f]) => ({ who: w === 'me' ? 'me' : 'other', state: f.state, x: +f.pos.x.toFixed(1), y: +f.pos.y.toFixed(1), z: +f.pos.z.toFixed(1), foe: f.foe ? f.foe.type : null }));

export function init() {
  scene = G.three.scene;
  on('proj:spawn', (e) => leave(e && e.proj)); on('game:start', () => { for (const w of [...flying.keys()]) home(w); });
  on('action:start', (ev) => { if (ev.kind === 'charged' && ev.index === ALT.pull.i) callBack('me'); });
  window.addEventListener('keydown', (e) => { const t = e.target; if (e.code !== 'Backquote' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable))) return; if (toss()) e.preventDefault(); });
}
