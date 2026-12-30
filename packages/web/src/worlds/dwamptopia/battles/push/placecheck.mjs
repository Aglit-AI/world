// node src/worlds/dwamptopia/battles/push/placecheck.mjs — every kind of foe is hurt, pushed and crowded, also from exactly its own spot, with the real
// enemies.js, combat.js and monsters. Fails when a place, size or push stops being a finite number. No browser. Exits 1 on failure.
import { register } from 'node:module';
const root = new URL('../../../../../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify(root + 'assets/vendor/three/build/three.module.js')}, shortCircuit: true } : s.startsWith('three/addons/') ? { url: ${JSON.stringify(root + 'assets/vendor/three/examples/jsm/')} + s.slice(13), shortCircuit: true } : n(s, c); }`), import.meta.url);
// a page that draws nothing: the figures paint their little textures into it
const pen = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w || a) * (h || b)) }) : k === 'measureText' ? () => ({ width: 1 }) : () => ({ addColorStop() {} }), set: (o, k, v) => { o[k] = v; return true; } });
const node = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, width: 1, height: 1, getContext: pen, append() {}, appendChild() {}, addEventListener() {}, setAttribute() {}, querySelector: () => null });
Object.assign(globalThis, { location: new URL('http://check.invalid/'), addEventListener() {}, document: { createElement: node, createElementNS: node, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, head: node(), body: node(), documentElement: node() } });
const THREE = await import('three');
const { G, buildTerrain, newGame, heightAt } = await import('../../../../core.js');
const { ENEMIES, BOSSES } = await import('../../content/data.js'), { BEAST_IDS, HUNTS } = await import('../../creatures/huntdata.js');
await import('../../../../audio/song.js');
const enemies = await import('../../creatures/enemies.js'), combat = await import('../combat.js'), low = await import('../../creatures/monsters/index.js'), high = await import('../../creatures/monsters/heights/index.js'), wild = await import('../../creatures/wildlife/index.js'), hunts = await import('../../creatures/hunt.js'), beasts = await import('../../creatures/beasts.js');
const { MONSTER_IDS } = await import('../../creatures/monsters/kinds.js'), { KIND_IDS } = await import('../../creatures/monsters/heights/kinds.js');

let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; if (!ok || !more.quiet) console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more && !more.quiet ? '  [' + more + ']' : '')); };
buildTerrain(); newGame(); G.mode = 'play'; G.time.hours = 12;
const scene = new THREE.Scene(), ctx = { scene, camera: new THREE.PerspectiveCamera() };
G.sys = { ...G.sys, enemies, combat, monsters: low, heights: high };
combat.init(ctx); enemies.init(ctx); low.init(ctx); high.init(ctx); wild.init(ctx);
const p = G.player.pos, put = (x, z) => { p.x = x; p.z = z; p.y = heightAt(x, z); };
const KEYS = ['x', 'y', 'z', 'yaw', 'radius', 'knockX', 'knockZ', 'hp'], wrong = () => G.enemies.flatMap((e) => KEYS.filter((k) => !Number.isFinite(e[k])).map((k) => e.defId + '.' + k));
let first = '', animals = false, late = 0; const real = Date.now; Date.now = () => real() + late;      // animals mend by the clock of the computer
const step = (s, what) => { for (let i = 0; i < s * 30; i++) { const dt = 1 / 30; G.time.now += dt; enemies.update(dt); combat.update(dt); low.update(dt); high.update(dt); if (animals) wild.update(dt); for (const id of G.party.members) G.party.heroes[id].hp = 9999; if (!first) { const w = wrong(); if (w.length) first = what + ': ' + w.join(' '); } } };
const KINDS_OF_BLOW = ['normal', 'charged', 'plunge', 'skill', 'ult', 'reaction', 'dot'], ELEMENTS = ['none', 'ember', 'tide', 'volt', 'rime', 'bloom', 'gale', 'lumen'];
function rough(e, name) {
  first = ''; let n = 0;
  for (const kind of KINDS_OF_BLOW) for (const heavy of [false, true]) for (const at of [0, 1e-9, 1.5]) {
    if (e.removed) break;
    e.hp = e.maxHp; e.alive = true; put(e.x + at, e.z);                            // the hero stands on the very spot too
    combat.damageEnemy(e, { heroId: G.party.members[0], amount: 5, element: ELEMENTS[n++ % ELEMENTS.length], kind, heavy, poise: 120, ox: at === 1.5 ? undefined : e.x, oz: at === 1.5 ? undefined : e.z });
    e.taunt = { x: e.x, z: e.z, t: 0.5 }; step(0.2, kind + (heavy ? ' heavy' : '') + ' from ' + at + ' m');
  }
  step(3, 'the fight after it');
  check(name + ': hurt and pushed, it keeps a real place', !first, first || { quiet: true });
}
const say = [console.error, console.warn], errors = new Set(); console.error = console.warn = (...a) => errors.add(a.map((v) => (v && v.stack) || String(v)).join(' ').slice(0, 300));
let kinds = 0; const spot = { x: 110, z: 262 };
for (const id of [...Object.keys(ENEMIES), ...Object.keys(BOSSES)]) {
  enemies.clearAll(); put(spot.x + 1, spot.z); const e = enemies.spawnAt(id, spot.x, spot.z, 5, { aggro: true }); if (!e) continue; kinds++;
  const twin = enemies.spawnAt(id, spot.x, spot.z, 5, { aggro: true }); twin.x = e.x; twin.z = e.z; rough(e, id);      // two on one spot
}
for (const [mod, ids] of [[low, MONSTER_IDS], [high, KIND_IDS]]) for (const id of ids) {
  enemies.clearAll(); put(spot.x, spot.z); step(0.2, 'before'); mod.debug.bring(id, 8); step(0.5, 'coming'); 
  const home = mod === low ? low.list().find((m) => m.id === id).home : null; if (home) { put(home.x + 3, home.z); step(0.5, 'coming'); }
  const e = G.enemies.find((q) => q._monster === id && !q.removed || q.defId.endsWith(id) && !q.removed); if (!e) { check(id + ': is there', false); continue; } kinds++; mod.debug.wake(id); rough(e, id);
}
// a foe that loses its place gets it back, and the one beside it notices nothing
enemies.clearAll(); { const id = Object.keys(ENEMIES)[0]; put(spot.x + 30, spot.z); const a = enemies.spawnAt(id, spot.x, spot.z, 5), b = enemies.spawnAt(id, spot.x + 0.3, spot.z, 5); step(0.2, 'before'); errors.clear();
  a.x = NaN; a.knockX = NaN; first = ''; step(0.5, 'after'); const told = [...errors].filter((t) => t.includes('no real place')).length; errors.clear();
  check('a foe without a place is put back, once told, and the next one stays', !first && Math.hypot(a.x - spot.x, a.z - spot.z) < 5 && Math.hypot(b.x - spot.x, b.z - spot.z) < 5 && told === 1, first || told + ' warnings'); }
// a blow with an area strikes whoever stands in it, and never a foe that has no place (enemies.update would mend it, so only combat runs)
enemies.clearAll(); { const id = Object.keys(ENEMIES)[0], near = enemies.spawnAt(id, spot.x, spot.z, 5), lost = enemies.spawnAt(id, spot.x + 40, spot.z, 5); put(spot.x + 12, spot.z); step(0.2, 'before'); lost.x = NaN; lost.y = near.y;
  combat.spawnProjectile({ owner: 'hero', heroId: G.party.members[0], x: near.x, y: near.y + 6, z: near.z, dx: 0, dy: -1, dz: 0, speed: 20, aoe: 3, amount: 5, kind: 'skill', element: 'none' });
  const a0 = near.hp, b0 = lost.hp; for (let i = 0; i < 30; i++) { G.time.now += 1 / 30; combat.update(1 / 30); }
  check('a blow with an area hits the foe in it, not the one without a place', near.hp < a0 && lost.hp === b0, 'near ' + (a0 - near.hp) + ', without a place ' + (b0 - lost.hp)); }
// the beasts of the hunts: the running hunt moves them, and the rest of the game knows them by their core
enemies.clearAll(); hunts.initHunts(ctx);
for (const id of BEAST_IDS) {
  const writ = Object.values(HUNTS).find((w) => w.beast === id && w.key), H = G.sys.hunt; G.combat.inCombat = false; const r = H.debug.start(writ.id); if (!r || !r.ok) { check(id + ': can be hunted', false, r && r.reason); continue; }
  const go = (s) => { for (let i = 0; i < s * 30; i++) { G.time.now += 1 / 30; hunts.updateHunts(1 / 30); hunts.updateHunts.late(1 / 30); enemies.update(1 / 30); combat.update(1 / 30); for (const h of G.party.members) G.party.heroes[h].hp = 9999;
    const b = H.beast, c = H.core; if (!bad1 && b) { const w = ['x', 'z', 'yaw', 'groundY', 'frac'].filter((k) => !Number.isFinite(b[k])).concat(c ? KEYS.filter((k) => !Number.isFinite(c[k])).map((k) => 'core.' + k) : []); if (w.length) bad1 = w.join(' '); } } };
  let bad1 = '', met = false; go(1); H.debug.reveal(); go(0.5); kinds++;
  for (let n = 0; n < 8 && H.beast && H.beast.frac > 0.1; n++) { const b = H.beast; put(b.x + (n % 2 ? 2 : 0), b.z); H.debug.hurt(0.1); met = met || H.beast.frac < 1; if (n === 3) beasts.command(b, 'topple', { dur: 1 }); go(1.5); }
  check(id + ': hunted and hurt, it keeps a real place', met && !bad1, bad1 || (met ? { quiet: true } : 'it was never hurt'));
}
// a wild animal that was hurt is well again after a while: it is put back in its place, and a great foe far away must not notice
animals = true; enemies.clearAll(); step(1, 'the animals wake');
for (const id of new Set(wild.all().filter((a) => a.i >= 0).map((a) => a.k.id))) {
  const a = wild.all().find((q) => q.k.id === id && q.i >= 0 && !q.baby); if (!a) continue;
  const near = () => { if (Number.isFinite(a.x)) put(a.x + 4, a.z); }; if (!Number.isFinite(a.x)) put(a.herd.cx, a.herd.cz);
  first = ''; for (let i = 0; i < 40 && !a.e; i++) { step(0.1, 'coming near'); near(); }
  if (!a.e) { check(id + ': can be fought', false); continue; } kinds++;
  const great = enemies.spawnAt(Object.keys(BOSSES)[0], a.x + 60, a.z, 5); great.external = true; great._flyer = undefined;
  combat.damageEnemy(a.e, { heroId: G.party.members[0], amount: 3, element: 'none', kind: 'normal', heavy: true, poise: 120 });
  const hurt = a.e.hp < a.e.maxHp; for (let i = 0; i < 24; i++) { late += 1000; near(); step(0.2, 'getting well'); }
  check(id + ': hurt and well again, everybody keeps a real place', hurt && !first, (hurt ? '' : 'it was never hurt ') + first || { quiet: true }); enemies.despawn(great);
}
[console.error, console.warn] = say;
check('no code failed on the way', errors.size === 0, [...errors].slice(0, 5).join(' | '));
check(kinds + ' kinds tried', kinds > 20);
console.log(bad ? bad + ' failed' : 'all well'); process.exit(bad ? 1 : 0);
