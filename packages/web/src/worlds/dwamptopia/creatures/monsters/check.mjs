// node src/worlds/dwamptopia/creatures/monsters/check.mjs — a hero travels away in the middle of a monster's blow (monsters/index.js with the real enemies.js),
// without a browser. Prints a line per check, exits 1 on failure.
import { register } from 'node:module';
const root = new URL('../../../../../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify(root + 'assets/vendor/three/build/three.module.js')}, shortCircuit: true } : n(s, c); }`));
Object.assign(globalThis, { location: new URL('http://check.invalid/'), addEventListener() {} });      // the song files ask for these while they load
const THREE = await import('three');
const { G, emit, buildTerrain, newGame, heightAt } = await import('../../../../core.js');
await import('../../../../audio/song.js');                                 // first: it and the modules around it import each other
const enemies = await import('../enemies.js');
const monsters = await import('./index.js');
const { MONSTERS, MONSTER_IDS } = await import('./kinds.js');

let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more === '' ? '' : '  [' + more + ']')); };
const errors = [], say = console.error; console.error = (...a) => { errors.push(a.map((x) => (x && x.message) || String(x)).join(' ')); };      // emit() reports what a listener throws

buildTerrain(); newGame(); G.mode = 'play'; G.time.hours = 12;
const scene = new THREE.Scene(), ctx = { scene, camera: new THREE.PerspectiveCamera() };
G.sys = { ...G.sys, enemies, monsters, combat: { enemyAttack() {} } };
enemies.init(ctx); monsters.init(ctx);
const put = (x, z) => { const p = G.player.pos; p.x = x; p.z = z; p.y = heightAt(x, z); };
const step = (s) => { for (let i = 0; i < s * 30; i++) { G.time.now += 1 / 30; monsters.update(1 / 30); } };
const row = (id) => monsters.info().find((m) => m.id === id);

for (const id of MONSTER_IDS) {
  const home = monsters.list().find((m) => m.id === id).home, name = 'mon_' + id;
  for (const at of ['windup', 'active']) {
    errors.length = 0; put(home.x + 6, home.z); step(0.5); monsters.debug.wake(id);
    const mine = () => G.enemies.find((e) => e.defId === name && !e.removed && e._atk && e.state === at);
    let e = null; for (let i = 0; i < 900 && !e; i++) { step(1 / 30); e = mine(); }
    if (!e) { check(id + ': begins a blow (' + at + ')', false, row(id).phase); continue; }
    const last = enemies.adopt({ ...e, _atk: null, _cd: [], aggro: true, hp: 1, def: e.def });      // whoever stands behind it in the list has to calm down too
    put(home.x + 900, home.z + 900); emit('player:teleport', { x: G.player.pos.x, y: 0, z: G.player.pos.z });
    check(id + ': its blow is called off when the hero travels away (' + at + ')', !e._atk && !e.aggro && errors.length === 0, errors[0] || '');
    check(id + ': the foes after it calm down as well (' + at + ')', !last.aggro && last.hp === last.maxHp);
    enemies.despawn(last); step(40);
    check(id + ': and it goes home (' + at + ')', row(id).phase === 'calm' && errors.length === 0, row(id).phase + ' ' + (errors[0] || ''));
  }
}
console.error = say;
console.log(bad ? bad + ' failed' : 'all well'); process.exit(bad ? 1 : 0);
