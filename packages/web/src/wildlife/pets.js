import {abilities,landHop,inWater,canSummon} from '../pets/travel.js';
import { ledge } from '../pets/follow.js';
import { t } from '../i18n.js';
import { speciesName } from '../journal/fieldLabels.js';
// Only the lead follower supplies a passive bonus. Each active pet has its own
// lifetime on the wire, so reordering the journal cannot redirect an old hit.
import { G, C, on, emit, grant, heightAt, waterDepthAt, activeHeroId } from '../core.js';
import { cleanName } from '../pets/look.js';
import { HERO_IDS } from '../worlds/dwamptopia/content/data.js';
import { FARM as pen, nearFarm } from '../worlds/dwamptopia/creatures/wildlife/pasture.js';
import { animalPerk } from '../mechanics/mount/perks.js';
import { buildMount } from '../mechanics/mount/companion.js';
import { KIND } from '../worlds/dwamptopia/creatures/wildlife/kinds.js';
import { SEA } from './sea/index.js';
import { nativeType, nativePets } from './nativePets.js';

import { MAX_FOLLOWERS, RECRUITMENT_ENABLED } from '../worlds/dwamptopia/creatures/wildlife/rules.js';
export { MAX_FOLLOWERS };
export const MOST = 48;
export function limitFollowers(p) {
  // Keep a saved leader even when it is last in a large legacy collection.
  let slots = MAX_FOLLOWERS - (p.list[p.out] && !p.list[p.out].rest ? 1 : 0);
  p.list.forEach((q,i) => {
    if (q.rest || i===p.out || slots-- > 0) return;
    q.rest=true; q.farm=false;
  });
}
export const partyFull = () => list().filter(q=>!q.rest).length >= MAX_FOLLOWERS;
const SHOW = 60;
const walkers = new Map(), lives = new WeakMap();
const S = { x: 0, z: 0, hit: false }, B = { rest: 0, i: 0, sleep: false, walk: 0 };
let H = null, playing = false, inside = false, insideT = 0, told = '', tellT = 0;
let sequence = 0, revision = 0, frame = 0, lastHit = -Infinity, lastAction = -Infinity;
const toast = (text, kind = 'info') => emit('toast', { text, kind });
let nativeRigs;
const native = k => G.sys.real?.wildlife?.species(k) || nativeType(k);
function companionSpecies(k) {
  const kinds = !G.sys.real && G.sys.shapes?.KIND;
  const def = kinds && Object.hasOwn(kinds,k) && kinds[k];
  if (def && !def.npc && !def.boss) return def;
}
const known = k => typeof k === 'string' && (Object.hasOwn(KIND,k) || !!native(k) || !!companionSpecies(k));
export const species = k => KIND[k] || native(k) || companionSpecies(k);
function token(q) {
  if (!lives.has(q)) lives.set(q, ++sequence);
  return lives.get(q);
}
export function clean(raw) {
  // Preserve saved companions missing from this destination. Only known
  // species can be summoned, animated or shared with other players.
  const stored = k => known(k) || (G.sys.real && typeof k === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(k));
  const list = (Array.isArray(raw?.list) ? raw.list : []).filter(p => p && stored(p.k)).slice(0,MOST)
    .map(p => ({ k:p.k, nextEgg:Number.isFinite(p.nextEgg) ? p.nextEgg : 0, b:p.b && !nativeType(p.k) ? 1 : 0,
      rest:!!p.rest, farm:!!p.rest && p.farm!==false, hp:p.hp === 1 || p.hp === 2 ? p.hp : 3,
      n:cleanName(p.n,cleanName(species(p.k)?.name || 'Pet','Pet')) }));
  const out = Number.isInteger(raw?.out) && list[raw.out] && !list[raw.out].rest ? raw.out : list.findIndex(q => !q.rest);
  limitFollowers({list,out});
  return { list, out };
}
const mine = () => G.world.pets || (G.world.pets = { list: [], out: -1 });
function save() { revision++; emit('save:request', {}); emit('pets:changed', {}); }
export const list = () => mine().list;
export const outNow = () => mine().out;
export const full = () => mine().list.length >= MOST;
export function add(kind, baby) {
  if (!RECRUITMENT_ENABLED || !known(kind) || full()) return -1;
  const p = mine();
  const rest=partyFull() || G.world.stable?.shown || !G.sys.pet?.getLook().stay;
  p.list.push({ k:kind, nextEgg:Date.now()+90000, b:baby ? 1 : 0, n:cleanName(species(kind).name,'Pet'), rest, farm:false, hp:3 });
  const i=p.list.length-1;
  if (!rest) p.out=i;
  // A new native companion gets one portrait, even when it goes straight to storage.
  const animal = native(kind);
  if (rest || animal) {
    const name = animal ? speciesName(kind, animal.name) : p.list[i].n;
    const text = rest ? t('pets.stored', '{name} is in storage. Summon it from Pets.', { name })
      : t('pets.joined', '{name} joined your pets.', { name });
    const record = animal && { id: kind, kind: animal.def.kind, name: animal.name };
    emit('toast', { text, kind: rest ? 'info' : 'good', record });
  }
  save(); return i;
}
export function call(i) {
  const pick=mine().list[i];
  if(pick&&!canSummon(G,pick.k,species(pick.k)))return false;
  const p = mine(), q = p.list[i]; if (!q || !known(q.k)) return false;
  if (G.sys.pet?.companion()?.s.held) { toast(t('pets.slimeHeld', 'Set your slime down first.')); return false; }
  emit('pet:select',{kind:'wild',index:i});
  q.rest = false; q.farm = false; p.out = i; save(); return true;
}
function chooseLead(p) { p.out = p.list.findIndex(q => !q.rest); }
export function home(i = mine().out) {
  const p = mine(), q = p.list[i]; if (!q || q.rest) return false;
  q.rest = true; q.farm = false; fresh(q); lives.delete(q);
  if (p.out === i) chooseLead(p);
  save(); return true;
}
export function rename(i, name) { const q = mine().list[i]; if (!q) return ''; q.n = cleanName(name, species(q.k)?.name || 'Pet'); save(); return q.n; }
export function release(i) {
  const p = mine(), q = p.list[i]; if (!q) return false;
  fresh(q); p.list.splice(i, 1);
  if (p.out === i) chooseLead(p); else if (p.out > i) p.out--;
  save(); return true;
}
// Carry and petting require an animal rig, not a monster avatar.
export function visitFollowers(visit){
  if(!playing)return;
  for(const a of walkers.values()){
    if(a.local&&!a.local.rest&&!a.held&&a.frame===frame&&a.root?.visible)visit(a.root.position,a.local.n);
  }
}
export const mineNow = () => {
  const a = walkers.get(list()[outNow()]);
  return a?.fig ? a : null;
};
export function init(hooks) {
  H = hooks;
  on('pet:select',({kind,index})=>{
    list().forEach((q,i)=>{if(!q.rest && (kind!=='wild'||index!==i))home(i)});
  });
  nativeRigs = nativePets(H.scene);
  on('player:teleport', () => { for (const a of walkers.values()) a.x = NaN; });
  on('action:start', () => { lastAction = performance.now(); });
}
export function hurt(id, left) {
  if (!playing) return;
  const i = list().findIndex(q => !q.rest && lives.get(q) === id);
  const q = list()[i];
  if (!q || left >= q.hp || !Number.isInteger(left)) return;
  if (left > 0) {
    q.hp = left; save();
    toast(t('pets.hurt', '{name} · {left}/3 hearts left. Send home to protect this pet.', { name: q.n, left }), 'warn');
  } else {
    release(i); toast(t('pets.lost', '{name} has fallen and left your collection.', { name: q.n }), 'warn');
  }
  emit('pet:fallen',{});
}
export function hitPet(y, inside, ranged=false) {
  if (!playing || performance.now()-lastHit < 420) return false;
  const net=G.sys.net;
  for (const a of walkers.values()) {
    if (a.life == null || a.held || !a.root?.visible || Math.abs(y-a.y)>2) continue;
    const owner = a.local ? G.player.pos : net?.heroes?.get(a.owner)?.pos;
    if (!owner || Math.hypot(owner.x-a.x,owner.z-a.z)>9 || !inside(a.x,a.z,0.44)) continue;
    if (net?.live && !G.sys.real) net.wild('petstrike',{p:a.local ? net.you : a.owner,life:a.life,shot:ranged});
    else if (a.local) hurt(a.life,a.local.hp-1);
    lastHit=performance.now(); return true;
  }
  return false;
}
// Enemy shapes are simulated on the owner's client only. Hearts are shared
// with the room as ceilings; a stale roster cannot heal a friendly hit.
export function enemyHit(inside, single=false) {
  if (!playing) return false;
  const now = performance.now();
  let hit = false;
  for (const a of walkers.values()) {
    if (!a.local || !a.root?.visible || a.held || now < a.safeUntil || !inside(a)) continue;
    a.safeUntil = now + 1500;
    hurt(a.life, a.local.hp - 1); hit = true;
    if (single) break;
  }
  return hit;
}
export function start() { playing = true; G.world.pets = clean(G.world.pets);
  if(G.world.stable?.shown)list().forEach((q,i)=>{if(!q.rest)home(i)});
  else if(partyFull())G.sys.pet?.setLook({stay:true});
  told = ''; tellT = 0; lastAction = -Infinity; }
export function stop() { playing = false; for (const k of [...walkers.keys()]) fresh(k); nativeRigs?.flushPets(); }
function fresh(key) {
  const a = walkers.get(key);
  if (!a) return;
  if (a.model) a.model.dispose(); else a.root?.removeFromParent();
  walkers.delete(key);
}

function walk(a, p, yaw, dt, t, rank) {
  // Split the pack into trailing rows, with space on either side of the player.
  const row = Math.floor(rank/8), side = rank%2 ? -1 : 1;
  const angle = yaw + Math.PI + side*(.24+.42*Math.floor((rank%8)/2));
  const radius = 2.3 + row*1.15;
  let tx = p.x + Math.sin(angle)*radius, tz = p.z + Math.cos(angle)*radius;
  const roof=ledge(p.x,p.z,p)!==null;
  if(roof&&ledge(tx,tz,p)===null){tx=p.x;tz=p.z;}
  if (!(Math.hypot(p.x - a.x, p.z - a.z) < 40)) { a.x = tx; a.z = tz; a.vx = a.vz = 0; a.yaw = yaw; a.still = 0; a.flightY = null; }
  const d = Math.hypot(p.x - a.x, p.z - a.z), ax = tx - a.x, az = tz - a.z, l = Math.hypot(ax, az) || 1;
  const flies = animalPerk(a.k.id).lift && Number.isFinite(p.y);
  const want = flies && d > 6 ? 28 : d > 16 ? 14 : d > 8 ? 9 : l > 1.3 ? 5 : a.moving && l > 0.7 ? 2 : 0; a.moving = want > 0;
  const go = Math.min(want, l * 2.5), k = 1 - Math.exp(-dt * 5); a.vx += (ax / l * go - a.vx) * k; a.vz += (az / l * go - a.vz) * k;
  let x = a.x + a.vx * dt, z = a.z + a.vz * dt;
  if (!roof && a.dist < 30 && !(flies && a.y > heightAt(x,z)+2)) { S.hit = false; H.collide(x, z, 0.3 * a.k.size, S); x = S.x; z = S.z; }
  if(roof&&ledge(x,z,p)===null){x=tx;z=tz;a.vx=a.vz=0;}
  const v = dt > 0 ? Math.hypot(x - a.x, z - a.z) / dt : 0; a.x = x; a.z = z;
  const water=G.sys.real?.water, ground=heightAt(x,z);
  const column=water?.local(x,z)?water.contact(x,z,ground):undefined;
  a.swim=water?.local(x,z)?!!column&&(column.depth>.3||column.canSwim):waterDepthAt(x,z)>.3;
  a.y=a.swim?(column?.surface??C.SEA_LEVEL)-.1*a.k.size:ground;
  if(roof){a.swim=false;a.y=ledge(x,z,p)??p.y;}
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
  if (a.marine) a.root.position.y+=landHop(a,dt,v,a.swim);
  if (a.native) return;
  if (a.model) {
    if (a.hop > 0) { a.root.position.y += .3*Math.sin(Math.PI*a.hop/.55); a.hop -= dt; }
    a.model.tick(dt,{ riding:false, speed:v, vy:0, air:false, swim:a.swim });
    return;
  }
  H.animate(a, dt, v, B, t);
  if (flies && a.fig && a.k.gait !== 'flit') {
    const beat = 0.6 + Math.sin(t*12+a.ph)*0.55;
    for (let i=0; i<a.fig.wings.length; i++) a.fig.wings[i].rotation.z = (i ? -1 : 1)*beat;
  }
}
function one(key, q, p, yaw, dt, t, rank, owner) {
  const local = typeof key === 'object';
  let a = walkers.get(key);
  if (a && (a.k.id !== q.k || a.baby !== !!q.b)) { fresh(key); a = null; }
  if (!a) {
    const k = native(q.k);
    if (k) a = nativeRigs.follower(k);
    else if (Object.hasOwn(KIND,q.k)) a = H.figure(q.k,!!q.b);
    else {
      const model = buildMount({ form:q.k });
      H.scene.add(model.root);
      a = { model, root:model.root, k:{ id:q.k, size:1 }, baby:!!q.b };
    }
    const kind=species(q.k);
    a.marine=SEA.includes(kind)||abilities(q.k,kind).dive;
    walkers.set(key,a); a.x = NaN; a.vx = a.vz = a.still = a.elapsed = 0;
    a.local = local ? q : null; a.owner = owner?.slot;
    a.life = local ? token(q) : owner ? q.life : null;
  }
  a.frame = frame;
  if (a.held) return;
  const distance = Math.hypot(p.x-G.player.pos.x,p.z-G.player.pos.z);
  a.elapsed += dt;
  const low = rank > 4 || distance > 24 || (rank > 0 && !!owner);
  if (Number.isFinite(a.x) && low && a.elapsed < (distance > 24 ? 1/12 : 1/24)) return;
  a.host = owner ? owner.hero : HERO_IDS.indexOf(G.player.heroId);
  a.dist = distance;
  if (a.model) a.model.setDetail(low ? 1 : 0);
  else if (!a.native) { H.show(a); H.lod(a,low ? 1 : 0); }
  a.root.visible = true;
  walk(a,p,yaw,Math.min(.12,a.elapsed),t,rank);
  a.elapsed = 0;
}

// Stagger the group's attacks so a large collection never creates a burst
// of 48 hit reports in one frame. A trapped or neutral creature is left alone.
let attackT = 0, turn = 0;
function assist(dt) {
  if (G.mode !== 'play' || G.player.state === 'dead' || (attackT -= dt) > 0) return;
  attackT = .24;
  if (G.sys.net?.live && performance.now()-lastAction > 24000) return;
  const pos = G.player.pos;
  let target, best = 10;
  for (const e of G.enemies) {
    if (!e.alive || !e.aggro || e._wild || e._made || e.hidden || e.removed || e._dying || e.invuln || e.state === 'return') continue;
    const d = Math.hypot(e.x-pos.x,e.z-pos.z) - (e.radius || .4);
    if (d >= best || Math.abs(e.y-pos.y)>5 || G.sys.trapping?.holdOf?.(e)) continue;
    best = d; target = e;
  }
  if (!target) return;
  const active = list().filter(q => !q.rest);
  for (let i=0; i<active.length; i++) {
    const q = active[turn++ % active.length], a = walkers.get(q);
    if (!a?.root?.visible || a.held || Math.hypot(a.x-target.x,a.z-target.z) > 16+(target.radius || 0)) continue;
    attackT = Math.max(.55, 2.4/active.length);
    a.hop = .55;
    const y = target.y + Math.min(2, (target.height || 1)*.5);
    G.sys.fx?.spawn('chain',{x:a.x,y:a.y+.65,z:a.z,tx:target.x,ty:y,tz:target.z,element:'lumen',dur:.2});
    G.sys.combat.damageEnemy(target,{heroId:activeHeroId(),amount:q.b ? 6 : 12,kind:'proc',element:'none',noAura:true,ox:a.x,oz:a.z,y});
    break;
  }
}
export function update(dt,t) {
  if (!playing || !G.world) return;
  if ((insideT -= dt) <= 0) { insideT = .5; inside = !!G.sys.temples?.info?.().inside; }
  const m = mine(), selected = m.list[m.out], lead = selected && known(selected.k) ? selected : m.list.find(q => !q.rest && known(q.k)), P = G.player, off = inside || G.env?.indoors;
  const net = G.sys.net, live = !!(net?.live && net.heroes);
  frame++;
  if (!off) {
    let rank = 0;
    const wet=inWater(G),allowed=q=>!wet||canSummon(G,q.k,species(q.k));
    if (lead&&allowed(lead)) one(lead,lead,P.pos,P.yaw,dt,t,rank++);
    for (const q of m.list) if (q !== lead && !q.rest && known(q.k) && allowed(q)) one(q,q,P.pos,P.yaw,dt,t,rank++);
    if (rank) assist(dt);
    // Keep every local follower and each nearby player's leader. Limit extra
    // remote rigs in crowded rooms, and avoid animating a whole pack at distance.
    let extraBudget = G.settings?.quality === 'low' ? 3 : 8;
    if (live) for (const f of net.heroes.all()) {
      if (!f.visible || !f.pt) continue;
      const d = Math.hypot(f.pos.x-P.pos.x,f.pos.z-P.pos.z);
      if (d > SHOW) continue;
      const show = (q,i) => { if (known(q.k)) one(f.slot+':'+q.life,q,f.pos,f.yaw,dt,t,i,f); };
      show(f.pt,0);
      const extra = f.pt.pack;
      if (extra && d < 28) for (let i=0; extraBudget>0 && i<extra.length && i<MAX_FOLLOWERS-1 && (d<12 || i<1); i++) {
        show(extra[i],i+1); extraBudget--;
      }
    }
    graze(m,dt,t,off);
  }
  for (const [key,a] of walkers) {
    if (a.frame !== frame) fresh(key);
    else if (a.native) nativeRigs.drawPet(a);
  }
  nativeRigs.flushPets();
  tellT -= dt;
  if (!live) { told=''; return; }
  const now = net.room+':'+net.you+':'+revision;
  if (now === told || tellT > 0 || !net.wild) return;
  const card = q => ({k:q.k,b:q.b,life:token(q),hp:q.hp});
  const msg = lead ? {...card(lead),pack:m.list.filter(q=>!q.rest && q!==lead && known(q.k)).map(card)} : {};
  tellT = 2.1;
  if (net.wild('wpet',msg)) told = now;
}

// Four display pens use the regular wildlife rig. The rest of the herd stays in the journal.
const goal = { x:0, z:0 };
export function pasture(i) {
  const p = mine(), a = p.list[i];
  if (!a) return;
  a.rest = a.farm = true;
  fresh(a); lives.delete(a);
  if(p.out===i)chooseLead(p);
  p.list.splice(i, 1);
  if (p.out >= 0 && p.out < i) p.out++;
  p.list.unshift(a);
  save();
}
export function harvest(i) {
  const q = mine().list[i];
  if (!q || !KIND[q.k]?.lays || q.b || !q.rest || q.nextEgg > Date.now()) return;
  q.nextEgg = Date.now() + 180000;
  grant('item:wild_egg', 1, 'farm');
  save();
}
function graze(m, dt, t, off) {
  let n = 0, personal = 0;
  if (!off && nearFarm(G.player.pos)) {
    const shared = G.sys.build?.pasture?.(), list = shared || (G.sys.net?.live ? null : m.list);
    for (let i=0; list && i<list.length && n<4; i++) {
      if (!shared && !list[i].farm) continue;
      const q = list[i], phase = t*.27 + n*1.5;
      goal.x = pen.x + (n%2)*4 + Math.cos(phase)*1.3;
      goal.z = pen.z + Math.floor(n/2)*4 + Math.sin(phase);
      one('pen'+n, q, goal, phase, dt, t, 0);
      n++;
    }
    // Shared pens display the village herd. Never overwrite them with a
    // private pet or a local species. Use the next strip of grass instead.
    if(list!==m.list)for(const q of m.list){
      if(!q.farm)continue;
      const phase=t*.27 + personal*1.5;
      goal.x=pen.x+personal*2.65-1.5+Math.cos(phase)*.66;
      goal.z=pen.z-3.1+Math.sin(phase)*.74;
      one('home'+personal,q,goal,phase,dt,t,0);
      if(++personal===4)break;
    }
  }
  for (;n<4;n++) if (walkers.has('pen'+n)) fresh('pen'+n);
}
