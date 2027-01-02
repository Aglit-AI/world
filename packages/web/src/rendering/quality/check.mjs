// node src/rendering/quality/check.mjs    Runs the quality steps against made-up computers and checks where they settle. No browser, a second or two.
import { register } from 'node:module';
const three = new URL('../../../assets/vendor/three/build/three.module.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export const resolve=(s,c,n)=>s==='three'?{url:${JSON.stringify(three)},shortCircuit:true}:n(s,c);`));
let clock = 1000, focus = true; const store = {};
Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true });
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const inputs = {};
globalThis.window = { addEventListener(name, handler) { inputs[name] = handler; } };
globalThis.document = { hasFocus: () => focus, hidden: false, addEventListener() {} };
const { G } = await import('../../core.js'), Q = await import('./index.js');
G.mode = 'play'; G.three.camera = { position: { x: 0, z: 0 } };
const renderer = { shadowMap: {}, properties: { get: () => ({}) }, initTexture() {} }, scene = { visible: true, children: [], name: '' };
let gpu = null, step = 0, drawn = 0; Q.attach({ renderer, scene, look: {}, tune() {}, gpuMs: () => gpu, freeTargets() {}, buildTargets() {} });
/** cost(step) = ms one frame takes there. Returns the steps visited over `sec` seconds. */
function run(sec, cost) {
  const end = clock + sec * 1000, seen = [];
  while (clock < end) { step = G.sys.quality.info.step; if (seen[seen.length - 1] !== step) seen.push(step); clock += cost(step); if (Q.before(1 / 60) >= 0) drawn++; }
  return seen;
}
let bad = 0; const want = (what, ok, got) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'WRONG ') + what + '  ' + JSON.stringify(got)); };
const fresh = () => { G.sys.quality.hold(0); G.sys.quality.hold(); clock += 6000; }, last = (a) => a[a.length - 1];
let s = run(60, () => 16.7); want('a fast computer keeps the full picture', s.length === 1 && s[0] === 0, s);
fresh(); s = run(90, (k) => [40, 34, 27, 19, 17, 17][k]); want('a slow laptop steps down until frames are on time', last(s) >= 3 && last(s) <= 4, s);
const jumps = run(300, (k) => [40, 34, 27, 19, 17, 17][k]); want('and does not flicker between steps afterwards', jumps.length <= 7, jumps);
fresh(); s = run(60, (k) => 700 - k * 100); want('a very slow one gets down within a minute', last(s) >= 4, s);
fresh(); s = run(120, () => 33.4); want('a 30 Hz screen gets its full picture back', last(s) <= 1, s);
fresh(); run(60, (k) => [60, 50, 40, 30, 24, 17][k]); s = run(900, () => 16.7); want('steps back up when the load is gone', last(s) === 0, s);
fresh(); focus = false; run(4, () => 16.7); drawn = 0; run(10, () => 16.7); want('another window in front: about 15 pictures a second', drawn >= 100 && drawn <= 160, drawn / 10);
focus = true; G.sys.quality.hold(0); G.mode = 'menu'; G.menu = 'map'; run(1, () => 41.7); drawn = 0; run(10, () => 41.7); want('a menu alone: about one picture a second', drawn >= 8 && drawn <= 12, [drawn / 10, G.sys.quality.frames(60)]);
G.sys.net = { live: true }; run(1, () => 41.7); drawn = 0; run(10, () => 41.7); want('a menu in a shared world: about four', drawn >= 30 && drawn <= 45, [drawn / 10, G.sys.quality.frames(60)]);
G.menu = null; drawn = 0; run(10, () => 16.7); want('a page with a 3D figure stays smooth', drawn > 590 && G.sys.quality.frames(60) === 60, drawn / 10);
G.mode = 'title'; want('the title: 30 frames', G.sys.quality.frames(60) === 30, G.sys.quality.frames(60));
G.sys.quality.hold();
G.settings.fps = 'auto';
inputs.pointerdown();
clock += 21000;
want('idle picker saves power', G.sys.quality.frames(60) === 15, G.sys.quality.frames(60));
inputs.pointerdown();
want('picker wakes on input', G.sys.quality.frames(60) === 30, G.sys.quality.frames(60));
G.sys.opening = { active: () => true }; want('the opening stays smooth', G.sys.quality.frames(60) === 60, G.sys.quality.frames(60));
G.mode = 'menu'; G.menu = 'map'; run(1, () => 41.7); G.mode = 'play'; G.menu = null; drawn = 0; run(0.2, () => 16.7); want('closing the menu draws at once', drawn >= 11, drawn);
process.exit(bad ? 1 : 0);
