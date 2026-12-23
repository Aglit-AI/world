// The opening of a brand-new journey (Start team). It plays in the real world on the title screen: a slow flight from
// above Lanternrest down to the meadow where the title cast stands, then the player picks who walks first. The chosen
// hero steps forward, shows a move and says a few lines, and the journey starts with that hero (one 'game:start').
// Once in the game the player's slime comes over, one quiet line mentions the Creator, and the village takes over.
// Only shown when there is no saved journey, after signing in. Skippable at any point; Settings can show it again.
// Works with mouse, keyboard, touch and gamepad. Heroes are the same models titlecast.js already loads.
import { G, on, emit, heightAt, heroStats, unlockHero } from '../core.js';
import { HEROES, WORLD, VILLAGE } from '../data.js';
import * as pet from '../pet/index.js';

// left to right as the camera sees the title line-up
const ORDER = ['tock', 'sorrel', 'maren', 'niv'];
const LINES = {
  sorrel: ['Me? Okay! Sword first, questions later.', 'Kindle Rush: I dash in and my blade catches fire for a while.', 'Hold the attack and I swing all the way round.'],
  maren: ['Then we walk slowly. The glaive keeps them at arm’s length.', 'Verdant Ward: I plant it, the briars lash out and petals shield us.', 'Hold the attack and I charge straight through the lane.'],
  niv: ['Good. I fight from far away, with the bow.', 'Hold to aim and the arrow freezes whatever it goes through.', 'Snowglobe Decoy: I hop back, they chase the decoy, it bursts.'],
  tock: ['Excellent choice. Statistically.', 'My orbs find their own way to the target. Mostly.', 'Pocket Storm: a small cloud follows me and zaps things for twelve seconds.'],
};
const FLY = 9.5;                         // seconds of flight before the choice
const INTRO = [[0.6, 4.4, 'Lanternrest keeps a lamp lit for anyone still on the road.'], [5.0, 9.0, 'This evening, four of them were waiting past the last fence.']];
const LINE_T = 2.3, STEP_T = 1.3;

const S = { phase: '', t: 0, sel: 1, replay: false, pending: null, after: -1, cast: null, h: null, from: null, lineI: -1, pad: {} };
let ov = null, cap = null, pick = null, fade = null, skipB = null, note = null;
const cam = { x: 0, y: 0, z: 0, lx: 0, ly: 0, lz: 0, ok: false };

// ---- the overlay: its own small layer, dark and square like the rest of the game ----
const CSS = `
body.op-on .L-title{opacity:0;pointer-events:none}
.op{position:fixed;inset:0;z-index:40;pointer-events:none;font-family:var(--f-body);color:#efe7d6}
.op-fade{position:absolute;inset:0;background:#07060c;opacity:0;transition:opacity .7s}
.op-bars:before,.op-bars:after{content:'';position:absolute;left:0;right:0;height:7vh;background:#07060c;transition:height .8s}
.op-bars:before{top:0}.op-bars:after{bottom:0}
.op.inplay .op-bars:before,.op.inplay .op-bars:after{height:0}
.op-cap{position:absolute;left:50%;bottom:12vh;transform:translateX(-50%);max-width:min(620px,88vw);text-align:center;font-size:clamp(15px,2.1vw,20px);
  line-height:1.4;padding:8px 16px;background:rgba(8,7,14,.62);border-left:2px solid var(--op-c,#d9b25a);opacity:0;transition:opacity .45s}
.op-cap.on{opacity:1}.op-cap b{display:block;font-family:var(--f-display);font-weight:700;font-size:.82em;letter-spacing:.06em;color:var(--op-c,#d9b25a);margin-bottom:2px}
.op.inplay .op-cap{bottom:22vh;font-size:clamp(14px,1.8vw,17px)}
.op-pick{position:absolute;left:50%;bottom:9vh;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0;transition:opacity .4s}
.op-pick.on{opacity:1;pointer-events:auto}
.op-q{font-family:var(--f-display);font-size:clamp(18px,2.6vw,24px);letter-spacing:.04em;text-shadow:0 1px 6px #000}
.op-row{display:flex;gap:6px}
.op-h{all:unset;cursor:pointer;width:clamp(68px,11vw,112px);padding:7px 8px 8px;background:rgba(8,7,14,.74);border-top:2px solid rgba(255,255,255,.12);text-align:left;transition:background .2s,border-color .2s}
.op-h span{display:block;font-family:var(--f-display);font-size:clamp(14px,1.6vw,17px)}
.op-h em{display:block;font-style:normal;font-size:12px;opacity:.6;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.op-h.sel{background:rgba(18,15,28,.92);border-top-color:var(--hc)}
.op-h:focus-visible{outline:1px solid var(--hc)}
.op-go{all:unset;cursor:pointer;font-family:var(--f-display);font-size:15px;padding:7px 22px;background:rgba(8,7,14,.8);border:1px solid rgba(217,178,90,.55);color:#f3dfae}
.op-note{font-size:12px;opacity:.6}
.op-skip{all:unset;cursor:pointer;position:absolute;right:18px;top:calc(7vh + 10px);font-size:13px;padding:5px 12px;background:rgba(8,7,14,.6);opacity:.75;pointer-events:auto}
.op-skip:hover{opacity:1}
.op.inplay .op-skip{display:none}
`;
function build() {
  if (ov || typeof document === 'undefined') return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  ov = document.createElement('div'); ov.className = 'op'; ov.style.display = 'none';
  ov.innerHTML = '<div class="op-bars"></div><div class="op-cap"></div><div class="op-pick"><div class="op-q">Who walks first?</div><div class="op-row"></div>' +
    '<button class="op-go">Begin</button><div class="op-note"></div></div><button class="op-skip">Skip</button><div class="op-fade"></div>';
  document.body.appendChild(ov);
  cap = ov.querySelector('.op-cap'); pick = ov.querySelector('.op-pick'); fade = ov.querySelector('.op-fade'); skipB = ov.querySelector('.op-skip'); note = ov.querySelector('.op-note');
  const row = ov.querySelector('.op-row');
  row.innerHTML = ORDER.map((id, i) => { const d = HEROES[id]; return '<button class="op-h" data-i="' + i + '" style="--hc:' + d.colors.ui + '"><span>' + d.name + '</span><em>' + d.title + '</em></button>'; }).join('');
  row.addEventListener('pointerover', (e) => { const b = e.target.closest('.op-h'); if (b && e.pointerType === 'mouse') select(+b.dataset.i); });
  row.addEventListener('click', (e) => { const b = e.target.closest('.op-h'); if (!b) return; const i = +b.dataset.i; if (i === S.sel || e.detail > 1) confirm(); else select(i); });
  ov.querySelector('.op-go').addEventListener('click', () => confirm());
  skipB.addEventListener('click', () => skip());
  window.addEventListener('keydown', onKey, true);
}
function show(flag) { build(); if (!ov) return; ov.style.display = flag ? '' : 'none'; document.body.classList.toggle('op-on', !!flag && G.mode === 'title'); }
function say(text, who) {
  if (!cap) return;
  if (!text) { cap.classList.remove('on'); return; }
  const d = who && HEROES[who];
  cap.style.setProperty('--op-c', d ? d.colors.ui : '#d9b25a');
  cap.innerHTML = (d ? '<b>' + d.name + '</b>' : '') + text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  cap.classList.add('on');
}
function select(i) {
  if (S.phase !== 'choose') return;
  S.sel = (i + ORDER.length) % ORDER.length;
  ov.querySelectorAll('.op-h').forEach((b, k) => b.classList.toggle('sel', k === S.sel));
  const m = castOf(ORDER[S.sel]);
  for (const c of S.cast || []) if (c.h) c.h.setFace(c === m ? 'happy' : 'neutral');
  emit('ui:hover', {});
}
const castOf = (id) => (S.cast || []).find((c) => c.id === id) || null;

// ---- input: keys, pad (polled in update); pointer and touch use the buttons ----
function onKey(e) {
  if (!S.phase || S.phase === 'meet') return;
  const k = e.code;
  if (k === 'Escape') { skip(); }
  else if (S.phase === 'choose' && (k === 'ArrowLeft' || k === 'KeyA')) select(S.sel - 1);
  else if (S.phase === 'choose' && (k === 'ArrowRight' || k === 'KeyD')) select(S.sel + 1);
  else if (k === 'Enter' || k === 'Space') { if (S.phase === 'choose') confirm(); else if (S.phase === 'fly') skip(); else if (S.phase === 'step') nextLine(); }
  else return;
  e.preventDefault(); e.stopPropagation();
}
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && Array.from(pads).find((x) => x && x.connected);
  if (!p) return;
  const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes[0] || 0;
  const now = { a: b(0), back: b(1) || b(9), l: b(14) || ax < -0.6, r: b(15) || ax > 0.6 }, was = S.pad;
  S.pad = now;
  if (now.back && !was.back) skip();
  if (S.phase === 'choose') { if (now.l && !was.l) select(S.sel - 1); if (now.r && !was.r) select(S.sel + 1); if (now.a && !was.a) confirm(); }
  else if (now.a && !was.a) { if (S.phase === 'fly') skip(); else if (S.phase === 'step') nextLine(); }
}

// ---- flow ----
function enter(phase) {
  S.phase = phase; S.t = 0;
  if (phase === 'choose') {
    say(''); pick.classList.add('on'); note.textContent = S.replay ? 'Only a look back: your journey stays as it is.' : '';
    select(S.sel); setTimeout(() => { const b = ov.querySelectorAll('.op-h')[S.sel]; if (b && S.phase === 'choose') b.focus({ preventScroll: true }); }, 50);
  } else pick.classList.remove('on');
}
function skip() {
  if (S.phase === 'fly') enter('choose');
  else if (S.phase === 'choose' && S.replay) finish();
  else if (S.phase === 'step') finish();
}
function confirm() {
  if (S.phase !== 'choose') return;
  emit('ui:click', {});
  const m = castOf(ORDER[S.sel]);
  S.h = m && m.h; S.from = S.h ? S.h.root.position.clone() : null; S.lineI = -1; S.wait = 0;
  if (m) m.mine = true;                                              // titlecast leaves this one to us while it steps forward
  for (const c of S.cast || []) if (c.h && c !== m) c.h.setFace('neutral');
  if (S.h) { S.h.setAnim('walk', { restart: true }); S.h.setFace('happy'); S.h.root.rotation.y = 0; }
  enter('step');
}
function nextLine() {
  const lines = LINES[ORDER[S.sel]];
  if (S.lineI >= lines.length - 1) { finish(); return; }
  S.lineI = Math.max(S.lineI + 1, 0); S.lineT = LINE_T;
  say(lines[S.lineI], ORDER[S.sel]);
}
/** End of the film: start the journey with the chosen hero, or (a replay) go back to the title. */
function finish() {
  if (S.phase === 'out') return;
  S.phase = 'out'; S.t = 0; say(''); pick.classList.remove('on');
  fade.style.opacity = '1';
}
function afterFade() {
  const id = ORDER[S.sel];
  for (const c of S.cast || []) c.mine = false;
  if (S.h && S.from) { S.h.root.position.copy(S.from); S.h.setAnim('idle', { restart: true }); S.h.setFace('neutral'); }
  if (S.replay) { S.phase = ''; show(false); fade.style.opacity = '0'; cam.ok = false; return; }
  S.pending = id; S.phase = 'meet'; S.t = 0;
  ov.classList.add('inplay');
  holdTutorial(true);                                                // the tutorial waits until the slime meeting is over
  emit('ui:newGame', {});                                            // main.js: new game, then one 'game:start' {isNew:true}
  setTimeout(() => { if (fade) fade.style.opacity = '0'; }, 120);
}

// The chosen hero is the one the journey starts with: unlocked, the only member, active and holding a starter weapon
// (core.newGame() already gave every hero one). Registered when this file loads, so it runs before the other modules
// rebuild themselves from G on the same 'game:start'.
// The early story is told with Sorrel at your side, so when someone else walks first Sorrel waits in the village and
// joins after the first talk with Elder Wick. The other heroes keep their own join scenes; those are no-ops for the
// hero you already have, and their villager stays so the quest talks still work.
on('game:start', (e) => {
  const id = S.pending; S.pending = null;
  if (!e || !e.isNew || !id || !G.party.heroes[id]) return;
  const hero = G.party.heroes[id];
  hero.unlocked = true; G.party.members = [id]; G.party.active = 0; G.player.heroId = id;
  try { hero.hp = heroStats(id).maxHp; } catch (err) { /* keeps the stored value */ }
  if (!(hero.hp > 0)) hero.hp = HEROES[id].base.hp;
  const sorrel = G.party.heroes.sorrel;
  if (id !== 'sorrel' && sorrel) { sorrel.unlocked = false; sorrel.hp = 1; }
  if (G.quests && G.quests.flags) G.quests.flags.openedAs = id;
});
on('dialogue:close', (e) => {
  const s = G.party && G.party.heroes && G.party.heroes.sorrel;
  if (!e || e.id !== 'mq1_intro' || !s || s.unlocked) return;
  unlockHero('sorrel');
  emit('toast', { text: 'Sorrel, the Lantern Warden, walks with you now.', kind: 'info' });
  emit('save:request', {});
});
on('mode:changed', (e) => { if (e && (e.mode === 'title' || e.mode === 'boot') && S.phase === 'meet') { S.phase = ''; meetT = 0; show(false); ov.classList.remove('inplay'); holdTutorial(false); } });
/** Own world's tutorial hook: hold its first card while the opening still has the screen. */
function holdTutorial(on) { try { const t = G.sys.tutorial; if (t && t.wait) t.wait(on); } catch (err) { /* no tutorial: nothing to hold */ } }

/** ui.js, on entering with no saved journey: play the opening instead of starting at once. False when it cannot play. */
export function begin(replay) {
  if (G.mode !== 'title' || S.phase || !G.sys.player || !G.three || !G.three.camera) return false;
  build(); if (!ov) return false;
  try { if (G.sys.audio && G.sys.audio.unlock) G.sys.audio.unlock(); } catch (err) { /* silent is fine */ }
  S.replay = !!replay; S.sel = 1; S.pad = {}; S.h = null; cam.ok = false;
  ov.classList.remove('inplay'); fade.style.opacity = '0';
  show(true); enter('fly');
  return true;
}
/** Settings: "See the opening again". From the game the journey is saved and the title shown first. */
export function replay() {
  if (S.phase) return false;
  if (G.mode !== 'title') { emit('ui:quitToTitle', {}); }
  return begin(true);
}
export const active = () => !!S.phase && S.phase !== 'meet';

// ---- every frame, from titlecast.update (title) and here (in the game) ----
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
function setCam(cx, cy, cz, lx, ly, lz, k) {
  if (!cam.ok || k >= 1) { Object.assign(cam, { x: cx, y: cy, z: cz, lx, ly, lz, ok: true }); }
  else { cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.z += (cz - cam.z) * k; cam.lx += (lx - cam.lx) * k; cam.ly += (ly - cam.ly) * k; cam.lz += (lz - cam.lz) * k; }
  const camera = G.three.camera, fov = 36;
  camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(cam.lx, cam.ly, cam.lz);
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const l = Math.hypot(cam.lx - cam.x, cam.ly - cam.y, cam.lz - cam.z) || 1, g = G.cam;
  g.x = cam.x; g.y = cam.y; g.z = cam.z; g.fx = (cam.lx - cam.x) / l; g.fy = (cam.ly - cam.y) / l; g.fz = (cam.lz - cam.z) / l; g.fov = fov;
}
/** Where the cast stands and where the camera looks at it from. */
function castView() {
  const c = WORLD.titleCam, g = heightAt(c.x, c.z), wide = G.three.camera.aspect > 1.1;
  const lean = S.phase === 'choose' && S.cast ? ((castOf(ORDER[S.sel]) || {}).x || 0.44) - 0.44 : 0;
  const mx = c.x + 0.44 + lean * 0.25, dist = wide ? 6.4 : 8.6;
  return { x: mx + 0.2, y: Math.max(g + 1.25, heightAt(mx, c.z + dist) + 0.6), z: c.z + dist, lx: mx, ly: g + 0.95, lz: c.z };
}

/** Title-screen frames while the opening plays. `cast` is titlecast's line-up once it is standing (else null). True: camera placed. */
export function update(dt, cast) {
  if (!S.phase || S.phase === 'meet') return false;
  S.cast = cast; S.t += dt;
  pollPad();
  if (S.phase === 'fly') {
    for (const [a, b, text] of INTRO) if (S.t >= a && S.t < b) { if (cap.textContent !== text) say(text); break; } else if (S.t >= b && cap.textContent === text) say('');
    const v = castView(), u = ease(S.t / FLY), w = 1 - u;
    const vx = VILLAGE.x !== undefined ? VILLAGE.x : -20, vz = VILLAGE.z !== undefined ? VILLAGE.z : 300, vg = Math.max(0, heightAt(vx, vz));
    const p0 = { x: vx + 34, y: vg + 58, z: vz - 26 }, p1 = { x: vx - 36, y: vg + 30, z: vz + 52 };           // a curve over the roofs, south to the meadow
    const cx = w * w * p0.x + 2 * w * u * p1.x + u * u * v.x, cz = w * w * p0.z + 2 * w * u * p1.z + u * u * v.z;
    const cy = Math.max(w * w * p0.y + 2 * w * u * p1.y + u * u * v.y, heightAt(cx, cz) + 1.5);
    const lu = ease((S.t - 2.5) / (FLY - 2.5));
    setCam(cx, cy, cz, vx + (v.lx - vx) * lu, vg + 3 + (v.ly - vg - 3) * lu, vz + (v.lz - vz) * lu, 1);
    if (S.t >= FLY && cast) enter('choose');
    else if (S.t >= FLY + 12) { S.sel = 1; if (!S.replay) finish(); else { S.phase = ''; show(false); cam.ok = false; } }   // heroes never loaded: start as Sorrel
    return true;
  }
  if (S.phase === 'choose') { const v = castView(); setCam(v.x, v.y, v.z, v.lx, v.ly, v.lz, Math.min(1, dt * 3)); return true; }
  if (S.phase === 'step') {
    const h = S.h, c = WORLD.titleCam, g = heightAt(c.x, c.z);
    if (h && !h.skin && (S.wait += dt) < 8) S.t = 0;                      // still loading on a slow machine: hold the scene on its spot
    else if (h && h.skin && !h.root.visible) { h.root.visible = true; h.setAnim('walk', { restart: true }); h.setFace('happy'); }
    if (h && S.from) {
      const k = ease(S.t / STEP_T), x = S.from.x, z = S.from.z + 1.15 * k;
      h.root.position.set(x, heightAt(x, z), z);
      if (S.t >= STEP_T && !S.moved) { S.moved = true; h.setAnim('skill', { once: true, restart: true }); }
      if (S.t >= STEP_T + 2.4 && S.moved === true) { S.moved = 2; h.setAnim('wave', { once: true, restart: true }); }
      h.update(dt, S.t < STEP_T ? 0.35 : 0);
    }
    if (S.t < dt * 1.5) S.moved = false;
    if (S.t >= STEP_T - 0.3 && S.lineI < 0) nextLine();
    else if (S.lineI >= 0 && (S.lineT -= dt) <= 0) nextLine();
    const p = h ? h.root.position : { x: c.x, z: c.z };
    setCam(p.x + 0.9, g + 1.35, p.z + 4.6, p.x + 0.15, g + 0.95, p.z, Math.min(1, dt * 2.2));   // the whole figure, head to boots
    return true;
  }
  if (S.phase === 'out') {
    const v = cam; setCam(v.x, v.y, v.z, v.lx, v.ly, v.lz, 0);
    if (S.t >= 0.75) afterFade();
    return true;
  }
  return false;
}

// In the game: the slime comes over, the Creator line, then the village is the player's (and the tutorial's).
let meetT = 0;
/** Every game frame (titlecast.update calls it outside the title; the menu pauses it). */
export function meet(dt) {
  if (S.phase !== 'meet' || G.mode === 'title' || G.mode === 'boot') return;
  if (G.mode === 'menu') return;
  const t0 = meetT; meetT += dt;
  const at = (s) => t0 < s && meetT >= s;
  if (at(1.0)) { let ok = false; try { ok = pet.call(); } catch (err) { /* no slime: carry on */ } say(ok !== false ? 'A small slime followed you from the meadow. It seems to have decided you are friends.' : 'Lanternrest is just up the lane.'); }
  if (at(5.2)) say('');
  if (at(5.8)) say(G.sys.homemade ? 'The Creator can change how you look.' : 'Soon, the Creator will be able to change how you look.');
  if (at(9.4)) say('');
  if (at(10.2)) { S.phase = ''; meetT = 0; show(false); ov.classList.remove('inplay'); holdTutorial(false); emit('opening:done', { heroId: G.player.heroId }); }
}
/** True while the slime and the Creator line are still playing in the game (the tutorial can wait for 'opening:done'). */
export const meeting = () => S.phase === 'meet';
G.sys.opening = { begin, replay, active, update, meeting };
