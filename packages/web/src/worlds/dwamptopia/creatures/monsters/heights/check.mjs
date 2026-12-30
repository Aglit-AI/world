// node src/worlds/dwamptopia/creatures/monsters/heights/check.mjs — the heights' numbers and bodies, without a browser. Prints a line per check, exits 1 on failure.
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
const root = new URL('../../../../../../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify(root + 'assets/vendor/three/build/three.module.js')}, shortCircuit: true, format: 'module' } : n(s, c); }`), pathToFileURL('./'));
const { KINDS, KIND_IDS, HEIGHTS_FOES, HEIGHTS_PARTS, MATS, leashOf, lootRow, homeOf } = await import('./kinds.js');
const { ANSWER } = await import('../../../battles/timing/rules.js');
const { buildTerrain, heightAt, biomeAt, heroStats, enemyStats, defFactor, newGame } = await import('../../../../../core.js');
const { MOVE } = await import('../../../../../../../server/rules.mjs');
const { RULE } = await import('../../../battles/worldboss/referee.js');
const { burst } = await import('../../../equipment/loot/table.js');
const { FOES } = await import('../../../battles/worldboss/foes.js');
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more === '' ? '' : '  [' + more + ']')); };
buildTerrain(); newGame(); const hero = heroStats('sorrel');
for (const id of KIND_IDS) {
  const k = KINDS[id], es = enemyStats({ ...k.stats, xp: 0, glint: [0, 0] }, k.danger), mv = Object.values(k.moves), blows = mv.map((m) => es.atk * m.dmg * 1.05 * defFactor(hero.def, k.danger));
  check(id + ': on dry land', heightAt(k.home.x, k.home.z) > 1, Math.round(heightAt(k.home.x, k.home.z)));
  let own = true; for (let i = 0; i < k.count; i++) { const h = homeOf(k, i); for (let a = 0; a < 12; a++) if (biomeAt(h.x + Math.cos(a / 2) * k.home.r, h.z + Math.sin(a / 2) * k.home.r) !== k.region || heightAt(h.x + Math.cos(a / 2) * k.home.r, h.z + Math.sin(a / 2) * k.home.r) < 1) own = false; }
  check(id + ': all of its home lies in its own land', own, k.region);
  check(id + ': stays where the server lets it', leashOf(k) + 12 < RULE.REACH, leashOf(k));
  check(id + ': two or more blows, each with an answer and a warning of 0.7 s or more', mv.length > 1 && mv.every((m) => ANSWER[m.kind] && ANSWER[m.kind] !== 'none' && m.windup >= 0.7 && m.tell));
  check(id + ': no shove beyond what the server allows a hero to move', mv.every((m) => m.knock <= 16 && m.knock / 4 < MOVE.burst), Math.max(...mv.map((m) => m.knock)));
  check(id + ': no single blow takes half a new hero\'s health', Math.max(...blows) < hero.maxHp * 0.5, blows.map((b) => Math.round(b / hero.maxHp * 100) + '%').join(' '));
  check(id + ': its marks fit one message', 11 + 2 * Math.max(0, ...mv.map((m) => m.n || 0)) <= RULE.NUMBERS);
  check(id + ': weight, two common things and a rare one', k.stats.weight > 0 && k.mats.length === 3 && k.mats[2].rarity > k.mats[0].rarity && k.mats[2].rarity > k.mats[1].rarity && k.mats.every((m) => HEIGHTS_PARTS[m.id] && MATS[m.id]));
  let lo = 99, hi = 0, kinds = 9, rares = 0; for (let i = 0; i < 400; i++) { const l = burst(lootRow(k), i * 7919 + 1, true), c = l.filter((q) => q.ref !== k.mats[2].id), n = c.reduce((a, q) => a + q.count, 0); lo = Math.min(lo, n); hi = Math.max(hi, n); kinds = Math.min(kinds, c.length); if (l.length > c.length) rares++; }
  check(id + ': leaves 3 to 5 common pieces of two kinds, twice that when big', lo === (k.big ? 6 : 3) && hi === (k.big ? 10 : 5) && kinds === 2, lo + '..' + hi + ', rare ' + rares / 4 + '% when its weak point broke');
}
for (const id in HEIGHTS_FOES) if (!FOES[id]) check('the server keeps ' + id, false);
const { BODY } = await import('./look.js');
const base = { ph: 'calm', mv: null, w: 0, a: 0, r: 0, b: 1, run: 0, hop: 0, turn: 0, warn: false, sleep: false, dead: 0, stun: 0, hit: 0, broke: false, up: 0, far: 6, ouch: 0, look: 0.4, vx: 1, vz: 2, fall: 1.7 };
for (const id of KIND_IDS) {
  base.fall = KINDS[id].fall || 1.7; const B = BODY[id](); let tris = 0, meshes = 0, nan = 0;
  B.root.traverse((o) => { if (!o.isMesh) return; meshes++; const p = o.geometry.attributes.position; tris += (o.geometry.index ? o.geometry.index.count : p.count) / 3; for (const v of p.array) if (!Number.isFinite(v)) nan++; });
  const run = (s, n = 12) => { for (let i = 0; i < n; i++) { base.b += 0.03; B.pose({ ...base, ...s(i / (n - 1)) }); B.root.traverse((o) => { if (![...o.position.toArray(), ...o.scale.toArray(), o.rotation.x, o.rotation.y, o.rotation.z].every(Number.isFinite)) nan++; }); } };
  run(() => ({})); run(() => ({ run: 1, hop: 3 })); run(() => ({ sleep: true })); run((q) => ({ ph: 'dead', dead: q })); run((q) => ({ ph: 'stagger', stun: q }));
  for (const mv in KINDS[id].moves) { run((q) => ({ ph: 'windup', mv, w: q })); run((q) => ({ ph: 'active', mv, a: q })); run((q) => ({ ph: 'recover', mv, r: q })); }
  run(() => ({ ouch: 0.3, hit: 1 })); run(() => ({ warn: true }));
  let draws = 0; run(() => ({}), 2); B.root.visible = true; B.root.traverseVisible((o) => { if (o.isMesh) draws += o.castShadow ? 2 : 1; });
  check(id + ': cheap enough to meet in a group', draws > 5 && draws <= (KINDS[id].big ? 100 : 46), draws + ' draws');
  check(id + ': its fall is over before it can come back', base.fall < 3.5);
  check(id + ': body whole in every pose', nan === 0, meshes + ' meshes, ' + Math.round(tris) + ' triangles');
}
console.log(bad ? bad + ' failed' : 'all well'); process.exit(bad ? 1 : 0);
