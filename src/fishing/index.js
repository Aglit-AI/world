// Fishing (FISHING team, TEAMS.md): face water, press F to cast. When the float goes under,
// strike (attack or F). Then the fight is a rhythm: hold to reel while the fish rests, let go
// while it pulls, or the line snaps. Let it run too far and it is gone.
// The catch goes to the bag and the fish journal (J). Each player fishes alone; nothing is shared.
import * as THREE from 'three';
import { G, on, emit, C, heightAt, biomeAt, patchAt, grant } from '../core.js';
import { ITEMS } from '../data.js';
import { FISH, FISH_BY_ID, WATERS, pickFish, fishItem } from './fish.js';

const CAST = 7, BITE_WIN = 1.0;
let scene = null, post = null, playing = false;
let rod = null, line = null, bob = null, linePos = null;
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
  const h = heightAt(x, z);
  if (h < C.SEA_LEVEL - 0.25) return { y: C.SEA_LEVEL, depth: C.SEA_LEVEL - h };
  const sp = patchAt(x, z); if (sp !== null) { const d = sp.waterAt(x, z); if (d > 0.2) return { y: h + d, depth: d }; }
  return null;
}
/** What kind of water: decides which fish live there (fish.js). */
function waterKind(x, z, depth) {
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
  if (waterAt(P.pos.x, P.pos.z) && waterAt(P.pos.x, P.pos.z).depth > 0.9) return null;   // standing in deep water
  for (const d of [CAST, CAST - 2, CAST + 2, CAST - 3.5]) {
    const x = P.pos.x + s * d, z = P.pos.z + c * d, w = waterAt(x, z);
    if (w && w.depth > 0.5) { _spot.x = x; _spot.z = z; _spot.y = w.y; _spot.depth = w.depth; return _spot; }
  }
  return null;
}

// ---------------------------------------------------------------- the rod, line and float
function makeGear() {
  rod = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a32 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.028, 1.9, 5), wood); shaft.position.y = 0.95; rod.add(shaft);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.3, 6), new THREE.MeshLambertMaterial({ color: 0x2e4a3a })); grip.position.y = 0.2; rod.add(grip);
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 8), new THREE.MeshLambertMaterial({ color: 0xc9b27a })); reel.rotation.z = Math.PI / 2; reel.position.set(0.05, 0.38, 0); rod.add(reel);
  rod.visible = false; scene.add(rod);
  linePos = new Float32Array(9 * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.75 })); line.frustumCulled = false; line.visible = false; scene.add(line);
  bob = new THREE.Group();
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xd8402e, emissive: 0x3a0a04 }));
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf6f1e4 }));
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), new THREE.MeshLambertMaterial({ color: 0x222222 })); pin.position.y = 0.1;
  bob.add(top, bot, pin); bob.visible = false; scene.add(bob);
}
const _tip = new THREE.Vector3();
function placeRod() {
  const P = G.player, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  const bend = S.phase === 'fight' ? (S.pull === 'pull' ? 0.55 : 0.25) + Math.sin(S.t * 30) * (S.pull === 'pull' ? 0.04 : 0) : S.phase === 'cast' ? 0.2 + Math.max(0, 0.5 - S.t) * 2 : 0.55;
  rod.position.set(P.pos.x + s * 0.32 + c * 0.16, P.pos.y + 0.95, P.pos.z + c * 0.32 - s * 0.16);
  rod.rotation.set(bend, P.yaw, 0, 'YXZ');
  rod.updateMatrixWorld(true);
  _tip.set(0, 1.9, 0).applyMatrix4(rod.matrixWorld);
}
function placeLine() {
  const n = 9, bx = bob.position.x, by = bob.position.y + 0.03, bz = bob.position.z;
  const slack = S.phase === 'fight' ? 0.05 + (1 - S.tension) * 0.25 : S.phase === 'cast' ? 0.1 : 0.6;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), sag = Math.sin(t * Math.PI) * slack;
    linePos[i * 3] = _tip.x + (bx - _tip.x) * t; linePos[i * 3 + 1] = _tip.y + (by - _tip.y) * t - sag; linePos[i * 3 + 2] = _tip.z + (bz - _tip.z) * t;
  }
  line.geometry.attributes.position.needsUpdate = true;
}
function showGear(want) {
  rod.visible = want; line.visible = want; bob.visible = want;
  const h = G.player.hum;
  if (want && h) { h.heldArms = rodArms; if (h.setWeaponVisible) h.setWeaponVisible(false); S.hum = h; }
  else if (S.hum) { if (S.hum.heldArms === rodArms) delete S.hum.heldArms; if (S.hum.setWeaponVisible) S.hum.setWeaponVisible(true); S.hum = null; }
}
/** Both hands forward on the rod, the right a little higher (player.js pose channels). */
function rodArms(p) {
  const r = S.phase === 'fight' && S.pull !== 'pull' && S.reeling ? Math.sin(S.t * 16) * 0.12 : 0;
  p[10] = 0.95; p[11] = 0.5; p[12] = 0.12; p[13] = 0.7;
  p[14] = 1.2 + r; p[15] = 0.35; p[16] = 0.15; p[17] = 0.95 + r;
}

// ---------------------------------------------------------------- the screen
function makeHud() {
  const css = document.createElement('style');
  css.textContent = `
#fishHud{position:fixed;left:50%;bottom:22%;transform:translateX(-50%);width:min(340px,80vw);pointer-events:none;z-index:30;color:#f4efe4;text-shadow:0 1px 3px #000c;font-family:var(--f-body);text-align:center;display:none}
#fishHud .fn{font-family:var(--f-display);font-size:20px;letter-spacing:.02em}
#fishHud .fb{height:4px;background:#0007;margin:8px 0 6px;position:relative}
#fishHud .ff{position:absolute;left:0;top:0;bottom:0;width:0;background:#e9e2cf}
#fishHud .fb.hot .ff{background:#e0563c}
#fishHud .fh{font-size:15px;opacity:.92}
#fishHud .fd{font-size:13px;opacity:.7}
#fishHud.bite .fn{color:#ffd77a;font-size:28px}
#fishBook{position:fixed;inset:6vh 0 auto 0;margin:0 auto;width:min(620px,92vw);max-height:84vh;overflow:auto;background:#0d1418e8;border:1px solid #ffffff22;z-index:60;color:#efe9dc;font-family:var(--f-body);padding:18px 22px;display:none}
#fishBook h2{font-family:var(--f-display);font-weight:400;margin:0 0 2px;font-size:24px}
#fishBook .sub{opacity:.65;font-size:14px;margin-bottom:12px}
#fishBook .row{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:8px 0;border-top:1px solid #ffffff14}
#fishBook .nm{font-family:var(--f-display);font-size:17px}
#fishBook .wt{opacity:.6;font-size:13px;text-align:right}
#fishBook .nt{grid-column:1/3;font-size:14px;opacity:.85}
#fishBook .unk .nm,#fishBook .unk .nt{opacity:.45}
#fishBook .x{position:absolute;right:14px;top:10px;background:none;border:0;color:#efe9dc;font-size:22px;cursor:pointer}`;
  document.head.appendChild(css);
  hud = document.createElement('div'); hud.id = 'fishHud';
  hud.innerHTML = '<div class="fn"></div><div class="fb"><div class="ff"></div></div><div class="fh"></div><div class="fd"></div>';
  document.body.appendChild(hud);
  [hudName, hudBar, hudHint, hudDist] = [hud.children[0], hud.children[1], hud.children[2], hud.children[3]]; hudFill = hudBar.firstChild;
  book = document.createElement('div'); book.id = 'fishBook'; document.body.appendChild(book);
  book.addEventListener('click', (e) => { if (e.target.classList.contains('x')) openBook(false); });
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
  let html = `<button class="x" aria-label="Close">×</button><h2>Fish journal</h2><div class="sub">${got} of ${FISH.length} caught. Face water and press F to cast.</div>`;
  for (const f of FISH) {
    const e = L[f.id];
    html += e
      ? `<div class="row"><div class="nm">${f.name}</div><div class="wt">${e.n} caught · best ${e.best} cm</div><div class="nt">${f.note}</div></div>`
      : `<div class="row unk"><div class="nm">Not caught yet</div><div class="wt"></div><div class="nt">Somewhere: ${hint(f)}.</div></div>`;
  }
  book.innerHTML = html;
}
let bookOpen = false;
export function openBook(want = !bookOpen) {
  if (!book) return;
  bookOpen = want; if (want) renderBook();
  book.style.display = want ? 'block' : 'none';
}

// ---------------------------------------------------------------- the fishing itself
function start() {
  const sp = castSpot(); if (!sp || S.on) return false;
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
  S.on = false; S.phase = ''; showGear(false); hudHide();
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
  grant({ type: 'item', id: f.id }, 1, 'fishing');
  puff('splash', P.pos.x + Math.sin(P.yaw) * 1.2, S.y, P.pos.z + Math.cos(P.yaw) * 1.2, 14, 1.1);
  sound('item', P.pos.x, P.pos.z, 0.6);
  stop(null);
  toast(first ? `New fish: ${f.name}, ${S.size} cm. It is in your journal (J).` : best ? `${f.name}, ${S.size} cm. Your biggest yet.` : `${f.name}, ${S.size} cm.`, 'fish');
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
  placeRod();
  if (S.phase === 'cast') {
    const k = Math.min(1, S.t / 0.6);
    bob.position.set(S.fromX + (S.x - S.fromX) * k, S.fromY + (S.y - S.fromY) * k + Math.sin(k * Math.PI) * 2.2, S.fromZ + (S.z - S.fromZ) * k);
    if (k >= 1) { puff('splash', S.x, S.y, S.z, 5, 0.5); sound('splash', S.x, S.z, 0.2); newWait(); }
    hudHide();
  } else if (S.phase === 'wait') {
    let dip = 0;
    if (S.t > S.nib && S.t < S.nib + 0.25) dip = Math.sin((S.t - S.nib) / 0.25 * Math.PI) * 0.06;   // a nibble, not a bite
    else if (S.t > S.nib + 0.25) S.nib = S.t + 0.9 + Math.random() * 2;
    bob.position.set(S.x, S.y + Math.sin(S.t * 2.2) * 0.02 - dip, S.z);
    hudShow('', 'Wait for the float to go under.', null, '');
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
  if (S.on) { step(dt); return; }
  checkT -= dt;
  if (checkT > 0) return;
  checkT = 0.2;
  if (!G.interactables.includes(post)) G.interactables.push(post);
  const held = G.sys.carry && G.sys.carry.state && G.sys.carry.state();
  const sp = G.mode === 'play' && !held ? castSpot() : null;
  post.enabled = !!sp;
  if (sp) { const P = G.player; post.x = P.pos.x + Math.sin(P.yaw) * 0.6; post.y = P.pos.y; post.z = P.pos.z + Math.cos(P.yaw) * 0.6; post.label = WATERS[waterKind(sp.x, sp.z, sp.depth)].name; }
}

/** For checks from the console. */
export function debug() { return { on: S.on, phase: S.phase, water: S.water, fish: S.fish && S.fish.id, dist: +S.dist.toFixed(2), tension: +S.tension.toFixed(2), pull: S.pull, caught: Object.keys(log()).length }; }
export { FISH, FISH_BY_ID };

function onKey(e) {
  if (e.code === 'KeyF') S.fHeld = e.type === 'keydown';
  if (e.type !== 'keydown' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target && e.target.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
  if (e.code === 'KeyJ' && (G.mode === 'play' || bookOpen)) openBook();
  else if (e.code === 'Escape' && bookOpen) openBook(false);
}

export function init(ctx) {
  scene = ctx.scene;
  for (const f of FISH) if (!ITEMS[f.id]) ITEMS[f.id] = fishItem(f);   // runtime items, like temples/ does
  makeGear(); makeHud();
  post = { id: 'fishing', kind: 'fishing', x: 0, y: 0, z: 0, radius: 1.2, prompt: 'Cast a line', label: '', enabled: false, auto: false, obj: null, ref: null, use: () => start() };
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  window.addEventListener('blur', () => { S.fHeld = false; });
  on('game:start', () => { playing = true; stop(null); });
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; stop(null); openBook(false); } });
  on('player:teleport', () => stop(null));
  on('hit', (ev) => { if (S.on && ev && ev.target === 'hero' && ev.amount > 0) stop(S.phase === 'fight' ? 'The fish got away.' : null); });
  if (G.mode === 'play' || G.mode === 'dialogue') playing = true;
}
