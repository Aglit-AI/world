// worldboss/drama.js: desperation, on both sides, for any great foe.
//
//   drama.update(dt)                       once a frame (enemies.js does it)
//   drama.last.begin(e, { focus, by })     the foe starts its last resort. focus: the share of its whole health that breaks it off.
//   drama.last.broken(e)                   true once that much has been taken since it began, or somebody parried it. Every screen
//                                          works it out from the health the server keeps, so all agree and nobody can claim it.
//   drama.last.from(e), last.turned(e)     for a foe with a lead: the one number that has to travel, and a parry seen elsewhere
//   drama.last.wear(e, share)              something else than blows wears it down as well (light on a shadow): 1 = all of it
//   drama.last.end(e)                      it struck, or it was stopped
//   drama.fall(e)                          the last blow has landed: the picture leans in. Time itself slows only when playing alone
//   drama.hero                             { low: 0..1, ready }   how near to defeat this hero is, and whether the comeback waits
// Said to others:  'drama:hero' { on, level }   'drama:foe' { id, stage: 'last' | 'off' }  (both once a second while they last)
//                    'drama:final' { enemy, on, broken }
//
// The hero's comeback: near defeat in a great fight, the next parry or perfect dodge fills the breath and most of the burst. It adds no
// damage, so the limits in referee.js stand as they are. It comes once, and again only after the hero has recovered.
import { G, on, emit, heroStats, activeHeroId } from '../../../../core.js';
import { clamp01, smooth } from './motion.js';

const LOW = 0.34, WELL = 0.55, AGAIN = 30, NEAR = 60, ENERGY = 0.5;
export const hero = { low: 0, ready: true };
const S = { said: false, at: -1e9, beat: 0, foe: null, stage: 'off', slow: 0, lean: 0, dom: null, told: 0, toldFoe: 0 };
const finals = new Map();           // foe -> { hp, focus, parried }
const ended = new Map(), late = new Set(), LATE = 1.2;     // last resorts that ran out a moment ago: a friend's parry travels for a while

const calm = () => G.settings.flashes === 'reduced';
const still = () => (G.settings.shake === undefined ? 1 : Math.max(0, Math.min(1, +G.settings.shake || 0)));
const live = () => !!(G.sys.net && G.sys.net.live);
const near = (e, r) => !!e && e.alive && !e.removed && Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < r;
/** The great foe being fought: a boss, or a strong one with a last part of its own (data.js: worn). */
const foe = () => { const b = G.boss, e = b && b.active ? b.enemy : null; if (near(e, NEAR)) return e; const h = G.sys.hunt, c = h && h.core; if (c && h.beast && h.beast.aware && near(c, 28)) return c; for (const q of G.enemies) if (q.def && q.def.worn && q.aggro && near(q, 28)) return q; return null; };

function dom() {
  if (S.dom) return S.dom;
  const root = document.getElementById('ui-root'); if (!root) return null;
  const el = document.createElement('div'); el.className = 'drama'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
  el.innerHTML = '<div class="drama-edge" style="position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse 62% 66% at 50% 52%,transparent 45%,rgba(14,8,26,.62) 82%,rgba(10,5,18,.9) 100%)"></div>' +
    '<div class="drama-final" style="position:absolute;left:50%;top:92px;width:min(300px,58vw);transform:translateX(-50%);opacity:0;transition:opacity .15s;text-align:center;font:700 15px var(--f-body,sans-serif);color:#ffe9c0;text-shadow:0 1px 3px #000">' +
    '<span></span><div style="height:4px;margin-top:4px;background:rgba(10,6,20,.7)"><i style="display:block;height:100%;background:#ffb14a;transform-origin:0 50%"></i></div></div>';
  root.appendChild(el);
  return (S.dom = { edge: el.querySelector('.drama-edge'), final: el.querySelector('.drama-final'), word: el.querySelector('span'), bar: el.querySelector('i') });
}

// ---- the foe's last resort -----------------------------------------------------------------------------------------------------
export const last = {
  /** from: the share of its health it began with, when another game started it (last.from there; one number in the lead's word). */
  begin(e, { focus = 0.04, by = 'Break its focus', from } = {}) { finals.set(e, { hp: from > 0 ? from * e.maxHp : e.hp, focus, by, parried: false, worn: 0 }); emit('drama:final', { enemy: e, on: true, broken: false }); },
  left(e) { const f = finals.get(e); return f ? clamp01(1 - (f.hp - e.hp) / (f.focus * e.maxHp) - f.worn) : 1; },
  wear(e, share) { const f = finals.get(e); if (f) f.worn += share; },
  broken(e) { const f = finals.get(e); return !!f && (f.parried || last.left(e) <= 0); },
  from(e) { const f = finals.get(e); return f ? f.hp / e.maxHp : 0; },
  /** Its last blow was parried. Parries by this hero, and of the monsters of a room, are heard here already; a boss with a lead passes on its POKE.PARRY. */
  turned(e) {
    const f = finals.get(e); if (f) { f.parried = true; return; }
    if (G.time.now - (ended.get(e) ?? -9) < LATE) { ended.delete(e); late.add(e); emit('drama:final', { enemy: e, on: false, broken: true }); }
  },
  /** true once: a friend parried it, and word came just after it had ended here. The foe tips over then. */
  late(e) { return late.delete(e); },
  end(e, broken = false) { if (!finals.delete(e)) return; late.delete(e); if (broken) ended.delete(e); else ended.set(e, G.time.now); emit('drama:final', { enemy: e, on: false, broken }); },
};

// ---- the hero -------------------------------------------------------------------------------------------------------------------
function comeback() {
  if (!hero.ready || hero.low < 0.05 || !foe()) return;
  hero.ready = false; S.at = G.time.now;
  const p = G.player, cb = G.sys.combat, id = activeHeroId(), h = G.party.heroes[id];
  p.stamina = p.maxStamina || p.stamina;
  if (cb && cb.addEnergy && h) cb.addEnergy(id, 100 * ENERGY);
  const df = G.sys.defence; if (df && df.lift) df.lift({ opening: 1 });          // this one counter stays open longer
  emit('toast', { text: 'Not yet! Breath and burst come back.', kind: 'good' });
  emit('drama:comeback', { heroId: id });
}

/** The last blow. where: the camera leans in; alone, time holds its breath as well. */
export function fall(e) {
  if (Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) > NEAR) return;
  last.end(e); S.lean = 1; if (!live()) S.slow = 0.0001;
}

export function update(dt) {
  if (!G.party || !G.player) return;
  const id = activeHeroId(), h = G.party.heroes[id], e = foe(), d = dom();
  const frac = h && h.hp > 0 ? h.hp / heroStats(id).maxHp : 1;
  const want = e && G.mode === 'play' ? smooth((LOW - frac) / (LOW - 0.08)) * 0.75 + (frac < LOW ? 0.25 : 0) : 0;
  hero.low += (want - hero.low) * (1 - Math.exp(-4 * dt)); if (hero.low < 0.005) hero.low = 0;
  if (!hero.ready && ((frac > WELL && G.time.now - S.at > 4) || G.time.now - S.at > AGAIN || !e)) hero.ready = true;
  const loud = hero.low > 0.05;
  const now = performance.now(), again = now - S.told > 1000;                       // said again every second: the sounds stop by themselves after three (sounds/drama.js)
  if (loud !== S.said || (loud && again)) { S.said = loud; S.told = now; emit('drama:hero', { on: loud, level: hero.low }); }
  // the foe: which part of its life it is in, for the music
  const stage = e && e.hp / e.maxHp <= 1 / 3 ? 'last' : 'off';
  if (stage !== S.stage || (stage === 'last' && (e !== S.foe || now - S.toldFoe > 1000))) { const was = S.foe; S.stage = stage; S.foe = e; S.toldFoe = now; emit('drama:foe', { id: e ? e.defId : was ? was.defId : null, stage }); }
  for (const f of finals.keys()) if (!f.alive || f.removed) last.end(f);
  for (const [f, t] of ended) if (G.time.now - t >= LATE) { ended.delete(f); late.delete(f); }
  // the picture: the edges close in, and with full effects they breathe with the heart
  S.beat += dt * (1.15 + 0.7 * hero.low);
  if (d) {
    const k = S.beat % 1, pulse = calm() ? 0 : Math.exp(-k * 9) + 0.6 * Math.exp(-Math.abs(k - 0.26) * 12);
    const o = Math.round(hero.low * (0.78 + 0.18 * pulse) * 50) / 50; if (o !== S.o) { S.o = o; d.edge.style.opacity = o; }
    const f = e && finals.get(e), show = f ? 1 : 0; if (show !== S.show) { S.show = show; d.final.style.opacity = show; }
    if (f) { if (S.by !== f.by) { S.by = f.by; d.word.textContent = f.by; } d.bar.style.transform = 'scaleX(' + last.left(e).toFixed(3) + ')'; }
  }
  if (S.lean > 0) { S.lean = Math.max(0, S.lean - dt / 1.1); if (G.cam) G.cam.fov -= 1.1 * still() * Math.sin(S.lean * Math.PI) * Math.min(1, dt * 60); }
  if (S.slow > 0) {                          // real seconds: enemies.js hands on slowed ones, so they are made whole again
    S.slow += dt / Math.max(0.05, G.time.scale || 1);
    const k = smooth((S.slow - 0.55) / 0.5); G.time.scale = live() || G.mode !== 'play' ? 1 : 0.22 + 0.78 * k;
    if (S.slow > 1.05 || live() || G.mode !== 'play') { S.slow = 0; G.time.scale = 1; }
  }
}

on('defence:parry', (p) => { if (p && p.enemy) last.turned(p.enemy); comeback(); });
on('defence:clean', () => comeback());
on('net:parry', (m) => { if (!m || m.c !== 0) return; for (const e of [...finals.keys(), ...ended.keys()]) if (e._net && e._net.id === m.e) last.turned(e); });      // a friend turned it
on('party:wiped', () => { hero.low = 0; if (S.stage === 'last') { S.stage = 'off'; emit('drama:foe', { id: S.foe ? S.foe.defId : null, stage: 'off' }); } S.o = 0; S.show = 0; if (S.dom) { S.dom.edge.style.opacity = 0; S.dom.final.style.opacity = 0; } emit('drama:hero', { on: false, level: 0 }); S.said = false; });
