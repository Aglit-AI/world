import { G, addBuff, emit, heroStats } from '../core.js';
import { roleNames, roleOf } from './playerRoles.js';
const colors = { rally:'ember', frost:'rime', thunder:'volt', ward:'lumen' };

export function soloPower(ev) {
  if (ev.kind !== 'skill' && ev.kind !== 'ult') return;
  const { x, z } = G.player.pos;
  const form = !G.sys.real && G.sys.shapes?.get();
  const role = form ? G.sys.shapes.roleOf(form.s) : roleOf(ev.heroId);
  power({ x, z, role, big:ev.kind === 'ult' });
}
export function power({ x, z, p, role, big, ally = true }) {
  if (!G.player || G.mode === 'dead' || G.mode === 'title') return;
  const caster = p == null || p === G.sys.net?.you;
  const support = role === 'ward' || role === 'rally';
  const radius = support ? (big ? 24 : 14) : (big ? 14 : 8);
  const element = colors[role], combat = G.sys.combat;
  G.sys.fx?.spawn('ring', { x, z, element, radius, dur: big ? .85 : .55 });
  if (support && ally) {
    const dur = big ? 10 : 5;
    if (role === 'ward') {
      const ward=combat.addShield({ hp:heroStats(G.player.heroId).maxHp * (big ? .55 : .23), dur, element });
      if (big && ward) ward.oneHitUntil=G.time.now+dur;
    }
    else addBuff({ id:'partySong', name:roleNames.rally, stats:{ atkPct:big ? .25 : .12, moveSpd:big ? .18 : .1 }, dur });
    G.sys.fx?.spawn('aura', { follow:G.player, element, dur:1.2, count:8 });
  } else if (!support && caster) {
    // Only the caster sends status changes through the normal combat relay.
    let remaining = 10;
    for (const e of G.enemies) {
      if (!e.alive || e.removed || e.hidden || e.invuln || !e.aggro || Math.hypot(e.x-x,e.z-z) > radius + (e.radius || 0)) continue;
      if (role === 'frost' || e.boss) combat.applyStatus(e, 'slow', big ? 4 : 2.5, e.boss ? .22 : .5);
      else combat.applyStatus(e, 'stagger', big ? 1.8 : .85, 0);
      if (!--remaining) break;
    }
  }
  if (caster || (support && ally)) emit('toast', { text:(caster ? '' : G.sys.net.nameOf(p) + ' · ') + roleNames[role] + (big && role==='ward' ? ' · next hit blocked' : '') + (big ? ' ✦' : ''), kind:'good' });
}
