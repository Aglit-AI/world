// =============================================================================
// monsters/lowlands/index.js — the monsters of the marsh and the badlands. src/worlds/dwamptopia/creatures/enemies.js runs them like every other foe; this gives it
// their bodies, their voices, and the flash that tells you a weak spot was found. Numbers and homes: data.js.
// =============================================================================
import { on } from '../../../../../core.js';
import { spawn } from '../../../../../rendering/fx.js';
import { say } from './sound.js';
import { open } from './weak.js';
import { heard } from './kit.js';
import { cue, swing, gather } from './impact.js';
import * as marsh from './marsh.js';
import * as ferrygrudge from './ferrygrudge.js';
import * as badlands from './badlands.js';
import * as lintelgrim from './lintelgrim.js';

/** enemies.js calls this once: its tables of bodies, motions, ink widths and step speeds. */
export function install({ BUILD, ANIM, OUTLINE, CADENCE }) {
  for (const m of [marsh, ferrygrudge, badlands, lintelgrim]) { Object.assign(BUILD, m.BUILD); Object.assign(ANIM, m.ANIM); }
  Object.assign(OUTLINE, { lillop: 0.017, tottereed: 0.019, mirebellow: 0.022, ferrygrudge: 0.034, quernling: 0.019, ashkite: 0.018, flintpeck: 0.016, whorlbore: 0.018, lintelgrim: 0.038 });
  Object.assign(CADENCE, { lillop: 1.2, tottereed: 0.95, mirebellow: 0.75, ferrygrudge: 0.6, quernling: 1.1, ashkite: 1, flintpeck: 1.7, whorlbore: 0.95, lintelgrim: 0.45 });
  Object.assign(heard, { cue, swing, gather });
  const mine = (e) => (e && e.def && e.def.tag === 'lowland' ? e.def.model.kind : null);
  on('enemy:aggro', (p) => { const e = p && p.enemy, k = mine(e); if (k) say(k, 'see', e.x, e.z); });
  on('enemy:attack', (p) => { const e = p && p.enemy, k = mine(e); if (k && p.phase === 'windup') say(k, 'warn', e.x, e.z, p.attack.windup, p.attack.id); });
  on('enemy:killed', (p) => { const e = p && p.enemy, k = mine(e); if (k) say(k, 'fall', e.x, e.z); });
  on('hit', (p) => {
    const e = p && p.target === 'enemy' && p.enemy; if (!mine(e) || !(p.amount > 0) || p.shield || !open(e)) return;
    const t = performance.now(); if (t - (e._softT || 0) < 250) return; e._softT = t;
    spawn('hitSpark', { x: e.x, y: e.y + e.height * 0.6, z: e.z, element: 'lumen', heavy: true, crit: true });
  });
}
