import { G } from '../../../../core.js';

/** The bar at the top of the screen and the boss song: on while this hero is in the fight, off for everyone else. */
export function bossBar(e, def, on, phase = 0) {
  const b = G.boss;
  if (on) { if (b.active && b.enemy && b.enemy !== e) return; b.active = true; b.enemy = e; b.id = def.id; b.name = def.name; b.title = def.title; b.phase = phase; }
  else if (b.id === def.id) { b.active = false; b.enemy = null; b.id = null; b.name = ''; b.title = ''; b.phase = 0; }
}
