// =============================================================================
// World: home/travel.js
// To your own house and back, from the button at the top right and from the map. creator/index.js owns the way (enter, leave) once
// it is running; before that, or without it, the homestead's gate is used and the place you left is kept in the same field.
// =============================================================================
import { G, emit } from '../../../../core.js';
import { WORLD } from '../../content/data.js';

const say = (text) => { emit('toast', { text, kind: 'warn' }); return false; };
const ownWorld = () => (G.world.ownWorld && typeof G.world.ownWorld === 'object' ? G.world.ownWorld : (G.world.ownWorld = { back: null, met: 0 }));

/** Is the hero at their own house now? */
export function atHome() { const h = G.sys.home, p = G.player.pos; return !!h && h.owns(p.x, p.z, 4); }
/** '' when travel is possible, otherwise the reason in plain words. */
export function whyNot() {
  if (!G.sys.home) return 'Your house could not be opened this time.';
  if (G.combat.inCombat) return 'Finish this fight first.';
  if (G.dialogue && G.dialogue.active) return 'Finish talking first.';
  return '';
}
/** Go home, or back to where you were. Returns true when the hero has moved. */
export function goHome() {
  const no = whyNot(); if (no) return say(no);
  const own = G.sys.homemade, home = G.sys.home, p = G.player.pos, w = ownWorld(), back = atHome();
  if (back && G.sys.net && G.sys.net.live && !(G.sys.net.homeSeat && own && own.leave)) {   // homeSeat: back to the very spot instead                // in a shared room one can jump to the village, not to any place
    home.closeTending(); G.sys.player.teleport(WORLD.spawn.x, WORLD.spawn.z, WORLD.spawn.yaw);
    emit('toast', { text: 'You are back in the village.', kind: 'info' }); return true;
  }
  if (own && own.enter && own.leave) { const r = back ? own.leave() : own.enter(); return r === true || !!(r && r.ok); }
  if (back) {
    const b = Array.isArray(w.back) && w.back.length === 3 && w.back.every(Number.isFinite) ? w.back : [WORLD.spawn.x, WORLD.spawn.z, WORLD.spawn.yaw];
    w.back = null; home.closeTending(); G.sys.player.teleport(b[0], b[1], b[2]);
  } else {
    const from = [p.x, p.z, G.player.yaw || 0].map((v) => Math.round(v * 100) / 100);
    if (!home.visit(false)) return say('Your house could not be opened this time.');
    w.back = from;
  }
  emit('save:request', {}); return true;
}
