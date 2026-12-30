// hunts/together.js: hunting one great beast with friends. hunt.js asks it what is shared; server/hunts.mjs keeps what is fair.
//
//   You see a friend's beast when you are near it, and your first blow (or trap, or spear) makes you a hunter. No button.
//   shared()   this beast belongs to several players: the server has its health.
//   mirror()   another page leads it: it is moved by follow.js, and what happens to it here is told to that page.
// The taker's page leads first. When it goes quiet (left, lost the line, a menu open) the server names another hunter's page.
// A friend's run is an ordinary run marked `guest`: it is never saved as a hunt of one's own, and `kept` holds the writ it interrupted.
import { G, on, emit } from '../../../../core.js';
import { ELEMENT_IDS } from '../../content/data.js';
import { HUNTS, HUNT_TOOLS } from '../huntdata.js';
import { inner } from '../beasts.js';
import * as drama from '../../battles/worldboss/drama.js';
import * as heroes from '../../../../net/heroes.js';
import { ASK_LIST, BIT, SHOWN, STATES, TOLL_LIST } from './wire.js';
import { lead, picture, setCore, unlead } from './follow.js';

const SEE = 90, UNSEE = 130, OPEN_R = 105, SEND = 160, FLUSH = 180, QUIET = 15000, ASK_AGAIN = 6000;
const ELS = ['none', ...ELEMENT_IDS];
const known = new Map();                // number of a hunt -> { o, b, hard, x, z, hp, max, s: last picture, at }
const S = { o: -1, joined: false, boss: -1, party: [], prey: -1, M: null, W: { gn: 0, gest: '', gT: 0 }, sendT: 0, sig: '', openT: 0, joinT: 0, askT: 0, paid: null, shy: new Map(), flushT: 0, told: new Set() };
const Q = new Map();                    // part -> the blows not sent yet
let sent = [];                          // { d, t }: my blows the server has not answered
let I = null;                           // what hunt.js lends: see init there

const now = () => performance.now();
const net = () => G.sys.net;
const live = () => !!(net() && net().live && net().link);
const me = () => net().link.you;
const say = (m) => live() && net().link.send(m);
const dist = (x, z) => Math.hypot(x - G.player.pos.x, z - G.player.pos.z);
const toast = (text, kind = 'info') => emit('toast', { text, kind });
const nameOf = (slot) => (net().nameOf ? net().nameOf(slot) : 'A friend');
const running = (r) => !!r && (r.phase === 'track' || r.phase === 'fight');

export const shared = () => S.o >= 0;
export const mirror = () => S.o >= 0 && !(S.joined && live() && S.boss === me());
export const hunters = () => (S.o >= 0 ? S.party : []);

/** Does a great beast that somebody else hunts fight within r metres of here? Also known to a player who has no part in that hunt. */
export function fightNear(x, z, r) {
  for (const k of known.values()) if (k.s && k.s.f & BIT.AWARE && STATES[k.s.s] !== 'leave' && now() - k.at < 3000 && Math.hypot(k.x - x, k.z - z) < r) return true;
  return false;
}

/** For checks: G.sys.hunt.debug.shared() */
export const peek = () => ({ o: S.o, joined: S.joined, lead: S.boss, party: S.party, prey: S.prey, known: [...known.keys()], said: said.slice() });
const said = [];
export function init(inner) {
  I = inner; setCore(() => I.R.core);
  on('net:hunt', hear);
  on('defence:parry', (p) => { if (S.o >= 0 && S.joined && p && p.enemy && p.enemy === I.R.core) say({ t: 'hdo', o: S.o, k: 'parry' }); });
  on('mode:changed', (e) => { if (e && e.mode === 'title') reset(); });
  on('game:start', reset);
}
function reset() { S.o = -1; S.joined = false; S.boss = -1; S.party = []; S.prey = -1; S.M = null; S.paid = null; S.openT = 0; Q.clear(); sent = []; }

// ---- what hunt.js asks -------------------------------------------------------------------------------------------------------------
const entry = (i) => { let q = Q.get(i); if (!q) Q.set(i, q = { d: 0, w: 0, t: {}, s: 0, z: 1, e: 0 }); return q; };
/** The hero hurt the beast. true: it is led elsewhere, so nothing more happens to it here. */
export function struck(dmg, i, element, sneak, dot) {
  if (S.o < 0) return false;
  const q = entry(i); q.d += dmg; if (sneak) q.s = 1; if (!dot) q.z = 0; q.e = Math.max(0, ELS.indexOf(element));
  return mirror();
}
export function wear(i, amount) { if (S.o < 0) return false; entry(i).w += amount; return mirror(); }
export function toll(id, amount, i) { if (!mirror()) return false; const q = entry(i >= 0 ? i : 0), k = TOLL_LIST.indexOf(id); if (k >= 0) q.t[k] = (q.t[k] || 0) + amount; return true; }
/** Something of mine wants the beast to do this. */
export function ask(name, arg) {
  const c = ASK_LIST.indexOf(name); if (c < 0 || !join()) return c >= 0;
  const m = { t: 'hdo', o: S.o, k: 'ask', c, d: (arg && arg.dur) || 0 };
  if (arg && arg.x !== undefined) { m.x = arg.x; m.z = arg.z; }
  return say(m);
}
export function used(tool, x, z, yaw) { const i = SHOWN.indexOf(tool.id); if (S.o >= 0 && i >= 0) { join(); say({ t: 'hdo', o: S.o, k: 'use', i, x, z, w: Math.atan2(Math.sin(yaw), Math.cos(yaw)) }); } }
export function sprung(x, z) { if (S.o >= 0) say({ t: 'hdo', o: S.o, k: 'sprung', x, z }); }
/** The leader's beast goes after the hunter the server names; when it names nobody in sight, after the nearest one standing. */
export function target(out) {
  if (S.o < 0 || !S.joined || !live()) return false;
  const h = G.party.heroes[G.player.heroId], fit = G.mode === 'play' && h && h.hp > 0;
  let f = S.prey >= 0 && S.prey !== me() ? heroes.get(S.prey) : null;
  if (f && (!f.seen || f.dead)) f = null;
  if (!f && !fit) for (const p of S.party) { const q = p !== me() && heroes.get(p); if (q && q.seen && !q.dead && (!f || near(q) < near(f))) f = q; }
  if (!f) return false;
  out.x = f.pos.x; out.y = f.pos.y; out.z = f.pos.z; out.vx = 0; out.vz = 0; out.kind = 'hero';
  return true;
}
const near = (q) => Math.hypot(q.pos.x - I.R.b.x, q.pos.z - I.R.b.z);
/** This hunter's own hunt is over (failed, given up): the others go on. */
export function left() { if (S.o >= 0) { say({ t: 'hleave' }); S.shy.set(S.o, now() + 60000); } reset(); }

/** The first blow makes a hunter. true once the server has said yes. */
function join() {
  if (S.o < 0) return false;
  if (S.joined) return true;
  if (now() > S.askT) { S.askT = now() + 1500; if (!S.joinT) S.joinT = now(); say({ t: 'hjoin', o: S.o }); }
  return true;                                                  // messages arrive in order: what follows the wish to join comes after it
}

// ---- what the server says ----------------------------------------------------------------------------------------------------------
function hear(m) {
  if (m.t !== 'hpos' && m.t !== 'hhp' && m.t !== 'hh') { said.push(m.t + ' ' + m.o + (m.why ? ' ' + m.why : '') + (m.d !== undefined ? ' d' + m.d : '')); if (said.length > 12) said.shift(); }
  const k = known.get(m.o), run = I.curRun(), mine = m.o === S.o && S.o >= 0;
  switch (m.t) {
    case 'hunt': {
      const was = k || { s: null, at: 0 };
      known.set(m.o, Object.assign(was, { o: m.o, b: m.b, hard: !!m.h, x: m.x, z: m.z, hp: m.hp, max: m.max }));
      if (m.o !== S.o && !S.told.has(m.o) && dist(m.x, m.z) > SEE * 0.6 && I.data(m.b)) { S.told.add(m.o); toast('A hunt is on nearby: ' + I.data(m.b).name + '. Strike the beast to help.'); }
      break;
    }
    case 'hin':
      if (m.o >= 0) { if (S.o !== m.o) start(m.o); S.joined = true; break; }
      if (S.paid && running(run)) { fall(); break; }
      if (S.o >= 0 && S.joined) apart(); else if (S.o >= 0) S.o = -1;
      known.clear(); S.openT = now() + 3000;                      // first hear whether a friend hunts the same beast here
      break;
    case 'hparty': {
      if (!mine) break;
      const was = S.party, had = S.joined; S.party = m.l; S.joined = m.l.includes(me()); S.boss = m.d;
      if (S.joined && !had) { S.joinT = 0; if (run && run.guest && !run.fed) { run.fed = true; I.restock(); toast('You are in the hunt.', 'good'); } }
      if (had || was.length) for (const p of m.l) if (p !== me() && !was.includes(p)) toast(nameOf(p) + ' joins the hunt.', 'good');
      break;
    }
    case 'hhp': health(m, mine, k); break;
    case 'hpos': {
      if (!k) break;
      const t = now(), gap = (t - k.at) / 1000, a = k.s;
      k.x = m.x; k.z = m.z;
      if (m.s === undefined) break;
      const v = a && gap > 0.04 && gap < 0.6 ? 1 / gap : 0;
      k.vx = v ? (m.x - a.x) * v : 0; k.vz = v ? (m.z - a.z) * v : 0; if (Math.hypot(k.vx, k.vz) > 20) k.vx = k.vz = 0;
      k.s = m; k.at = t; k.fresh = true;
      break;
    }
    case 'htg': if (mine) S.prey = m.p; break;
    case 'hh': if (mine && !mirror() && I.R.b) I.blowFrom(m, TOLL_LIST, ELS[m.e] || 'none'); break;
    case 'hdo': if (mine) did(m); break;
    case 'hreward': S.paid = m; if (!(running(run) && run.beastId === m.b && I.R.b)) { S.paid = null; I.payLate(m.b, m.n || 0); } else if (S.o < 0) fall(); break;
    case 'hend':
      known.delete(m.o); S.told.delete(m.o);
      if (!mine) break;
      if (m.why === 'quelled') { if (S.paid || !run || !run.guest) fall(); else { reset(); I.partGuest(); } } else if (m.why === 'out') { S.shy.set(m.o, now() + 20000); reset(); if (run && run.guest) I.partGuest(); } else apart();
      break;
    default: break;
  }
}
function fall() { const n = S.paid ? S.paid.n || 0 : -1; reset(); I.fall(n); }
function did(m) {
  const b = I.R.b; if (!b) return;
  if (m.k === 'use') { const t = HUNT_TOOLS[SHOWN[m.i]]; if (t) I.toolFrom(t, m.x, m.z, m.w); }
  else if (m.k === 'sprung') I.trapGone(m.x, m.z);
  else if (m.k === 'parry') {
    const core = I.R.core; if (!core) return;
    drama.last.turned(core); if (mirror() || b.state !== 'fight') return;      // the leading page tips it over, also when word came just after the blow
    if (b._.final) b._.turned = true; else if (drama.last.late(core)) inner.toState(b, 'topple', inner.LAST.open, 'stand');
  }
  else if (m.k === 'ask' && !mirror()) I.askFrom(ASK_LIST[m.c], { dur: m.d, x: m.x, z: m.z });
}
/** The server's word on its health, less what I have dealt since and it has not counted yet. */
function health(m, mine, k) {
  if (k) { k.hp = m.hp; k.max = m.max; }
  if (!mine) return;
  if (m.by === me()) sent.shift(); else if (m.by >= 0 && I.R.b) I.R.b.hitFlash = 0.6;
  if (m.w > 0 && m.by !== me() && I.R.core) drama.last.wear(I.R.core, m.w / (m.max * 0.015));
  put(m.hp, m.max);
}
function put(hp, max) {
  const run = I.curRun(); if (!running(run)) return;
  if (run.beast.maxHp !== max) I.setMax(max);
  let open = 0; for (const q of sent) open += q.d; for (const q of Q.values()) open += q.d;
  const b = I.R.b, low = b && b.holdOn && b.state !== 'held' ? Math.min(hp, max * 0.05) : 1;
  run.beast.hp = Math.max(1, Math.min(hp, Math.max(low, hp - open))); if (b) b.frac = run.beast.hp / max;
}

// ---- in and out --------------------------------------------------------------------------------------------------------------------
/** Take part in hunt o: with the own writ when it is for the same beast, else as a friend. */
function start(o) {
  const k = known.get(o), run = I.curRun();
  S.o = o; S.joined = false; S.boss = -1; S.party = []; S.prey = -1; S.joinT = 0; S.askT = 0; S.paid = null; S.sig = ''; Q.clear(); sent = [];
  if (k && k.s) settle(k, run);
}
/** Everything a friend's page needs to show the beast, once its first picture is here. */
function settle(k, run) {
  if (!(running(run) && run.beastId === k.b)) {
    if (run && run.phase !== 'taken') { reset(); return; }
    const all = Object.values(HUNTS).filter((w) => w.beast === k.b), w = all.find((q) => !!q.hard === k.hard) || all[0];
    if (!w) { reset(); return; }
    I.guest(w, k, run);
  } else if (I.R.b && Math.hypot(I.R.b.x - k.s.x, I.R.b.z - k.s.z) > 12) { I.R.b.x = k.s.x; I.R.b.z = k.s.z; }
  put(k.hp, k.max);
}
/** The room is gone or the hunt is no longer shared: a taker goes on alone, a friend is done. */
function apart() {
  const run = I.curRun(); reset(); S.openT = now() + 3000;
  if (run && run.guest) { toast('The hunt is over.'); I.partGuest(); } else if (I.R.b && I.R.b._.mirror) lead(I.R.b);
}

// ---- every frame of play (hunt.js: simulate) ---------------------------------------------------------------------------------------
export function step() {
  const run = I.curRun(), t = now();
  if (!live()) { if (S.o >= 0) apart(); known.clear(); if (run && run.guest && running(run)) I.partGuest(); return; }
  if (S.o < 0) { seek(run, t); return; }
  const k = known.get(S.o), b = I.R.b;
  if (!k) return;
  if (!b || !run) { if (k.s && (!run || run.phase === 'taken')) settle(k, run); return; }
  if (!running(run)) return;
  // whose page leads
  const M = S.M || (S.M = { s: null, at: 0, vx: 0, vz: 0, fresh: false });
  if (mirror()) {
    if (!b._.mirror) unlead(b, M);
    if (k.fresh) { k.fresh = false; M.fresh = true; M.s = k.s; M.at = k.at; M.vx = k.vx || 0; M.vz = k.vz || 0; if (k.s.s !== undefined) told(run, b, k.s); }
    if (t - k.at > QUIET && run.guest) { left(); I.partGuest(); return; }
  } else {
    if (b._.mirror) lead(b);
    if (net().link.status === 'on') speak(run, b, t);
  }
  if (run.guest && dist(b.x, b.z) > (S.joined ? UNSEE + 60 : UNSEE)) { left(); I.partGuest(); return; }
  if (Q.size && t > S.flushT) flush(t);
  while (sent.length && t - sent[0].t > 1500) { sent.shift(); if (!sent.length) put(k.hp, k.max); }
  if (S.joinT && t - S.joinT > 2500) { S.joinT = 0; S.askT = t + ASK_AGAIN; Q.clear(); sent = []; put(k.hp, k.max); toast('This hunt has four hunters already.', 'warn'); }
}
/** Not in a hunt: is there one to see, or is my own beast to be shown to the others? */
function seek(run, t) {
  const own = running(run) && !run.guest;
  if (!run || run.phase === 'taken' || own) {
    let best = null, bd = SEE;
    for (const k of known.values()) { const d = dist(k.x, k.z); if (k.s && t - k.at < 3000 && d < bd && !(S.shy.get(k.o) > t) && (!own || run.beastId === k.b)) { bd = d; best = k; } }
    if (best && G.mode === 'play') { start(best.o); return; }
  }
  const b = I.R.b;
  if (own && b && t > S.openT && dist(b.x, b.z) < OPEN_R && b.state !== 'leave') {
    S.openT = t + 5000;
    const base = Math.round(run.beast.base || (run.beast.base = run.beast.maxHp)), m = { t: 'hopen', b: run.beastId, hp: base, x: b.x, z: b.z, hard: run.hard ? 1 : 0 }, f = run.beast.hp / run.beast.maxHp;
    if (f < 0.999) m.f = f;
    say(m);
  }
}
/** The leading page's word: a few times a second, and at once when the beast begins something. */
function speak(run, b, t) {
  const sig = b.state + b.atkSerial + (b.atk ? 'a' : '') + b._.gest + b.holdOn;
  if (t - S.sendT < SEND && sig === S.sig) return;
  const m = picture(b, Math.max(0, run.limit - run.t), S.W); if (!m) return;
  S.sendT = t; S.sig = sig; say(m);
}
/** What the leader's picture says about the hunt itself: broken parts, the time left. */
function told(run, b, s) {
  if (run.guest) run.limit = run.t + s.l;
  I.parts(s.p);
  if (s.c && b.scale !== s.c && STATES[s.s] !== 'leave') { b.scale = s.c; run.beast.scale = s.c; b._.r.dirty = true; }
}
function flush(t) {
  if (net().link.status !== 'on') { if (Q.size) Q.clear(); return; }
  if (!S.joined) join();
  S.flushT = t + FLUSH;
  const run = I.curRun(), cap = Math.ceil(run.beast.maxHp * 0.05);
  let n = 0;
  for (const [i, q] of Q) {
    if (n >= 3) break;
    const d = Math.min(cap, Math.round(q.d)), tl = Object.entries(q.t).slice(0, 3).map(([k, v]) => [+k, Math.min(1000, Math.round(v * 10) / 10)]), w = Math.round(q.w);
    q.d -= d; q.w = 0; q.t = {}; n++;
    if (q.d < 1) Q.delete(i);
    if (d <= 0 && !tl.length && !(w > 0)) continue;
    if (say({ t: 'hhit', o: S.o, d, i, w, tl, s: q.s, z: q.z, e: q.e })) sent.push({ d, t });
  }
}
