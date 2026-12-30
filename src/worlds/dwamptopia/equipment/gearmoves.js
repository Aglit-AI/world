// =============================================================================
// gearmoves.js - what a forged weapon does beyond its numbers (GEAR.md "Forging"): the special move of its element, on the
// last blow of a normal combo, and what a boss or temple part lends it (gearparts.js MOVES, SPECIALS).
// It listens to the fight and answers with small extra hits and statuses through combat.js, so rooms check them like any other.
// =============================================================================
import { G, on, activeHeroId, weaponByUid, heightAt } from '../../../core.js';
import { WEAPONS } from '../content/data.js';
import { kitOf } from './arms.js';
import { damageEnemy, applyStatus } from '../battles/combat.js';

const swing = {};                                           // heroId -> { last: bool, used: bool }
let busy = false, faults = 0;
const forgedOf = (heroId) => { const h = G.party.heroes[heroId], w = h && weaponByUid(h.weapon), d = w && WEAPONS[w.id]; return (d && d.forged) || null; };
const near = (x, z, r, not) => G.enemies.filter((e) => e && e !== not && e.alive && !e.removed && !e.invuln && Math.hypot(e.x - x, e.z - z) <= r + (e.radius || 0.5)).slice(0, 5);
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, { y: Math.max(heightAt(o.x, o.z), 0), ...o }); };
const hurt = (e, heroId, mult, element, poise = 0, from = null) => damageEnemy(e, { heroId, mult, element, kind: 'proc', poise, noAura: true, ...(from ? { ox: from.x, oz: from.z } : {}) });
/** A shove needs a little poise damage to move a foe (combat.js); big foes only feel the hit. */
const SHOVE = 20;

const MOVE = {
  ember(e, id) {
    const x = e.x, z = e.z; fx('zone', { x, z, radius: 2.4, dur: 2.2, element: 'ember' });
    for (const t of [500, 1200, 1900]) setTimeout(() => run(() => { for (const q of near(x, z, 2.4)) hurt(q, id, 0.12, 'ember'); }), t);
  },
  rime(e) { applyStatus(e, 'slow', 2.5, 0.35); fx('ring', { x: e.x, z: e.z, radius: 1.4, dur: 0.4, element: 'rime' }); },
  volt(e, id) { const q = near(e.x, e.z, 6, e).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z))[0]; if (!q) return; hurt(q, id, 0.35, 'volt'); fx('elemBurst', { x: q.x, z: q.z, y: q.y + (q.height || 1) * 0.5, radius: 1.1, element: 'volt' }); },
  bloom(e, id) { fx('ring', { x: e.x, z: e.z, radius: 3, dur: 0.5, element: 'bloom' }); for (const q of near(e.x, e.z, 3)) hurt(q, id, 0.2, 'bloom'); },
  tide(e, id) { const p = G.player.pos; fx('ring', { x: e.x, z: e.z, radius: 2.6, dur: 0.4, element: 'tide' }); for (const q of near(e.x, e.z, 3.4)) if (Math.hypot(q.x - p.x, q.z - p.z) > 1.6) hurt(q, id, 0.08, 'tide', SHOVE, { x: 2 * q.x - p.x, z: 2 * q.z - p.z }); },
  lumen(e) { fx('ring', { x: e.x, z: e.z, radius: 2.8, dur: 0.35, element: 'lumen' }); for (const q of near(e.x, e.z, 2.8)) { applyStatus(q, 'slow', 1.5, 0.3); applyStatus(q, 'atkDown', 3, 0.15); } },
};
const gust = (x, z, id, r, not) => { fx('ring', { x, z, radius: r, dur: 0.45, element: 'none' }); for (const q of near(x, z, r, not)) hurt(q, id, 0.1, 'none', SHOVE); };
const toll = (x, z, r, not) => { fx('ring', { x, z, radius: r, dur: 0.6, element: 'tide' }); for (const q of near(x, z, r, not)) applyStatus(q, 'stagger', 0.7, 0); };
const glare = (x, z, r) => { fx('ring', { x, z, radius: r, dur: 0.35, element: 'lumen' }); for (const q of near(x, z, r)) { applyStatus(q, 'slow', 2, 0.4); applyStatus(q, 'atkDown', 2.5, 0.2); } };

function run(fn) { if (G.mode !== 'play') return; busy = true; try { fn(); } catch (err) { if (faults++ < 3) console.error('[gear] a special move failed:', err); } finally { busy = false; } }

let installed = false;
export function init() {
  if (installed) return; installed = true;
  on('action:start', (ev) => { const k = kitOf(ev.heroId), n = k && k.normal.length; swing[ev.heroId] = { last: ev.kind === 'normal' && ev.index === n - 1, heavy: ev.kind === 'charged' || ev.kind === 'plunge', used: false }; });
  on('hit', (ev) => {
    if (busy || !ev || ev.target !== 'enemy' || ev.blocked || !ev.enemy || !ev.heroId || !['normal', 'charged', 'plunge'].includes(ev.kind)) return;
    const s = swing[ev.heroId]; if (!s || s.used || !(s.last || s.heavy)) return;
    const w = forgedOf(ev.heroId); if (!w) return; s.used = true;
    const e = ev.enemy, id = ev.heroId, last = s.last && ev.kind === 'normal';
    // the hit is still being worked out: answer a moment later
    setTimeout(() => run(() => {
      const sp = w.trait && w.trait.special;
      if (last && w.elem && MOVE[w.elem]) MOVE[w.elem](e, id);
      if (sp === 'gust' && last) gust(e.x, e.z, id, 2.4); else if (sp === 'toll' && !last) toll(e.x, e.z, 4, e); else if (sp === 'glare' && last) glare(e.x, e.z, 1.6);
    }), 0);
  });
  on('defence:parry', (ev) => {
    if (!ev || !ev.perfect) return; const id = activeHeroId(), w = forgedOf(id), sp = w && w.trait && w.trait.special, p = G.player.pos; if (!sp) return;
    setTimeout(() => run(() => { if (sp === 'gust') gust(p.x, p.z, id, 4.5); else if (sp === 'toll') toll(p.x, p.z, 5); else glare(p.x, p.z, 5); }), 0);
  });
}
