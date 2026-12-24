// Fishing (FISHING team, TEAMS.md): face water, press F to cast. When the float goes under,
// strike (attack or F). Then the fight is a rhythm: hold to reel while the fish rests, let go
// while it pulls, or the line snaps. Let it run too far and it is gone.
// The catch goes to the bag and the fish journal (J). Each player fishes alone; nothing is shared.
import * as THREE from 'three';
import { G, on, emit, C, heightAt, biomeAt, patchAt, grant } from '../core.js';
import { ITEMS } from '../data.js';
import { FISH, FISH_BY_ID, WATERS, pickFish, fishItem } from './fish.js';
import { makeSet, rodPose, showPose, LOOK, hold, letGo, elsewhere, handFish } from './gear.js';
import * as friends from './friends.js';
import * as share from '../wardrobe/share.js';

const CAST = 7, BITE_WIN = 1.0;
const NORMAL_CASTS = [CAST, CAST - 2, CAST + 2, CAST - 3.5];
const RIVER_CASTS = [...NORMAL_CASTS, 6, 8, 4, 3, 2.5, 2, 1.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10];
let scene = null, post = null, playing = false;
let set = null, bob = null;
let hud = null, hudName, hudBar, hudFill, hudHint, hudDist, book = null;
const S = { on: false, phase: '', t: 0, wait: 0, nib: 0, x: 0, y: 0, z: 0, water: '', fish: null, dist: 0, start: 0, tension: 0,
  pull: '', pullT: 0, fromX: 0, fromY: 0, fromZ: 0, size: 0, fHeld: false, atkWas: false };
const sound = (name, x, z, vol = 0.5) => { const a = G.sys.audio; if (a && a.play) a.play(name, { x, z, vol }); };
const toast = (text, icon) => emit('toast', { text, kind: 'info', icon });
const _fx = { x: 0, y: 0, z: 0, count: 8, color: '#e8f6ff', scale: 1 };
function puff(type, x, y, z, count = 8, scale = 1) { const f = G.sys.fx; if (!f || !f.spawn) return; _fx.x = x; _fx.y = y; _fx.z = z; _fx.count = count; _fx.scale = scale; f.spawn(type, _fx); }
const log = () => { const w = G.world; if (!w) return {}; if (!w.fishing || typeof w.fishing !== 'object') w.fishing = {}; return w.fishing; };

// ---------------------------------------------------------------- where the water is
/** Water surface height at (x,z), or null on dry land. Sea and lake water sits at sea level; shaped ponds at their own level. */
function waterAt(x, z) {
  if (G.sys.real) return G.sys.real.fishingWater(x, z);
  const h = heightAt(x, z);
  if (h < C.SEA_LEVEL - 0.25) return { y: C.SEA_LEVEL, depth: C.SEA_LEVEL - h };
  const sp = patchAt(x, z); if (sp !== null) { const d = sp.waterAt(x, z); if (d > 0.2) return { y: h + d, depth: d }; }
  return null;
}
/** What kind of water: decides which fish live there (fish.js). */
function waterKind(x, z, depth) {
  if (G.sys.real) return G.sys.real.fishingWater(x, z)?.kind || 'stream';
  if (Math.hypot(x + 165, z - 205) < 70) return 'lake';            // Mirror Lake
  if (depth > 4) return 'sea';
  const b = biomeAt(x, z);
  return b === 'marsh' ? 'fen' : b === 'badlands' ? 'hot' : b === 'peak' || b === 'crown' ? 'ice' : b === 'highlands' ? 'stream' : 'lake';
}
const _spot = { x: 0, y: 0, z: 0, depth: 0 };
/** The cast spot in front of the hero, or null when there is no water there. */
function castSpot() {
  const P = G.player, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  if (P.state === 'swim' || P.state === 'climb' || P.state === 'glide' || P.state === 'dead') return null;
  const under = waterAt(P.pos.x, P.pos.z);
  if (under && under.depth > 0.9 && P.pos.y <= under.y + .15) return null;
  // A narrow creek can fall entirely between the usual four cast distances.
  for (const d of G.sys.real ? RIVER_CASTS : NORMAL_CASTS) {
    const x = P.pos.x + s * d, z = P.pos.z + c * d, w = waterAt(x, z);
    if (w && w.depth > 0.5) { _spot.x = x; _spot.z = z; _spot.y = w.y; _spot.depth = w.depth; return _spot; }
  }
  return null;
}

// ---------------------------------------------------------------- the rod, line and float
function makeGear() { set = makeSet(scene); bob = set.bob; }
const _tip = new THREE.Vector3();
const THROW = 0.56;
function placeRod() {
  const bend = S.phase === 'fight' ? (S.pull === 'pull' ? 0.55 : 0.25) + Math.sin(S.t * 30) * (S.pull === 'pull' ? 0.04 : 0) : S.phase === 'cast' ? 0.2 + Math.max(0, 0.5 - S.t) * 2 : 0.55;
  _tip.copy(set.rod(G.player.pos, G.player.yaw, bend, G.player.hum));
}
const placeLine = () => set.line(S.phase === 'fight' ? 0.05 + (1 - S.tension) * 0.25 : S.phase === 'cast' ? 0.1 : 0.6);
/** Tell the others where the float is, or what came out of the water (wardrobe/share.js). */
function tell() {
  const n = S.on ? { cast: 1, wait: 1, bite: 2, fight: 3 }[S.phase] : held ? 4 : 0, r = (v) => Math.round(v * 5) / 5, P = G.player.pos;
  if (!n) share.put('f', 0); else if (n === 4) share.put('f', [4, r(P.x), r(P.y), r(P.z), held.id]);
  else share.put('f', n === 3 ? [3, r(bob.position.x), r(bob.position.y), r(bob.position.z), ''] : [n, r(S.x), Math.round(S.y * 100) / 100, r(S.z), '']);
}
// the catch, held up for a moment
let held = null;
function holdUp(id, cm) {
  const h = G.player.hum; dropCatch(); held = { id, cm, t: 0, h, arms: (p) => showPose(p) }; held.real = hold(h, 'catch', { things: [handFish(id, cm)] });
  if (h) { if (!held.real) h.heldArms = held.arms; if (h.setWeaponVisible) h.setWeaponVisible(false); }
}
function dropCatch() { if (!held) return; const h = held.h; if (h) { letGo(h); if (h.heldArms === held.arms) delete h.heldArms; if (h.setWeaponVisible) h.setWeaponVisible(true); } held = null; set.catch(''); }
function showGear(want) {
  set.show(want); if (want) dropCatch();
  const h = G.player.hum;
  if (want && h) { S.hum = h; grip(); if (h.setWeaponVisible) h.setWeaponVisible(false); }
  else if (S.hum) { letGo(S.hum); if (S.hum.heldArms === rodArms) delete S.hum.heldArms; if (S.hum.setWeaponVisible) S.hum.setWeaponVisible(true); S.hum = null; }
}
/** Hands on the rod for what is going on; the plain pose where the body cannot. */
function grip() {
  const h = S.hum; if (!h) return; const real = hold(h, S.phase === 'cast' ? 'cast' : S.phase === 'fight' ? 'reel' : 'fish', { rate: S.phase === 'fight' && !S.reeling ? 0.3 : 1, quiet: S.phase !== 'fight' });
  if (real) { if (h.heldArms === rodArms) delete h.heldArms; } else if (!h.heldArms) h.heldArms = rodArms;
}
function rodArms(p) { rodPose(p, S.phase === 'fight' && S.pull !== 'pull' && S.reeling ? Math.sin(S.t * 16) * 0.12 : 0); }

// ---------------------------------------------------------------- the screen
function makeHud() {
  const css = document.createElement('style');
  css.textContent = `
#fishHud{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(340px,80vw);box-sizing:border-box;padding:10px 18px;background:rgba(15,13,26,.78);border-top:2px solid #ffc83a;pointer-events:none;z-index:30;color:#f4efe4;text-shadow:0 1px 3px #000c;font-family:var(--f-body);text-align:center;display:none}
#fishHud .fn{font-family:var(--f-display);font-size:20px;letter-spacing:.02em}
#fishHud .fb{height:4px;background:#0007;margin:8px 0 6px;position:relative}
#fishHud .ff{position:absolute;left:0;top:0;bottom:0;width:0;background:#e9e2cf}
#fishHud .fb.hot .ff{background:#e0563c}
#fishHud .fh{font-size:15px;opacity:.92}
#fishHud .fd{font-size:13px;opacity:.7}
#fishHud.bite .fn{color:#ffd77a;font-size:28px}
#fishBook{position:fixed;inset:7vh 0 auto 0;margin:0 auto;box-sizing:border-box;width:min(720px,94vw);max-height:84vh;overflow:auto;background:rgba(15,13,26,.95);border-top:2px solid #ffc83a;z-index:60;color:#f1e9d8;font-family:var(--f-body);padding:20px 24px;display:none}
#fishBook h2{font-family:var(--f-display);font-weight:600;margin:0 0 4px;font-size:24px;color:#ffe2a0}
#fishBook .fj-sub{color:rgba(241,233,216,.75);font-size:14px;margin-bottom:14px}
#fishBook .fj-all{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:0 24px}
#fishBook .fj{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,226,160,.14)}
#fishBook .fj svg{width:52px;height:30px}
#fishBook .fj b{display:block;font-family:var(--f-display);font-size:16px;color:#ffe2a0}
#fishBook .fj small{display:block;font-size:13px;line-height:1.35;color:rgba(241,233,216,.82)}
#fishBook .fj.unk b{color:rgba(241,233,216,.7)}
#fishBook .fj-x{position:absolute;right:18px;top:18px;background:none;border:1px solid rgba(255,226,160,.4);color:#ffe2a0;font:600 14px var(--f-body);padding:8px 12px;cursor:pointer}
#fishBook .fj-x:focus-visible{outline:2px solid #ffc83a}`;
  document.head.appendChild(css);
  hud = document.createElement('div'); hud.id = 'fishHud';
  hud.innerHTML = '<div class="fn"></div><div class="fb"><div class="ff"></div></div><div class="fh"></div><div class="fd"></div>';
  document.body.appendChild(hud);
  [hudName, hudBar, hudHint, hudDist] = [hud.children[0], hud.children[1], hud.children[2], hud.children[3]]; hudFill = hudBar.firstChild;
  book = document.createElement('div'); book.id = 'fishBook'; document.body.appendChild(book);
  book.addEventListener('click', (e) => { if (e.target.classList.contains('fj-x')) openBook(false); });
}
const keyName = () => { const d = G.intent && G.intent.device; return d === 'touch' ? 'the attack button' : d === 'gamepad' ? 'X' : 'the mouse or F'; };
function hudShow(name, hint, bar, dist) {
  if (!hud) return;
  hud.style.display = 'block';
  hudName.textContent = name; hudHint.textContent = hint; hudDist.textContent = dist || '';
  hudBar.style.display = bar === null ? 'none' : 'block';
  if (bar !== null) { hudFill.style.width = Math.round(Math.min(1, bar) * 100) + '%'; hudBar.classList.toggle('hot', bar > 0.72); }
}
const hudHide = () => { if (hud) { hud.style.display = 'none'; hud.classList.remove('bite'); } };

/** The fish journal: every fish, caught or not, with where to look for the ones still missing. */
function hint(f) {
  const h = f.hours ? (f.hours[0] >= 18 || f.hours[0] < 4 ? 'at night' : f.hours[0] < 9 ? 'early' : 'by day') : '';
  const w = f.weather ? { rain: 'in rain', storm: 'in storms', mist: 'in the Glowmist', ashfall: 'when ash falls', snow: 'in snow', clear: '' }[f.weather[0]] || '' : '';
  return [WATERS[f.water[0]].name, h, w].filter(Boolean).join(', ');
}
function renderBook() {
  const L = log(), got = FISH.filter((f) => L[f.id]).length;
  const pic = (f) => { const c = L[f.id] ? LOOK[f.id] || LOOK.fish_combray : ['#3a3550', '#3a3550', '#3a3550'], w = Math.min(17, 11 * Math.sqrt((LOOK[f.id] || [0, 0, 0, 1])[3]) + 4), h = 90 / w; return `<svg viewBox="0 0 52 30" aria-hidden="true"><path d="M${28 - w} 15l-9-8 3 8-3 8z" fill="${c[2]}"/><path d="M28 ${15 - h}l-7-4-3 6z" fill="${c[2]}"/><ellipse cx="28" cy="15" rx="${w}" ry="${h}" fill="${c[0]}"/><path d="M${28 - w} 15a${w} ${h} 0 0 0 ${2 * w} 0q-${w} ${h * 0.7}-${2 * w} 0z" fill="${c[1]}"/>${L[f.id] ? `<circle cx="${28 + w * 0.62}" cy="13" r="1.7" fill="#241f3d"/>` : ''}</svg>`; };
  let html = `<button class="fj-x">Close · Esc</button><h2>Fish journal</h2><div class="fj-sub">${got} of ${FISH.length} caught. Stand at any water, face it and press F to cast.</div><div class="fj-all">`;
  for (const f of [...FISH].sort((a, b) => !!L[b.id] - !!L[a.id])) {
    const e = L[f.id];
    html += e ? `<div class="fj">${pic(f)}<div><b>${f.name}</b><small>${e.n} caught · biggest ${e.best} cm</small><small>${f.note}</small></div></div>`
      : `<div class="fj unk">${pic(f)}<div><b>Not caught yet</b><small>${hint(f)}</small></div></div>`;
  }
  html += '</div>';
  book.innerHTML = html;
}
let bookOpen = false;
export function openBook(want = !bookOpen) {
  if (!book) return;
  bookOpen = want; if (want) { renderBook(); if (document.pointerLockElement) document.exitPointerLock(); } G.uiHold = want;
  book.style.display = want ? 'block' : 'none';
}

// ---------------------------------------------------------------- the fishing itself
function start() {
  const sp = castSpot(); if (!sp || S.on) return false;
  if (G.sys.craft && !G.sys.craft.canFish()) return false;      // a rod is made, wears and breaks (src/craft/)
  const P = G.player;
  S.on = true; S.phase = 'cast'; S.t = 0; S.x = sp.x; S.y = sp.y; S.z = sp.z; S.water = waterKind(sp.x, sp.z, sp.depth);
  S.fish = null; S.tension = 0; S.reeling = false; S.atkWas = true;
  showGear(true); placeRod(); S.fromX = _tip.x; S.fromY = _tip.y; S.fromZ = _tip.z;
  bob.position.set(_tip.x, _tip.y, _tip.z);
  post.enabled = false;
  sound('swing', P.pos.x, P.pos.z, 0.35);
  return true;
}
function stop(text) {
  if (!S.on) return;
  S.on = false; S.phase = ''; showGear(false); hudHide(); if (post) post.enabled = false;
  if (text) toast(text, 'fish');
}
function newWait() { S.phase = 'wait'; S.t = 0; S.wait = 2.5 + Math.random() * 5.5; S.nib = 0.8 + Math.random() * 1.5; }
function bite() {
  S.fish = pickFish(S.water, (G.time && G.time.hours) || 12, (G.env && G.env.weather) || 'clear');
  if (!S.fish) { stop('Nothing lives in this water.'); return; }
  S.phase = 'bite'; S.t = 0;
  puff('splash', S.x, S.y, S.z, 10, 0.8); sound('splash', S.x, S.z, 0.5);
  if (hud) hud.classList.add('bite');
}
function hook() {
  const f = S.fish;
  S.phase = 'fight'; S.t = 0; S.start = S.dist = 7 + f.pull * 2.2; S.tension = 0.15;
  S.size = Math.round(f.size[0] + (f.size[1] - f.size[0]) * Math.pow(Math.random(), 1.6));
  S.pull = 'rest'; S.pullT = 0.6 + Math.random() * 0.8;
  if (hud) hud.classList.remove('bite');
  sound('strike', S.x, S.z, 0.3);
}
function caught() {
  const f = S.fish, P = G.player, L = log();
  if (!ITEMS[f.id]) ITEMS[f.id] = fishItem(f);
  const first = !L[f.id];
  const e = L[f.id] || (L[f.id] = { n: 0, best: 0, first: (G.time && G.time.day) || 0 });
  e.n++; const best = S.size > e.best; if (best) e.best = S.size;
  grant('item:' + f.id, 1, 'fishing');
  puff('splash', P.pos.x + Math.sin(P.yaw) * 1.2, S.y, P.pos.z + Math.cos(P.yaw) * 1.2, 14, 1.1);
  sound('item', P.pos.x, P.pos.z, 0.6);
  stop(null); holdUp(f.id, S.size);
  toast(first ? `New fish: ${f.name}, ${S.size} cm. It is in your fish journal.` : best ? `${f.name}, ${S.size} cm. Your biggest yet.` : `${f.name}, ${S.size} cm.`, 'fish');
  emit('fish:caught', { id: f.id, size: S.size, first });
  emit('save:request', {});
}

function step(dt) {
  const it = G.intent, P = G.player;
  S.t += dt;
  const down = !!(it.attackHeld || S.fHeld), press = !!(it.attack || it.interact) || (down && !S.atkWas);
  S.atkWas = down;
  if (P.state === 'swim' || P.state === 'dead' || G.mode !== 'play') { stop(S.phase === 'fight' ? 'The fish got away.' : null); return; }
  if (it.jump || it.cancel || it.drop || ((Math.abs(it.moveX || 0) + Math.abs(it.moveZ || 0)) > 0.5 && S.phase !== 'fight')) { stop(S.phase === 'fight' ? 'You let it go.' : null); return; }
  it.moveX = 0; it.moveZ = 0; it.attack = false; it.attackHeld = false; it.attackReleased = false; it.attackHeldT = 0;
  it.skill = false; it.ult = false; it.dash = false; it.interact = false; it.confirm = false; it.jump = false;
  // with a line out, F is for the line and nothing else that happens to be near
  post.enabled = true; post.x = P.pos.x; post.y = P.pos.y; post.z = P.pos.z; post.label = ''; post.prompt = S.phase === 'fight' ? 'Reel in' : S.phase === 'bite' ? 'Strike' : 'Pull in the line';
  if (elsewhere(S.hum)) { stop(S.phase === 'fight' ? 'You let it go.' : null); return; }         // a wave or a dance: the rod goes away
  grip(); placeRod();
  if (S.phase === 'cast') {
    const k = Math.min(1, Math.max(0, S.t - THROW) / 0.6);                                        // the float leaves when the rod comes forward
    if (k <= 0) { S.fromX = _tip.x; S.fromY = _tip.y; S.fromZ = _tip.z; }
    bob.position.set(S.fromX + (S.x - S.fromX) * k, S.fromY + (S.y - S.fromY) * k + Math.sin(k * Math.PI) * 2.2, S.fromZ + (S.z - S.fromZ) * k);
    if (k >= 1) { puff('splash', S.x, S.y, S.z, 5, 0.5); sound('splash', S.x, S.z, 0.2); newWait(); }
    hudHide();
  } else if (S.phase === 'wait') {
    let dip = 0;
    if (S.t > S.nib && S.t < S.nib + 0.25) dip = Math.sin((S.t - S.nib) / 0.25 * Math.PI) * 0.06;   // a nibble, not a bite
    else if (S.t > S.nib + 0.25) S.nib = S.t + 0.9 + Math.random() * 2;
    bob.position.set(S.x, S.y + Math.sin(S.t * 2.2) * 0.02 - dip, S.z);
    hudShow('', 'Wait for the float to go under.', null, G.intent.device === 'keyboard' || !G.intent.device ? 'J opens your fish journal' : '');
    if (press) { stop('Too soon. Nothing was biting yet.'); return; }
    if (S.t >= S.wait) bite();
  } else if (S.phase === 'bite') {
    bob.position.set(S.x + Math.sin(S.t * 40) * 0.03, S.y - 0.14, S.z);
    hudShow('Now!', `Strike with ${keyName()}.`, null, '');
    if (press) hook();
    else if (S.t > BITE_WIN) { stop('It took the bait and swam off.'); return; }
  } else if (S.phase === 'fight') fight(dt, down);
  placeLine();
}
function fight(dt, down) {
  const f = S.fish, p = f.pull;
  S.pullT -= dt;
  if (S.pullT <= 0) {
    if (S.pull === 'rest') { S.pull = 'warn'; S.pullT = 0.4; }
    else if (S.pull === 'warn') { S.pull = 'pull'; S.pullT = 0.6 + Math.random() * (0.5 + p * 0.25); puff('splash', bob.position.x, S.y, bob.position.z, 6, 0.6); sound('splash', bob.position.x, bob.position.z, 0.3); }
    else { S.pull = 'rest'; S.pullT = Math.max(0.6, 1.5 + Math.random() * 1.1 - p * 0.15); }
  }
  S.reeling = down;
  if (down) {
    S.dist -= (3.4 - p * 0.2) * dt;
    S.tension += (S.pull === 'pull' ? 1.0 + p * 0.28 : S.pull === 'warn' ? 0.35 : 0.1) * dt;
  } else {
    S.tension -= 0.85 * dt;
    S.dist += (S.pull === 'pull' ? 1.1 + p * 0.35 : 0.2) * dt;
  }
  S.tension = Math.max(0, S.tension);
  if (S.tension >= 1) { sound('shield:break', bob.position.x, bob.position.z, 0.3); stop('Snap. The line broke. Let go when it pulls.'); return; }
  if (S.dist > S.start + 5) { stop('It swam away. Reel in while it rests.'); return; }
  if (S.dist <= 0.6) { caught(); return; }
  // the float follows the fish in towards the hero
  const P = G.player, k = Math.max(0, S.dist) / S.start, sx = P.pos.x + (S.x - P.pos.x) * Math.min(1.4, k), sz = P.pos.z + (S.z - P.pos.z) * Math.min(1.4, k);
  const side = S.pull === 'pull' ? Math.sin(S.t * 3) * 0.8 : Math.sin(S.t * 1.3) * 0.25, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  const wx = sx + c * side, wz = sz - s * side, w = waterAt(wx, wz);
  bob.position.set(wx, (w ? w.y : S.y) - (S.pull === 'pull' ? 0.12 : 0.04), wz);
  const L = log(), name = L[f.id] ? f.name : 'Something on the line';
  const hint = S.pull === 'pull' ? 'It pulls. Let go!' : S.pull === 'warn' ? 'It is about to pull…' : `Hold ${keyName()} to reel in.`;
  hudShow(name, hint, S.tension, `${Math.max(0, S.dist).toFixed(1)} m`);
}

// ---------------------------------------------------------------- the frame (main.js calls this after carry input)
let checkT = 0;
export function input(dt) {
  if (!playing || !post) return;
  friends.update(dt, scene, (x, y, z) => { puff('splash', x, y, z, 10, 0.8); sound('splash', x, z, 0.35); });
  if (held) { const P = G.player, it = G.intent; held.t += dt; if (held.t > 3.2 || G.mode !== 'play' || P.hum !== held.h || elsewhere(held.h) || (held.t > 0.5 && (it.attack || it.jump || it.dash || it.skill || it.ult || Math.abs(it.moveX || 0) + Math.abs(it.moveZ || 0) > 0.5))) dropCatch(); else if (!held.real) set.catch(held.id, P.pos, P.yaw, held.t, held.cm, held.h); }
  tell();
  if (S.on) { if (!bookOpen) step(dt); return; }
  checkT -= dt;
  if (checkT > 0) return;
  checkT = 0.2;
  if (!G.interactables.includes(post)) G.interactables.push(post);
  const full = G.sys.carry && G.sys.carry.state && G.sys.carry.state();
  const guest = G.interactables.some((q) => q.id === 'wildlife' && q.enabled && q.prompt === 'Feed' && Math.hypot(q.x - G.player.pos.x, q.z - G.player.pos.z) < 2.6);   // a hungry animal at the water's edge comes first
  const sp = G.mode === 'play' && !full && !guest ? castSpot() : null;
  post.enabled = !!sp; post.prompt = 'Cast a line';
  if (sp) { const P = G.player; post.x = P.pos.x + Math.sin(P.yaw) * 0.3; post.y = P.pos.y; post.z = P.pos.z + Math.cos(P.yaw) * 0.3; post.label = WATERS[waterKind(sp.x, sp.z, sp.depth)].name; }
}

/** For checks from the console. */
export function debug() { return { on: S.on, phase: S.phase, held: held && held.id, water: S.water, fish: S.fish && S.fish.id, dist: +S.dist.toFixed(2), tension: +S.tension.toFixed(2), pull: S.pull, caught: Object.keys(log()).length }; }
export { FISH, FISH_BY_ID };

function onKey(e) {
  if (e.code === 'KeyF') S.fHeld = e.type === 'keydown';
  if (e.type !== 'keydown' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target && e.target.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
  // J belongs to the quest journal; only with a line in the water, or with the fish journal open, does it mean the fish
  if ((e.code === 'KeyJ' && (S.on || bookOpen)) || (e.code === 'Escape' && bookOpen)) { openBook(!bookOpen); e.preventDefault(); e.stopImmediatePropagation(); }
}

export function init(ctx) {
  scene = ctx.scene;
  for (const f of FISH) if (!ITEMS[f.id]) ITEMS[f.id] = fishItem(f);   // runtime items, like temples/ does
  makeGear(); makeHud();
  post = { id: 'fishing', kind: 'fishing', x: 0, y: 0, z: 0, radius: 1.2, prompt: 'Cast a line', label: '', enabled: false, auto: false, obj: null, ref: null, use: () => start() };
  window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey);
  window.addEventListener('blur', () => { S.fHeld = false; });
  on('game:start', () => { playing = true; stop(null); });
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; stop(null); openBook(false); } });
  on('player:teleport', () => { stop(null); dropCatch(); });
  on('hit', (ev) => { if (S.on && ev && ev.target === 'hero' && ev.amount > 0) stop(S.phase === 'fight' ? 'The fish got away.' : null); });
  if (G.mode === 'play' || G.mode === 'dialogue') playing = true;
}
