// Timed defence: Nanny Knock, the practice post by the Warden Post, and the one hint in the first real fight.
// She never hurts anyone. Her padded arms swing slowly at first and a little livelier after every three parries; she counts them
// out loud, shows the blow to dodge and the one to jump, and ends on a counter. Interact starts and stops her, as often as wanted.
// Her blows go through the same doors as any enemy's (cue + defend), so what works on her works in a fight.
import * as THREE from 'three';
import { G, on, emit, heightAt } from '../../../../core.js';
import { toonMat, part, mergeGeometries, outlineTree, canvasTexture } from '../../../../rendering/toon.js';
import { keyName } from './hud.js';
import { clear } from './clear.js';

const AT = { x: -13.5, z: 347.5, yaw: 3.6 };
const REACH = 3.4, LEAVE = 12, REST = 1.3;
// one stage after another. beats: seconds of wind-up of each blow in a set; need: how many to turn; ans: what answers them
const STAGES = [
  { id: 'one', need: 3, beats: [1.5], ans: 'parry', say: (k) => 'Watch the ring close. Two knocks, then the blow. Press ' + k('parry') + ' on the third.' },
  { id: 'two', need: 4, beats: [1.2, 0.95], ans: 'parry', say: () => 'Now left and right. The knocks keep the time for you.' },
  { id: 'dodge', need: 2, beats: [1.5], ans: 'dodge', say: (k) => 'Rose brackets and a low thud: no blade stops this. Dash with ' + k('dodge') + '.' },
  { id: 'jump', need: 2, beats: [1.5], ans: 'jump', say: (k) => 'A teal bar and a rising note: it runs along the ground. ' + k('jump') + ' over it.' },
  { id: 'counter', need: 2, beats: [1.2], ans: 'parry', counter: true, say: (k) => 'Parry, and I wobble. Then strike back with ' + k('attack') + '.' },
  { id: 'dance', need: 10, beats: [1.1, 0.8, 0.8], ans: 'parry', say: () => 'Ten blows, as they come. This is the whole dance.' },
];
let api = null, scene = null, rig = null, it = null, foe = null, run = null, card = null, cardKey = '', hint = null, hintT = 0, fresh = false;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- how she looks
function face() {
  return canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256); c.lineCap = 'round'; c.strokeStyle = '#4a2f2a';
    c.fillStyle = 'rgba(240,120,110,.55)'; for (const x of [52, 204]) { c.beginPath(); c.ellipse(x, 158, 24, 17, 0, 0, 7); c.fill(); }
    for (const x of [84, 172]) {                                 // round spectacles, bright eyes behind them
      c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, 122, 33, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = '#c98a2e'; c.stroke();
      c.fillStyle = '#4a2f2a'; c.beginPath(); c.ellipse(x + 2, 126, 11, 15, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 6, 119, 5, 0, 7); c.fill();
    }
    c.strokeStyle = '#c98a2e'; c.beginPath(); c.moveTo(117, 118); c.quadraticCurveTo(128, 110, 139, 118); c.stroke();
    c.strokeStyle = '#8f8794'; c.lineWidth = 12; c.beginPath(); c.moveTo(56, 80); c.quadraticCurveTo(82, 66, 108, 78); c.stroke();
    c.beginPath(); c.moveTo(148, 66); c.quadraticCurveTo(176, 40, 206, 62); c.stroke();       // one eyebrow always up
    c.strokeStyle = '#4a2f2a'; c.lineWidth = 7; c.beginPath(); c.moveTo(98, 186); c.quadraticCurveTo(132, 214, 168, 180); c.stroke();
  });
}
function build() {
  const root = new THREE.Group(), body = new THREE.Group(), mat = toonMat('#ffffff', { vertexColors: true });
  const sph = new THREE.SphereGeometry(1, 22, 16), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), tor = new THREE.TorusGeometry(1, 0.09, 8, 28);
  const mesh = (l, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(mergeGeometries(l), mat); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
  const coil = []; for (let i = 0; i < 4; i++) coil.push(part(tor, '#8a93a6', { y: 0.12 + i * 0.09, rx: Math.PI / 2, sx: 0.24, sy: 0.24, sz: 0.24 }));
  mesh([part(cyl, '#6b4a3a', { y: 0.04, sx: 0.52, sy: 0.08, sz: 0.52 }), ...coil], root);
  body.position.y = 0.46; root.add(body);
  mesh([part(sph, '#b97a48', { y: 0.46, sx: 0.5, sy: 0.56, sz: 0.5 }),                                 // a barrel of a body
    part(tor, '#d9a441', { y: 0.2, rx: Math.PI / 2, sx: 0.45, sy: 0.45, sz: 0.5 }), part(tor, '#d9a441', { y: 0.72, rx: Math.PI / 2, sx: 0.45, sy: 0.45, sz: 0.5 }),
    part(sph, '#e9ddf2', { y: 0.44, z: 0.13, sx: 0.4, sy: 0.4, sz: 0.4 }),                              // her apron
    part(sph, '#8c5e8a', { x: 0.1, y: 0.42, z: 0.52, s: 0.045 }), part(sph, '#8c5e8a', { x: -0.1, y: 0.42, z: 0.52, s: 0.045 })], body);
  const head = new THREE.Group(); head.position.y = 1.2; body.add(head);
  mesh([part(sph, '#f0cfa4', { sx: 0.36, sy: 0.34, sz: 0.34 }), part(sph, '#d9d3e2', { y: 0.13, z: -0.07, sx: 0.39, sy: 0.3, sz: 0.36 }),
    part(sph, '#d9d3e2', { y: 0.45, z: -0.08, s: 0.16 }), part(tor, '#c4574e', { y: 0.35, z: -0.07, rx: Math.PI / 2, sx: 0.13, sy: 0.13, sz: 0.4 }),
    part(tor, '#c4574e', { y: -0.29, rx: Math.PI / 2, sx: 0.27, sy: 0.27, sz: 0.8 })], head);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.352, 24, 16, Math.PI * 0.5 - 0.72, 1.44, 1.0, 1.2), toonMat('#ffffff', { map: face(), transparent: true, depthWrite: false, rim: 0 }));
  f.scale.set(1.03, 0.98, 0.98); f.userData.noOutline = true; head.add(f);
  const arm = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.46, 0.66, 0.02); body.add(g);
    mesh([part(cyl, '#8a5a3c', { y: 0.32, sx: 0.06, sy: 0.64, sz: 0.06 }), part(sph, '#e8604a', { y: 0.76, sx: 0.19, sy: 0.22, sz: 0.19 }), part(tor, '#fff1d6', { y: 0.6, rx: Math.PI / 2, sx: 0.12, sy: 0.12, sz: 0.5 })], g);
    g.rotation.z = -s * 2.5; return g;
  };
  const L = arm(-1), R = arm(1);
  outlineTree(root, 0.022);
  root.visible = false; scene.add(root);
  return { root, body, head, L, R, wob: 0, wobV: 0, hop: 0 };
}
function place(x, z, yaw) { const y = heightAt(x, z); foe.x = x; foe.y = y; foe.z = z; foe.yaw = yaw; rig.root.position.set(x, y, z); rig.root.rotation.y = yaw; it.x = x; it.y = y; it.z = z; }

// ---------------------------------------------------------------- the card
const CSS = `
#nanny{position:absolute;left:50%;top:5.6em;transform:translateX(-50%);z-index:7;max-width:min(27em,calc(100vw - 24px));padding:.6em 1em .7em;background:rgba(14,11,26,.88);border-left:3px solid #ffc83a;color:#f1e9d8;font:500 1.02em/1.35 var(--f-body,sans-serif);pointer-events:none}
#nanny[hidden]{display:none}
#nanny h5{margin:0 0 .2em;font:600 1.15em/1.2 var(--f-display,serif);color:#ffe2a0}
#nanny p{margin:0}
#nanny .n{display:flex;gap:4px;margin-top:.55em}
#nanny .n i{flex:1;max-width:2.4em;height:6px;background:rgba(255,255,255,.16)}
#nanny .n i.p{background:#ffc83a}#nanny .n i.x{background:#fff}
#nanny.low{top:auto;bottom:24%}
html.tc-on #nanny{top:3.6em;font-size:.92em}
`;
function paint(title, text, marks) {
  if (!card) {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    card = document.createElement('div'); card.id = 'nanny'; card.hidden = true; card.setAttribute('role', 'status'); card.innerHTML = '<h5></h5><p></p><div class="n"></div>';
    (document.getElementById('ui-root') || document.body).append(card);
  }
  const key = title + '|' + text + '|' + (marks || []).join('');
  if (key === cardKey) return; cardKey = key; fresh = true;
  card.hidden = !title;
  card.children[0].textContent = title || ''; card.children[1].textContent = text || '';
  card.children[2].innerHTML = (marks || []).map((m) => '<i class="' + (m === 2 ? 'x' : m ? 'p' : '') + '"></i>').join('');
}
const hide = () => paint('', '');

// ---------------------------------------------------------------- the practice
/** Begin at the first stage, or go on where the player left. on: called at the end with the tally (the tutorial). */
export function start(o = {}) {
  if (!rig || run) return false;
  if (!api.armedForParry()) {
    emit('toast', { text: 'Equip a sword or hammer to practise parrying.' });
    return false;
  }
  if (o.at) place(o.at.x, o.at.z, o.at.yaw);
  run = { stage: -1, marks: [], t: 0, rest: 1.2, set: -1, i: 0, blow: null, parry: 0, perfect: 0, tried: 0, miss: 0, line: '', short: !!o.short, on: o.on || null, x: foe.x, z: foe.z };
  it.prompt = 'Stop practice';
  next();
  emit('timing:lesson', { on: true });
  return true;
}
export function stop(done) {
  if (!run) return;
  const r = run; run = null;
  if (r.blow) api.cancelCue(r.blow.cue);
  it.prompt = 'Practise parrying';
  place(AT.x, AT.z, AT.yaw);
  hide();
  if (done) {
    if (G.world) G.world.timingLesson = Math.max(1, (G.world.timingLesson | 0) + 1);
    paint('That will do nicely.', 'You turned ' + r.parry + ' of ' + r.tried + ' blows, ' + r.perfect + ' of them perfectly. Come back whenever you like.');
    hintT = 6; emit('save:request', {});
  }
  if (r.on) r.on({ done: !!done, parry: r.parry, perfect: r.perfect });
  emit('timing:lesson', { on: false, done: !!done });
}
function next() {
  const list = run.short ? STAGES.slice(0, 1) : STAGES;
  run.stage++;
  if (run.stage >= list.length) { stop(true); return; }
  run.cur = list[run.stage]; run.marks = []; run.i = 0; run.rest = 2.4; run.line = '';
}
function mark(q) {
  run.marks.push(q ? 2 : 1); run.line = '';
  if (run.marks.length >= run.cur.need) { rig.hop = 0.5; run.rest = 1.4; run.pass = true; }
}
function swing() {
  const w = run.cur.beats[run.i % run.cur.beats.length], arm = run.i % 2 ? rig.L : rig.R;
  run.blow = { t: 0, w, arm, ans: run.cur.ans, cue: api.cue({ src: foe, inSec: w, answer: run.cur.ans, kind: run.cur.ans === 'parry' ? 'melee' : run.cur.ans === 'jump' ? 'nova' : 'explode' }) };
  run.i++;
}
/** The blow arrives: ask the same question combat.js asks for every enemy. */
function strike() {
  const b = run.blow, p = G.player, d = Math.hypot(p.pos.x - foe.x, p.pos.z - foe.z);
  run.blow = null; b.arm.userData.hit = 0.25;
  api.cancelCue(b.cue);
  run.rest = run.i % run.cur.beats.length ? 0 : REST;
  if (b.ans === 'dodge' && (p.iframeT > 0 || dashed(0.5))) { if (p.iframeT > 0) api.defend(foe, 'explode', null, null); mark(false); return; }           // a dash usually ends beyond her reach
  if (d > REACH) { run.line = 'Come closer, dear. My arms are only so long.'; run.rest = REST; return; }
  if (b.ans === 'jump') {
    const fx = G.sys.fx; if (fx) fx.spawn('ring', { x: foe.x, z: foe.z, y: foe.y + 0.05, radius: 5, speed: 12, dur: 0.42, width: 0.8, color: '#5fd6e0' });
    if (p.pos.y - heightAt(p.pos.x, p.pos.z) >= 0.35 || api.defend(foe, 'nova', null, null)) mark(false); else say('Up a little sooner. It was at your ankles.');
    return;
  }
  run.tried++;
  run.judging = true;
  const n = api.stats.perfect, ok = api.defend(foe, b.ans === 'dodge' ? 'explode' : 'melee', null, null);
  run.judging = false;
  if (b.ans === 'dodge') { bump(); say('Dash as the brackets part.'); return; }
  if (ok) { run.parry++; const q = api.stats.perfect > n; if (q) run.perfect++; if (!run.cur.counter) mark(q); return; }
  if (p.iframeT > 0) { say('A dash works as well. Try the blade this time.'); return; }
  run.miss++; bump();
}
function say(t) { run.line = t; }
let dashT = -1e9;
const dashed = (s) => G.time.now - dashT < s;
/** Between blows she hops after a learner who has dashed or been pushed away. */
function follow(dt, d, p) {
  if (d <= 2.6 && d > 1.2) return;
  const yaw = G.cam.yaw || 0, gx = p.x + Math.sin(yaw) * 2.1 - foe.x, gz = p.z + Math.cos(yaw) * 2.1 - foe.z;       // to where the learner is looking, never between them and the view
  const far = Math.hypot(gx, gz) || 1, k = Math.min(1, dt * 5 / far), x = foe.x + gx * k, z = foe.z + gz * k;
  if (Math.hypot(x - run.x, z - run.z) > 7) { run.line = 'Come back a little, dear. My spring is only so long.'; return; }
  if (rig.hop <= 0) rig.hop = 0.25;
  place(x, z, foe.yaw);
}
/** She never hurts: a padded nudge. */
function bump() { const p = G.player, pl = G.sys.player, dx = p.pos.x - foe.x, dz = p.pos.z - foe.z, d = Math.hypot(dx, dz) || 1; if (pl && pl.knockback) pl.knockback(dx / d, dz / d, 2.5); }
/** index.js: a blow landed on the hero. Tells the learner whether the press was early or missing. */
export function hurt(enemy, ans, early) { if (run && enemy === foe && ans === 'parry') say(early ? 'Too soon. Wait for the ring to touch the spark.' : 'Press as the ring touches the spark.'); }

function pose(dt) {
  const r = rig, t = G.time.now, b = run && run.blow;
  r.wobV += (-r.wob * 130 - r.wobV * 5) * dt; r.wob += r.wobV * dt;                       // the spring she stands on
  if (r.hop > 0) r.hop = Math.max(0, r.hop - dt);
  const k = b ? Math.min(1, b.t / b.w) : 0;
  for (const a of [r.L, r.R]) {
    const s = a === r.R ? 1 : -1, u = a.userData; u.hit = Math.max(0, (u.hit || 0) - dt);
    let x = 0.15 * Math.sin(t * 1.6 + s), z = -s * 2.5;
    if (b && b.arm === a) { const up = Math.min(1, k * 1.5), go = Math.max(0, (k - 0.86) / 0.14); z = -s * (2.5 - 1.9 * up * (1 - go)); x = -0.9 * up + go * 2.3; }   // up and back slowly, then down all at once
    else if (u.hit > 0) { const q = u.hit / 0.25; x = 1.4 * q; z = -s * (2.5 - 1.9 * q); }
    a.rotation.x += (x - a.rotation.x) * Math.min(1, dt * 26); a.rotation.z += (z - a.rotation.z) * Math.min(1, dt * 26);
  }
  r.body.rotation.x = -0.16 * k + r.wob; r.body.rotation.z = 0.03 * Math.sin(t * 1.9);
  r.body.scale.y = 1 + 0.015 * Math.sin(t * 2.2) - 0.07 * Math.sin(k * Math.PI);
  r.body.position.y = 0.46 + Math.abs(Math.sin(r.hop * 6.28 * 2)) * 0.3;
  r.head.rotation.z = 0.06 * Math.sin(t * 0.9) + (b ? 0.1 : 0);
}

// ---------------------------------------------------------------- the first real fight
function firstFight(dt, list) {
  const w = G.world; if (!w || run) return;
  if (hintT > 0 && !hint) { hintT -= dt; if (hintT <= 0) hide(); return; }
  if (hint) {
    hintT -= dt;
    if (api.stats.parry > hint.n) { hint = null; w.timingHint = 1; paint('That is a parry.', 'Now strike back with ' + keyName('attack') + ' before it finds its feet.'); hintT = 3.5; emit('save:request', {}); }
    else if (hintT <= 0 || !G.combat.inCombat && hintT < 8) { hint = null; w.timingHint = 1; hintT = 0; hide(); }
    return;
  }
  if (w.timingHint) return;
  const th = list[0];
  if (!th || th.answer !== 'parry' || !th.src || th.src === foe || !th.src.alive) return;
  hint = { n: api.stats.parry }; hintT = 22;
  paint('A blow is coming.', cap(keyName('parry')) + (device() ? '' : ',') + ' as the gold ring closes on the spark: you turn it, and may strike back.');
  card.classList.toggle('low', false);
}
const device = () => document.documentElement.classList.contains('tc-on');

export function init(ctx, a) {
  api = a; scene = ctx && ctx.scene; if (!scene) return;
  foe = { name: 'Nanny Knock', x: AT.x, y: 0, z: AT.z, yaw: AT.yaw, height: 1.75, radius: 0.55,
    onParry: () => { rig.wobV = -5.5; if (run && !run.judging) { run.parry++; run.line = ''; if (!run.cur.counter) mark(false); } },      // a late press that still counted
    onCounter: ({ finisher }) => { rig.wobV = finisher ? -14 : -9; if (run && run.cur.counter) mark(finisher); } };
  on('player:dash', () => { dashT = G.time.now; });
  on('game:start', settle);
}
/** A journey began: she stands at her post. Also called from update(), as the journey may begin before this file has loaded. */
function settle() {
  if (run) stop(false); hint = null; hintT = 0; hide();
  if (!rig) rig = build();
  const i = it ? G.interactables.indexOf(it) : -1; if (i >= 0) G.interactables.splice(i, 1);
  it = { id: 'nanny_knock', kind: 'practice', x: AT.x, y: 0, z: AT.z, radius: 1.1, prompt: 'Practise parrying', label: 'Nanny Knock', enabled: true, auto: false, obj: null, use: () => { if (run) stop(false); else start(); return true; } };
  G.interactables.push(it); place(AT.x, AT.z, AT.yaw);
}
export function update(dt, list) {
  if (!foe || G.mode === 'title' || G.mode === 'boot') return;
  if (!rig) settle();
  const p = G.player.pos, d = Math.hypot(p.x - foe.x, p.z - foe.z);
  if (it && G.interactables.indexOf(it) < 0) G.interactables.push(it);         // the list is rebuilt with the journey
  rig.root.visible = d < 90;
  if (d < 40) pose(dt);
  if (!run) { firstFight(dt, list); clear(dt, card, fresh); fresh = false; return; }
  if (!api.armedForParry() || d > LEAVE || G.mode === 'dead') { stop(false); return; }
  if (G.mode !== 'play') return;
  foe.yaw += Math.atan2(Math.sin(Math.atan2(p.x - foe.x, p.z - foe.z) - foe.yaw), Math.cos(Math.atan2(p.x - foe.x, p.z - foe.z) - foe.yaw)) * Math.min(1, dt * 6);
  rig.root.rotation.y = foe.yaw;
  const c = run.cur, pad = c.need - run.marks.length;
  paint('Nanny Knock · ' + run.marks.length + ' of ' + c.need, run.pass ? 'Good. Again, a little differently.' : run.line || c.say(keyName), run.marks.concat(new Array(Math.max(0, pad)).fill(0)));
  if (run.blow) { run.blow.t += dt; if (run.blow.t >= run.blow.w) strike(); return; }
  follow(dt, d, p);
  if ((run.rest -= dt) > 0 || d > REACH) return;
  if (run.pass) { run.pass = false; next(); return; }
  if (c.counter && api.state().open) return;                                     // time to strike back
  swing();
}
export const status = () => ({ running: !!run, stage: run ? run.cur.id : '', marks: run ? run.marks.length : 0, need: run ? run.cur.need : 0, at: { x: foe && foe.x, z: foe && foe.z } });
