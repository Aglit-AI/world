// Aglitica: wildlife/pets.js
// Pets: wild animals that were fed until they stayed. One walks with you, the others wait at home. They are kept with the journey in
// G.world.pets { list: [{ k: kind, b: 1 for a baby, n: name }], out: which one is with you, or -1 }.
// In a shared world the others see yours (server/wilds.mjs: wpet), without its name. Summons take direct hits only. Barn animals are display copies.
import { G, C, on, emit, grant, heightAt, waterDepthAt } from '../core.js';
import { cleanName } from '../pet/look.js';
import { HERO_IDS } from '../data.js';
import { FARM as pen, nearFarm } from './pasture.js';
import { animalPerk } from '../mount/perks.js';
import { KIND } from './kinds.js';

export const MOST = 48;
const SHOW = 60;
const walkers = new Map();        // 'me' or a seat number -> the animal walking beside that player
const S = { x: 0, z: 0, hit: false }, B = { rest: 0, i: 0, sleep: false, walk: 0 };
let H = null, playing = false, inside = false, insideT = 0, told = '', tellT = 0;
const toast = (text, kind = 'info') => emit('toast', { text, kind });

/** Whatever a save holds becomes a list the game can use. */
export function clean(raw) {
  const list = (raw && Array.isArray(raw.list) ? raw.list : []).filter((p) => p && typeof p.k === 'string' && Object.hasOwn(KIND, p.k)).slice(0, MOST)
    .map((p) => ({ k: p.k, nextEgg: Number.isFinite(p.nextEgg) ? p.nextEgg : 0, b: p.b ? 1 : 0, n: cleanName(p.n, KIND[p.k].name) }));
  const out = raw && Number.isInteger(raw.out) && raw.out >= 0 && raw.out < list.length ? raw.out : -1;
  return { list, out };
}
const mine = () => G.world.pets || (G.world.pets = { list: [], out: -1 });
function save() { emit('save:request', {}); emit('pets:changed', {}); }
export const list = () => mine().list;
export const outNow = () => mine().out;
export const full = () => mine().list.length >= MOST;
export function add(kind, baby) { const p = mine(); if (full()) return -1; p.list.push({ k: kind, nextEgg: Date.now() + 90000, b: baby ? 1 : 0, n: KIND[kind].name }); p.out = p.list.length - 1; fresh('me'); save(); return p.out; }
export function call(i) { const p = mine(); if (!p.list[i]) return false; p.out = i; fresh('me'); save(); return true; }
export function home() { const p = mine(); if (p.out < 0) return false; const a = walkers.get('me'); if (a) H.hearts(a, 1); p.out = -1; fresh('me'); save(); return true; }
export function rename(i, name) { const q = mine().list[i]; if (!q) return ''; q.n = cleanName(name, KIND[q.k].name); save(); return q.n; }
export function release(i) { const p = mine(); if (!p.list[i]) return false; p.list.splice(i, 1); if (p.out === i) { p.out = -1; fresh('me'); } else if (p.out > i) p.out--; save(); return true; }
export const mineNow = () => walkers.get('me') || null;

/** hooks: { figure(kind, baby) -> animal, show(a), lod(a, n), animate(a, dt, v, b, t), hearts(a, n), collide(x, z, r, out) } */
export function init(hooks) {
  H = hooks;
  on('player:teleport', () => { const a = walkers.get('me'); if (a) a.x = NaN; });
}
// A summon is one life. Ignore late packets about an earlier pet, even of the same species.
let life=0, current=null, hp=3, lastHit=0;
function track() {
  const q=mine().list[mine().out] || null;
  if (q!==current) { current=q; life=(life+1)&0x7fffffff; hp=3; }
}
export function hurt(id, left) {
  track();
  if (!current || id!==life || left>=hp) return;
  hp=left;
  if (left>0) { toast(current.n+' · '+left+'/3 hearts left. Send home to protect this pet.', 'warn'); return; }
  const name=current.n;
  release(mine().out); emit('pet:fallen',{});
  toast(name+' has fallen and left your collection.', 'warn');
}
export function hitPet(y,inside,ranged=false) {
  if (!playing || performance.now()-lastHit<420) return false;
  const net=G.sys.net;
  for (const [key,a] of walkers) {
    if ((key!=='me' && typeof key!=='number') || !a.root?.visible || Math.abs(y-a.y)>2 || !inside(a.x,a.z,0.44)) continue;
    const owner=key==='me' ? G.player.pos : net?.heroes?.get(key)?.pos;
    if (!owner || Math.hypot(owner.x-a.x,owner.z-a.z)>7) continue;
    track();
    if (net?.live) {
      const id=key==='me' ? life : net.heroes.get(key)?.pt?.life;
      if (id==null) continue;
      net.wild('petstrike',{p:key==='me'?net.you:key,life:id,shot:ranged});
    } else if (key==='me') hurt(life,hp-1);
    lastHit=performance.now(); return true;
  }
  return false;
}
export function start() { playing = true; G.world.pets = clean(G.world.pets); told = ''; }
export function stop() { playing = false; for (const k of [...walkers.keys()]) fresh(k); }
/** Forget the figure; update() makes the right one again. */
function fresh(key) { const a = walkers.get(key); if (a) { if (a.root) a.root.removeFromParent(); walkers.delete(key); } }

function walk(a, p, yaw, dt, t) {
  const side = yaw + Math.PI / 2, tx = p.x + Math.sin(side) * 1.9 - Math.sin(yaw) * 0.9, tz = p.z + Math.cos(side) * 1.9 - Math.cos(yaw) * 0.9;
  if (!(Math.hypot(p.x - a.x, p.z - a.z) < 40)) { a.x = tx; a.z = tz; a.vx = a.vz = 0; a.yaw = yaw; a.still = 0; a.flightY = null; }
  const d = Math.hypot(p.x - a.x, p.z - a.z), ax = tx - a.x, az = tz - a.z, l = Math.hypot(ax, az) || 1;
  const flies = animalPerk(a.k.id).lift && Number.isFinite(p.y);
  const want = flies && d > 6 ? 28 : d > 16 ? 14 : d > 8 ? 9 : d > 3.6 ? 5 : d < 1 ? 1.5 : a.moving && l > 0.7 ? 2 : 0; a.moving = want > 0;
  const go = Math.min(want, l * 2.5), k = 1 - Math.exp(-dt * 5); a.vx += (ax / l * go - a.vx) * k; a.vz += (az / l * go - a.vz) * k;
  let x = a.x + a.vx * dt, z = a.z + a.vz * dt;
  if (a.dist < 30 && !(flies && a.y > heightAt(x,z)+2)) { S.hit = false; H.collide(x, z, 0.3 * a.k.size, S); x = S.x; z = S.z; }
  const v = dt > 0 ? Math.hypot(x - a.x, z - a.z) / dt : 0; a.x = x; a.z = z;
  const deep = waterDepthAt(x, z); a.swim = deep > 0.3; a.y = a.swim ? C.SEA_LEVEL - 0.1 * a.k.size : heightAt(x, z);
  if (flies) {
    const high = Math.max(a.y, p.y) + 0.9 + Math.sin(3*t + a.ph)*0.1;
    a.y = Math.max(a.y+0.35, (a.flightY ?? high) + (high-(a.flightY ?? high))*(1-Math.exp(-dt*9)));
    a.flightY = a.y;
    a.swim = false;
  }
  let to = v > 0.25 ? Math.atan2(a.vx, a.vz) : a.still > 1.5 ? Math.atan2(p.x - x, p.z - z) : a.yaw;
  to = Math.atan2(Math.sin(to - a.yaw), Math.cos(to - a.yaw)); a.yaw += to * (1 - Math.exp(-dt * (v > 0.25 ? 8 : 2)));
  a.still = v < 0.25 ? a.still + dt : 0;
  B.i = Math.floor(t / 7); B.rest = a.still > 1 ? t % 7 : 0; B.walk = v > 0.25 ? 1 : 0;
  a.root.position.set(x, a.y, z); a.root.rotation.set(0, a.yaw, 0);
  H.animate(a, dt, v, B, t);
  if (flies && a.fig && a.k.gait !== 'flit') {
    const beat = 0.6 + Math.sin(t*12+a.ph)*0.55;
    for (let i=0; i<a.fig.wings.length; i++) a.fig.wings[i].rotation.z = (i ? -1 : 1)*beat;
  }
}
function one(key, kind, baby, p, yaw, dt, t, ok) {
  let a = walkers.get(key);
  if (a && (a.k.id !== kind || a.baby !== !!baby)) { fresh(key); a = null; }
  if (!ok) { if (a && a.root) a.root.visible = false; if (a) a.x = NaN; return; }
  if (!a) { walkers.set(key, a = H.figure(kind, !!baby)); a.x = NaN; a.vx = a.vz = a.still = 0; a.dist = 0; }
  a.host = typeof key === 'string' ? HERO_IDS.indexOf(G.player.heroId) : G.sys.net.heroes.get(key).hero;            // whom a Fisheph imitates (sea/guise.js)
  H.show(a); a.root.visible = true;
  a.dist = Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z); H.lod(a, a.dist < 26 ? 0 : 1);
  walk(a, p, yaw, dt, t);
}
/** After everybody moved this frame. */
export function update(dt, t) {
  if (!playing || !G.world) return;
  if ((insideT -= dt) <= 0) { insideT = 0.5; const x = G.sys.temples; inside = !!(x && x.info && x.info().inside); }
  const m = mine(), q = m.list[m.out], P = G.player, off = inside || (G.env && G.env.indoors);
  track();
  graze(m, dt, t, off);
  if (q) one('me', q.k, q.b, P.pos, P.yaw, dt, t, !off); else fresh('me');
  const net = G.sys.net, live = !!(net && net.live && net.heroes);
  for (const [key] of walkers) if (typeof key === 'number' && !(live && net.heroes.get(key) && net.heroes.get(key).pt)) fresh(key);
  if (live) for (const f of net.heroes.all()) if (f.pt && Object.hasOwn(KIND, f.pt.k)) one(f.slot, f.pt.k, f.pt.b, f.pos, f.yaw, dt, t, f.visible && !off && Math.hypot(f.pos.x - P.pos.x, f.pos.z - P.pos.z) < SHOW);
  // tell the room when it changed, and once more in a new room
  tellT -= dt;
  if (!live) { told = ''; return; }
  const at = net.room + ':' + net.you + ':', now = at + (q ? q.k + q.b + life : '');
  if (now === told || tellT > 0 || !net.wild || (told === '' && !q)) return;
  tellT = 2.1; if (net.wild('wpet', q ? { k: q.k, b: q.b, life } : {})) told = now;
}

// Four display pens use the regular wildlife rig. The rest of the herd stays in the journal.
const goal = { x:0, z:0 };
export function pasture(i) {
  const p = mine(), a = p.list[i];
  if (!a || i === p.out) return;
  p.list.splice(i, 1);
  if (p.out >= 0 && p.out < i) p.out++;
  p.list.unshift(a);
  save();
}
export function harvest(i) {
  const q = mine().list[i];
  if (!q || !KIND[q.k]?.lays || q.b || mine().out === i || q.nextEgg > Date.now()) return;
  q.nextEgg = Date.now() + 180000;
  grant('item:wild_egg', 1, 'farm');
  save();
}
function graze(m, dt, t, off) {
  let n = 0;
  if (!off && nearFarm(G.player.pos)) {
    const shared = G.sys.build?.pasture?.(), list = shared || (G.sys.net?.live ? null : m.list);
    for (let i=0; list && i<list.length && n<4; i++) {
      if (!shared && i === m.out) continue;
      const q = list[i], phase = t*.27 + n*1.5;
      goal.x = pen.x + (n%2)*4 + Math.cos(phase)*1.3;
      goal.z = pen.z + Math.floor(n/2)*4 + Math.sin(phase);
      one('pen'+n, q.k, q.b, goal, phase, dt, t, true);
      n++;
    }
  }
  for (;n<4;n++) if (walkers.has('pen'+n)) fresh('pen'+n);
}
