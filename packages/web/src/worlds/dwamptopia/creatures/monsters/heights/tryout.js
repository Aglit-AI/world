// Trying the monsters of the heights in the real game, alone. Not loaded by the game. In the page's console:
//   T = await import('/src/worlds/dwamptopia/creatures/monsters/heights/tryout.js'); await T.ready(); T.fight('skirlsack'); T.line(['skirlsack', 'stonelull', 'glissel'])
const G = window.__game, D = window.__dbg, wait = (ms) => new Promise((r) => setTimeout(r, ms)), { sin, cos, atan2, hypot } = Math;
let H = null, I = null, K = null, C = null, S = null;
const me = () => G.party.heroes[C.activeHeroId()], full = () => { me().hp = C.heroStats(C.activeHeroId()).maxHp; };

/** The game loads them itself once its hook is in; before that they are hung beside the great foes here. */
export async function ready() {
  I = await import('../../../../../mechanics/controls/input.js'); C = await import('../../../../../core.js'); S = await import('../../slimes.js'); K = (await import('./kinds.js')).KINDS; const { FOES } = await import('../../../battles/worldboss/foes.js'), { HEIGHTS_FOES } = await import('./kinds.js');
  for (let i = 0; i < 40 && !G.sys.worldboss; i++) await wait(250);
  Object.assign(FOES, HEIGHTS_FOES); H = G.sys.heights || await import('./index.js');
  if (!G.sys.heights) { H.init({ scene: G.three.scene }); const was = G.sys.worldboss; G.sys.worldboss = { ...was, update(dt) { was.update(dt); H.update(dt); } }; G.sys.heights = { update() {} }; }
  return Object.keys(K).length;
}
const at = (M, d, side = 0) => { const a = M.yaw + side; D.tp(M.x + sin(a) * d, M.z + cos(a) * d, a + Math.PI); };
function call(id) {
  const k = K[id]; D.time(11); D.tp(k.home.x, k.home.z); D.step(20); H.debug.bring(id, k.big ? 12 : 7); D.step(4);
  return H.debug.all.find((M) => M.k.id === id && M.e);
}
/** Every blow twice: standing still (it must hurt) and stepping aside once the mark lies (it must not). Then a fight to its fall. */
export function fight(id) {
  const M = call(id), k = K[id], r = { id, moves: {} }; if (!M) return id + ': never came'; full(); H.debug.wake(id);
  const others = H.debug.all.filter((o) => o !== M && o.k.id === id); for (const o of others) { o.h.x += 60; o.x += 60; }
  for (const mv in k.moves) {
    const m = k.moves[mv], q = [];
    for (const dodge of [false, true]) {
      M.ph = 'chase'; M.t = 0; at(M, Math.min(m.range * 0.6, 5)); D.step(2); full(); D.step(1); H.debug.blow(id, mv); const h0 = me().hp; let warn = 0, n = 0;
      if (dodge) { D.step(20); const a = M.yaw + Math.PI / 2, p = G.player.pos; const far = m.shape === 'circle' || m.shape === 'ring' ? m.range + 1.5 : (m.r || m.width || m.range) + 2; if (m.shape === 'circle' || m.shape === 'ring') at(M, far, Math.PI); else if (m.shape === 'rain') at(M, m.range + 8, Math.PI); else D.tp(p.x + sin(a) * far * 1.5, p.z + cos(a) * far * 1.5); }
      while ((M.ph === 'windup' || M.ph === 'active') && n++ < 260) { if (M.ph === 'windup') warn++; if (!dodge) { const p = G.player; p.iframeT = 0; } D.step(1); }
      D.step(3); q.push(Math.round(h0 - me().hp)); if (!dodge) q.push(+(warn / 60).toFixed(2));
    }
    r.moves[mv] = `still ${q[0]}, warned ${q[1]} s, aside ${q[2]}`;
  }
  M.e.hp = M.e.maxHp; let t = 0, wasted = 0, broke = 0, up = 0; const bag0 = k.mats.map((q) => G.inv.items[q.id] || 0);
  while (!M.gone && t < 60 * 90) {
    full(); const p = G.player.pos, d = hypot(p.x - M.x, p.z - M.z), reach = k.weak.when === 'under' ? 0.8 : k.stats.radius + 1.3;
    if (d > reach + 1 && M.ph !== 'active') at(M, reach, k.weak.when === 'behind' ? Math.PI : 0.3); G.player.yaw = atan2(M.x - p.x, M.z - p.z);
    I.setVirtualButton('attack', t % 20 < 6); D.step(2); t += 2; if (M.broke && !broke) broke = t; if (M.e && M.e.hp === M.e.maxHp) wasted = t; up = Math.max(up, M.up);
  }
  I.setVirtualButton('attack', false); for (let i = 0; i < 12; i++) { D.tp(M.x + (i % 3 - 1), M.z); D.step(20); }
  const bag1 = k.mats.map((q) => G.inv.items[q.id] || 0);
  return { ...r, fell: M.gone, seconds: Math.round(t / 60), firstHurt: +(wasted / 60).toFixed(1), brokeAt: broke ? Math.round(broke / 60) : null, highest: +up.toFixed(1), loot: bag1.map((v, i) => v - bag0[i]), cleared: !M.e };
}
/** Some of them in a row before the camera, with a slime at the end of the row. */
export function line(ids, gap = 3, d = 7, pose = null) {
  const p = G.player.pos, y = G.cam.yaw, rx = cos(y), rz = -sin(y);
  ids.forEach((id, i) => { H.debug.bring(id, 8); const M = H.debug.all.find((q) => q.k.id === id), s = (i - (ids.length - 1) / 2) * gap; M.h.x = M.x = p.x + sin(y) * d + rx * s; M.h.z = M.z = p.z + cos(y) * d + rz * s; M.h.r = 0.1; M.yaw = y + Math.PI + 0.3; for (const o of H.debug.all) if (o !== M && o.k.id === id) { o.h.x += 90; o.x += 90; } });
  const e = -(ids.length + 1) / 2 * gap; S.bring(p.x + sin(y) * d + rx * e, p.z + cos(y) * d + rz * e);
  D.step(2); for (const id of ids) { const M = H.debug.all.find((q) => q.k.id === id && q.e); if (M && pose && pose[id]) H.debug.blow(id, pose[id]); } return H.info().filter((q) => ids.includes(q.id.slice(3, -2)));
}
