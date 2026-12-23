// =============================================================================
// Aglit World — home/tend.js
// Tending: the raised view in which the land of Lamplea is shaped. Camera, pointer, brushes, the tool bar and its preview in the world.
// Mouse and keyboard, gamepad and touch. Tools come from a small registry, so houses and things (HOMES) use the same bar, pointer and undo.
// =============================================================================
import * as THREE from 'three';
import { LOOK } from '../anime/look/cohesion.js';
import { GLSL } from '../anime/look/palette.js';
import { G, HOME_LOT, heightAt, clearIntentEdges } from '../core.js';
import { W, D, VX, PAINTS } from './plot.js';

let X0 = HOME_LOT.x0, Z0 = HOME_LOT.z0, BOX = HOME_LOT;     // target() moves these to a start-area tile (src/build/)
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), DEG = Math.PI / 180;
let home = null, ctx = null, layer = null, bar = null, top = null, chip = null, card = null, ghost = null, ring = null, holdBefore = false, isOpen = false;
const view = { yaw: 0, pitch: 52 * DEG, dist: 24, wantDist: 24, y: 10, snap: true };
const E = { x: 30, z: 20, y: 10, hit: false, size: 2, opt: 0, shift: false, turn: 0, wx: 0, wz: 0, moved: false };
const ptr = { x: 0, y: 0, in: false, device: 'mouse', down: false, ids: new Map(), mode: null, lx: 0, ly: 0 }, keys = Object.create(null), padPrev = [];
let tool = null, group = 'land', stroke = false, sayT = 0, saidBad = false, pvT = 0, dirty = true, idleRing = 0;

// ---------- tools ----------
const tools = [], state = {};                                 // state[id] = { size, opt } kept while the page is open
/**
 * t: { id, group: 'land' | 'house' | 'things', label, icon (svg inner markup, 24 x 24), hint, key, sizes: [..] | null, options: [{ label, swatch }] | null,
 *      own: true (the tool records its own undo step), sizeLabel(size), bad(e) -> reason | null, take(keyEvent) -> true when used, pad(gamepad, edge) -> true when used, back() -> true when Esc / B was used,
 *      down(e), held(e, dt), move(e), up(e), cancel(), turn(dir), enter(), leave(), preview(e) -> op | null, panel(el) }
 * e = { x, z (lot metres), y, wx, wz (world), hit, size, opt, shift, turn }. The bar calls beginStroke/endStroke round down..up, so one press is one undo step.
 */
export function registerTool(t) { const i = tools.findIndex((q) => q.id === t.id); if (i >= 0) tools[i] = t; else tools.push(t); state[t.id] ||= { size: t.size ?? (t.sizes ? t.sizes[Math.min(1, t.sizes.length - 1)] : 0), opt: 0 }; if (isOpen) paintBar(); }
const act = (op) => { const r = home.apply(op); if (r.reason && !r.same) say(r.reason, true); else if (r.same && r.code && r.code !== 'none') say(r.reason, true); dirty = true; return r; };
/** Call fn at every half metre between the last spot and this one, so quick strokes leave no gaps. */
const last = { x: 0, z: 0 }, dragAlong = (e, first, fn) => { if (first) { last.x = e.x; last.z = e.z; fn(e.x, e.z); return; } const d = Math.hypot(e.x - last.x, e.z - last.z); if (d < 0.5) return; const n = Math.min(6, Math.ceil(d / 1)); for (let k = 1; k <= n; k++) fn(last.x + (e.x - last.x) * k / n, last.z + (e.z - last.z) * k / n); last.x = e.x; last.z = e.z; };
const line = { on: false, a: [0, 0], pts: [] };
function landTools() {
  const S = { sizes: [1, 2, 3, 5], size: 2 }; let t = 0, n = 0, level = 0;
  const lift = (s) => ({ down(e) { t = 0; n = 0; act({ t: 'lift', x: e.x, z: e.z, r: e.size, s: e.shift ? -s : s, n: n++ }); }, held(e, dt) { t += dt; let k = 0; while (t > 0.125 && k++ < 2) { t -= 0.125; act({ t: 'lift', x: e.x, z: e.z, r: e.size, s: e.shift ? -s : s, n: n++ }); } if (t > 0.125) t = 0; }, preview: (e) => ({ t: 'lift', x: e.x, z: e.z, r: e.size, s: e.shift ? -s : s, n: 0 }) });
  const brush = (make) => ({ down(e) { dragAlong(e, true, (x, z) => act(make(e, x, z))); }, held(e) { dragAlong(e, false, (x, z) => act(make(e, x, z))); }, preview: (e) => make(e, e.x, e.z) });
  registerTool({ id: 'lift', group: 'land', key: 'Digit1', label: 'Lift', icon: '<path d="M3 20c3-1 5-8 9-8s6 7 9 8z" fill="#8fd08a"/><path d="M12 9V2M8.5 5.5 12 2l3.500 3.5"/>', hint: 'Hold to raise the ground. Shift lowers it.', ...S, ...lift(1) });
  registerTool({ id: 'sink', group: 'land', key: 'Digit2', label: 'Sink', icon: '<path d="M2 13h5c1 5 3 7 5 7s4-2 5-7h5v9H2z" fill="#c79a74"/><path d="M12 3v9M8.500 8.500 12 12l3.500-3.500"/>', hint: 'Hold to lower the ground. Shift raises it.', ...S, ...lift(-1) });
  registerTool({ id: 'shelf', group: 'land', key: 'Digit3', label: 'Shelf', icon: '<path d="M2 21v-6h7V9h7V4h6v17z" fill="#8fd08a"/>', hint: 'Press where the height is right, then draw the terrace.', ...S, ...(() => { const mk = (e, x, z) => ({ t: 'shelf', x, z, r: e.size, h: level }), at = (e) => Math.round(home.plot.dryAt(e.x, e.z) * 2) / 2, b = brush(mk); return { ...b, down(e) { level = at(e); b.down(e); }, preview: (e) => { if (!stroke) level = at(e); return mk(e, e.x, e.z); } }; })() });
  registerTool({ id: 'ease', group: 'land', key: 'Digit4', label: 'Ease', icon: '<path d="M2 19c4 0 5-9 10-9s6 6 10 6v5H2z" fill="#8fd08a"/><path d="M4 9c3 0 4-4 8-4"/>', hint: 'Hold to soften banks and bumps.', ...S, ...(() => { const mk = (e) => ({ t: 'ease', x: e.x, z: e.z, r: e.size }); return { down(e) { t = 0; act(mk(e)); }, held(e, dt) { t += dt; if (t > 0.16) { t = 0; act(mk(e)); } }, preview: mk }; })() });
  registerTool({ id: 'slope', group: 'land', key: 'Digit5', label: 'Slope', icon: '<path d="M2 20 22 7v13z" fill="#c79a74"/><path d="M5 12l9-6M14 6l-4 0M14 6l-1.500 3.500"/>', hint: 'Draw from the foot to the top of a bank to make a ramp.', sizes: [2, 3, 4], size: 3, down(e) { line.on = true; line.a = [e.x, e.z]; }, up(e) { line.on = false; act({ t: 'slope', a: line.a, b: [e.x, e.z], w: e.size }); }, cancel() { line.on = false; }, preview: (e) => (line.on && Math.hypot(e.x - line.a[0], e.z - line.a[1]) > 1.9 ? { t: 'slope', a: line.a, b: [e.x, e.z], w: e.size } : null) });
  registerTool({ id: 'trail', group: 'land', key: 'Digit6', label: 'Trail', icon: '<path d="M9 22c-3-5 6-7 3-11S14 4 13 2h5c1 3-3 5-1 9s-4 6-2 11z" fill="#d8b48c"/>', hint: 'Draw a path. Pick what it is made of below.', sizes: [1, 2, 3], size: 2, options: [...PAINTS.slice(1).map((label, k) => ({ label, swatch: ['#c99a72', '#b9b0b4', '#c3bfd0', '#a87850', '#7d5548'][k], p: k + 1 })), { label: 'grass again', swatch: '#8fd08a', p: 0 }], ...(() => { const opts = [1, 2, 3, 4, 5, 0]; return brush((e, x, z) => ({ t: 'trail', x, z, r: e.size, p: opts[e.opt] ?? 1 })); })() });
  registerTool({ id: 'pool', group: 'land', key: 'Digit7', label: 'Pool', icon: '<ellipse cx="12" cy="13" rx="10" ry="7" fill="#7fd0e8"/><path d="M6 12c2-1.500 3 1.500 5 0M12 15.500c2-1.500 3 1.500 5 0"/>', hint: 'Press and draw a pond. Its level comes from the first spot.', sizes: [2, 3, 4, 5], size: 3, ...(() => { let h; const mk = (e, x, z) => ({ t: 'pool', x, z, r: e.size, h }), b = brush(mk); return { ...b, down(e) { h = undefined; last.x = e.x; last.z = e.z; const r = act(mk(e, e.x, e.z)), c = home.plot.cellAt(e.x, e.z); if (r.ok && c >= 0 && home.plot.wet[c]) h = home.plot.Q[c] / 2; }, preview: (e) => { if (!stroke) h = undefined; return mk(e, e.x, e.z); } }; })() });
  registerTool({ id: 'brook', group: 'land', key: 'Digit8', label: 'Brook', icon: '<path d="M4 2c6 4-3 7 3 10s4 6 9 10h5c-5-5-1-8-7-11S15 5 10 2z" fill="#7fd0e8"/>', hint: 'Draw a line downhill. Where it crosses a bank it falls.', sizes: [2, 3, 4], size: 3, down(e) { line.on = true; line.pts = [[e.x, e.z]]; }, held(e) { const q = line.pts[line.pts.length - 1]; if (Math.hypot(q[0] - e.x, q[1] - e.z) > 0.9 && line.pts.length < 180) line.pts.push([e.x, e.z]); }, up(e) { line.on = false; line.pts.push([e.x, e.z]); act({ t: 'brook', pts: line.pts, w: e.size }); }, cancel() { line.on = false; }, preview: (e) => (line.on && line.pts.length > 2 ? { t: 'brook', pts: [...line.pts, [e.x, e.z]], w: e.size } : null) });
  registerTool({ id: 'natural', group: 'land', key: 'Digit9', label: 'Let Be', icon: '<path d="M12 22V11" /><path d="M12 14C6 14 4 9 4 5c6 0 8 4 8 9zM12 12c0-5 3-8 8-8 0 5-2 8-8 8z" fill="#8fd08a"/>', hint: 'Gives the ground back its own shape and growth.', ...S, size: 3, options: [{ label: 'land only', swatch: '#8fd08a' }, { label: 'land and things', swatch: '#e8a0a8' }], ...brush((e, x, z) => ({ t: 'natural', x, z, r: e.size, all: e.opt === 1 })) });
  registerTool({ id: 'tidy', group: 'land', key: 'Digit0', label: 'Tidy', icon: '<path d="M14 3 7 14M4 21c0-5 1-7 4-8l4 3c0 4-3 5-8 5z" fill="#ffc83a"/>', hint: 'Clears wild trees, bushes, rocks and flowers. Let Be brings them back.', ...S, ...brush((e, x, z) => ({ t: 'tidy', x, z, r: e.size })) });
}
function pick(id) { const t = tools.find((q) => q.id === id); if (!t || t === tool) return; cancelStroke(); if (tool && tool.leave) tool.leave(); tool = t; group = t.group; if (t.enter) t.enter(); dirty = true; paintBar(); say(t.hint, false); }
const groupOk = (g) => !home.only || home.only.includes(g), shownTools = () => tools.filter((t) => t.group === group && groupOk(t.group)), stepTool = (d) => { const l = shownTools(); pick(l[(l.indexOf(tool) + d + l.length) % l.length].id); };
function stepSize(d) { if (!tool.sizes) return; const s = state[tool.id], i = clamp(tool.sizes.indexOf(s.size) + d, 0, tool.sizes.length - 1); s.size = tool.sizes[i]; dirty = true; paintBar(); }
function setOpt(i) { if (!tool.options) return; state[tool.id].opt = (i + tool.options.length) % tool.options.length; dirty = true; paintBar(); }
const GROUPS = { land: 'Land', house: 'Houses', things: 'Things' };
function stepGroup() { const g = Object.keys(GROUPS).filter((k) => groupOk(k) && tools.some((t) => t.group === k)), n = g[(g.indexOf(group) + 1) % g.length]; if (n !== group) pick(tools.find((t) => t.group === n).id); }

function startStroke() { if (stroke || !tool || !E.hit || !home.canEdit()) return; read(); stroke = true; if (!tool.own) home.beginStroke(); guard(tool, 'down', E); dirty = true; }
function finishStroke() { if (!stroke) return; read(); guard(tool, 'up', E); stroke = false; home.endStroke(); dirty = true; paintTop(); }
/** A second finger or Esc: as if the press never happened. */
function cancelStroke() { if (!stroke) return; guard(tool, 'cancel'); line.on = false; stroke = false; if (home.endStroke()) home.undo(); dirty = true; paintTop(); }
function guard(t, fn, a, b) { if (!t || !t[fn]) return undefined; try { return t[fn](a, b); } catch (err) { if (!t._bad) { t._bad = true; console.error('[home] tool ' + t.id + '.' + fn + ' failed:', err); } return undefined; } }
function read() { const s = state[tool.id]; E.size = s.size; E.opt = s.opt; E.shift = !!(keys.ShiftLeft || keys.ShiftRight); }
const doUndo = () => { if (stroke) cancelStroke(); else if (!home.undo()) say('Nothing to undo.', false); dirty = true; paintTop(); }, doRedo = () => { if (!stroke && !home.redo()) say('Nothing to redo.', false); dirty = true; paintTop(); };

// ---------- pointer to ground ----------
const ray = new THREE.Ray(), v3 = new THREE.Vector3();
function aim(nx, ny) {
  const c = ctx.camera; ray.origin.copy(c.position); v3.set(nx, ny, 0.5).unproject(c).sub(c.position).normalize(); ray.direction.copy(v3); E.hit = false; let t0 = 0.5, h0 = ray.origin.y + v3.y * t0 - heightAt(ray.origin.x + v3.x * t0, ray.origin.z + v3.z * t0);
  for (let t = 1; t < 110; t += 0.6) { const h = ray.origin.y + v3.y * t - heightAt(ray.origin.x + v3.x * t, ray.origin.z + v3.z * t); if (h <= 0 && h0 > 0) { let a = t0, b = t; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (ray.origin.y + v3.y * m - heightAt(ray.origin.x + v3.x * m, ray.origin.z + v3.z * m) > 0) a = m; else b = m; } const x = ray.origin.x + v3.x * b, z = ray.origin.z + v3.z * b; setSpot(x, z); return; } t0 = t; h0 = h; }
}
function setSpot(x, z) { const lx = x - X0, lz = z - Z0; E.hit = lx > -4 && lz > -4 && lx < W + 4 && lz < D + 4; const cx = clamp(lx, 0, W), cz = clamp(lz, 0, D); if (Math.abs(cx - E.x) + Math.abs(cz - E.z) > 0.02) { E.moved = true; dirty = true; } E.x = cx; E.z = cz; E.wx = cx + X0; E.wz = cz + Z0; E.y = heightAt(E.wx, E.wz); }
/** The ray through the pointer, for picking houses and things: { origin, direction }. */
export const pointerRay = () => ray;

// ---------- preview in the world ----------
const CAP = 1600, RN = 56;
function makePreview() {
  const mat = (frag, blend) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uLK: LOOK, uT: { value: 0 }, uBad: { value: 0 } }, vertexShader: 'attribute vec4 aG; varying vec4 vG; varying vec3 vW; void main(){ vG = aG; vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }', fragmentShader: GLSL.common + 'uniform float uT, uBad; varying vec4 vG; varying vec3 vW; ' + frag, ...blend });
  const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aG', 4]]) { const a = new THREE.BufferAttribute(new Float32Array(CAP * 6 * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
  ghost = new THREE.Mesh(g, mat('void main(){ vec2 e = min(vG.xy, 1. - vG.xy); float edge = 1. - smoothstep(.03, .07, min(e.x, e.y)), s = step(.5, fract((vW.x + vW.z)*.9)); vec3 c = mix(mix(vec3(1., .86, .42), vec3(.30, .72, .95), vG.z), vec3(.62, .30, .55), uBad); float a = mix(mix(.26, .40, vG.z) + .34*edge, .16 + .42*s, uBad); a *= .85 + .15*sin(uT*4.); gl_FragColor = vec4(c, a); }'));
  const r = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aG', 4]]) { const a = new THREE.BufferAttribute(new Float32Array((RN + 1) * 2 * n), n); a.setUsage(THREE.DynamicDrawUsage); r.setAttribute(k, a); } const idx = []; for (let i = 0; i < RN; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); r.setIndex(idx);
  ring = new THREE.Mesh(r, mat('void main(){ float gap = uBad*step(.5, fract(vG.x*14. + uT*.4)); if (gap > .5) discard; float ink = smoothstep(.30, .20, abs(vG.y - .5)); gl_FragColor = vec4(mix(vec3(.023, .018, .05), mix(vec3(1., .93, .78), vec3(.95, .45, .55), uBad), ink), .95); }'));
  for (const m of [ghost, ring]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.noOutline = true; m.renderOrder = 20; m.raycast = () => {}; m.visible = false; ctx.scene.add(m); } ring.renderOrder = 21;
}
function drawRing(r) { const p = ring.geometry.attributes.position, g = ring.geometry.attributes.aG, w = 0.035 + view.dist * 0.0022; for (let i = 0; i <= RN; i++) { const a = i / RN * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (let k = 0; k < 2; k++) { const q = r + (k ? w : -w), x = clamp(E.wx + s * q, BOX.x0 - 2, BOX.x1 + 2), z = clamp(E.wz + c * q, BOX.z0 - 2, BOX.z1 + 2), n = i * 2 + k, d = home.waterAt(x, z); p.setXYZ(n, x, heightAt(x, z) + d + 0.06, z); g.setXYZW(n, i / RN, k, 0, 0); } } p.needsUpdate = g.needsUpdate = true; }
function drawPreview() {
  if (!E.hit || !tool) { ghost.visible = ring.visible = false; return; } read(); const op = stroke && !line.on ? null : guard(tool, 'preview', E); let bad = false;
  if (tool.bad) { const b = guard(tool, 'bad', E); bad = !!b; if (b) say(b, true); else if (saidBad) say(tool.hint, false); }
  if (tool.sizes || tool.ring) { ring.visible = true; const r = tool.radius ? guard(tool, 'radius', E) || 0.5 : tool.id === 'trail' ? E.size * 0.5 + 0.2 : line.on || tool.id === 'slope' || tool.id === 'brook' ? E.size / 2 : E.size + 0.2; drawRing(r); } else ring.visible = false;
  if (op) {
    const v = home.plot.preview(op), p = ghost.geometry.attributes.position, g = ghost.geometry.attributes.aG; bad = !v.ok; let n = 0;
    const quad = (i, j, w) => { if (n >= CAP * 6) return; const k = j * VX + i, y = 0.05, H = v.h; for (const [a, b] of QUAD) { p.setXYZ(n, X0 + i + a, H[k + a + b * VX] + y, Z0 + j + b); g.setXYZW(n, a, b, w, 0); n++; } };
    if (v.cells.length) for (const c of v.cells) quad(c % W, Math.floor(c / W), v.water[c]); else if (bad && op.x !== undefined) for (let j = Math.max(0, Math.floor(op.z - E.size)); j <= Math.min(D - 1, op.z + E.size); j++) for (let i = Math.max(0, Math.floor(op.x - E.size)); i <= Math.min(W - 1, op.x + E.size); i++) quad(i, j, 0);
    ghost.geometry.setDrawRange(0, n); ghost.visible = n > 0; p.needsUpdate = g.needsUpdate = true; if (v.reason && v.code !== 'none') { if (line.on || !stroke) say(v.reason, true); } else if (saidBad && !stroke) say(tool.hint, false);
  } else ghost.visible = false;
  ghost.material.uniforms.uBad.value = ring.material.uniforms.uBad.value = bad ? 1 : 0;
}
const QUAD = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];

// ---------- the bar ----------
const CSS = `
#lea-layer{position:fixed;inset:0;z-index:30;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}#lea-layer.turn{cursor:grabbing}
.lea{position:fixed;z-index:40;color:#fff8ea;font:600 15px/1.25 var(--f-body,'Alegreya Sans'),system-ui,sans-serif;box-sizing:border-box}.lea *{box-sizing:border-box}.lea[hidden],#lea-layer[hidden]{display:none!important}
.lea button{font:inherit;color:inherit;cursor:pointer;min-height:44px;min-width:44px;border:0;background:rgba(255,226,160,.08);border-radius:3px;padding:6px 12px}
.lea button:hover{background:rgba(255,226,160,.2)}.lea button:focus-visible,.lea input:focus-visible{outline:2px solid #ffe2a0;outline-offset:1px}.lea button[aria-pressed=true]{background:rgba(255,200,58,.2);color:#ffe9ae;box-shadow:inset 0 -2px 0 #ffc83a}.lea button:disabled{opacity:.45;cursor:default}
.lea svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round;display:block}
#lea-bar{left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 16px);padding:8px;border-top:1px solid rgba(255,226,160,.35);border-radius:3px;background:rgba(24,19,44,.94)}
#lea-bar .lrow{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px}#lea-bar .lrow+.lrow{margin-top:7px}#lea-bar .tool{display:grid;justify-items:center;gap:2px;padding:6px 4px 4px;width:62px;font-size:13px;background:none}#lea-bar .tool .k{display:none}
#lea-bar .size{font-size:13px;min-width:4.6em;text-align:center}#lea-bar .sw{display:inline-block;width:18px;height:18px;border-radius:2px;box-shadow:0 0 0 1px rgba(10,8,20,.7);vertical-align:-4px;margin-right:6px}#lea-bar .opt{font-size:12.500px;padding:4px 10px}
#lea-panel:not(:empty){margin-top:7px;max-height:34vh;overflow:auto}
#lea-top{top:max(10px,env(safe-area-inset-top));left:10px;right:10px;display:flex;gap:8px;pointer-events:none}#lea-top>*{pointer-events:auto}#lea-top .gap{flex:1;pointer-events:none}#lea-top button{background:rgba(24,19,44,.88)}#lea-top button:hover{background:rgba(58,46,92,.95)}#lea-top .done{background:#ffc83a;color:#241f3d;padding:6px 20px}#lea-top .done:hover{background:#ffd873}
#lea-chip{left:50%;transform:translateX(-50%);max-width:calc(100vw - 24px);padding:8px 14px;border-radius:3px;background:rgba(24,19,44,.92);color:#fff8ea;pointer-events:none;text-align:center}#lea-chip.bad{background:repeating-linear-gradient(135deg,#7a3560 0 10px,#6a2c54 10px 20px)}
#lea-card{left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;padding:20px;border-top:1px solid rgba(255,226,160,.45);border-radius:3px;background:rgba(24,19,44,.97);z-index:45}
#lea-card h2{font:700 22px/1.2 var(--f-display,Philosopher),system-ui,sans-serif;margin:0 0 8px}#lea-card p{margin:0 0 10px;font-weight:500}#lea-card ul{margin:0 0 14px;padding-left:1.2em;font-weight:500}#lea-card .btns{display:flex;flex-wrap:wrap;gap:8px}#lea-card .main{background:#ffc83a;color:#241f3d}#lea-card input{font:inherit;color:inherit;width:100%;min-height:44px;border:0;border-bottom:1px solid rgba(255,226,160,.6);background:rgba(255,226,160,.06);border-radius:0;padding:6px 12px;margin:0 0 12px}
body.tending #ui-root .L-hud,body.tending #ui-root .L-world,body.tending #trybox-b,body.tending #trybox{visibility:hidden!important}
@media (max-width:560px){#lea-bar{padding:6px}#lea-bar .tool{width:calc((100vw - 16px - 16px - 24px)/5);max-width:68px;font-size:11px}#lea-top button{padding:6px 9px}#lea-top .wide{display:none}}
@media (max-height:480px){#lea-bar .tool{grid-auto-flow:column;width:auto;padding:4px 9px;min-height:44px;gap:5px}#lea-bar .tool svg{width:20px;height:20px}#lea-bar .lrow+.lrow{margin-top:4px}}`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }, svg = (s) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + s + '</svg>';
const button = (html, label, fn, cls) => { const b = el('button', cls || '', html); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.addEventListener('click', () => { b.blur(); fn(); }); return b; };
function makeUI() {
  const st = el('style'); st.textContent = CSS; document.head.appendChild(st); layer = el('div'); layer.id = 'lea-layer'; bar = el('div', 'lea'); bar.id = 'lea-bar'; top = el('div', 'lea'); top.id = 'lea-top'; chip = el('div', 'lea'); chip.id = 'lea-chip'; chip.setAttribute('role', 'status'); card = el('div', 'lea'); card.id = 'lea-card'; card.setAttribute('role', 'dialog');
  for (const e of [layer, bar, top, chip, card]) { e.hidden = true; document.body.appendChild(e); for (const n of ['pointerdown', 'mousedown', 'wheel', 'contextmenu', 'touchstart', 'click']) e.addEventListener(n, (ev) => { ev.stopPropagation(); if (n === 'contextmenu' || (n === 'wheel' && e === layer)) ev.preventDefault(); }, { passive: false }); }
  layer.addEventListener('pointerdown', onDown); layer.addEventListener('pointermove', onMove); layer.addEventListener('pointerup', onUp); layer.addEventListener('pointercancel', onUp); layer.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !ptr.down) ptr.in = false; });
  layer.addEventListener('wheel', (e) => { view.wantDist = clamp(view.wantDist * Math.exp(clamp(e.deltaY, -120, 120) * 0.0016), 8, 45); }, { passive: true });
  window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', (e) => { keys[e.code] = false; }, true); window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (stroke) finishStroke(); ptr.ids.clear(); ptr.down = false; ptr.mode = null; });
}
function paintBar() {
  if (!bar || !tool) return; bar.textContent = ''; const have = Object.keys(GROUPS).filter((g) => groupOk(g) && tools.some((t) => t.group === g)); if (have.length > 1) { const r = el('div', 'lrow'); for (const g of have) { const b = button(GROUPS[g], GROUPS[g], () => { if (g !== group) pick(tools.find((t) => t.group === g).id); }); b.setAttribute('aria-pressed', String(g === group)); r.append(b); } bar.append(r); }
  const r = el('div', 'lrow'), s = state[tool.id]; for (const t of shownTools()) { const b = button(svg(t.icon) + '<span>' + t.label + '</span>', t.label + (t.key ? ' (' + t.key.slice(-1) + ')' : ''), () => pick(t.id), 'tool'); b.setAttribute('aria-pressed', String(t === tool)); b.dataset.tool = t.id; r.append(b); } bar.append(r);
  if (tool.sizes || tool.options) { const o = el('div', 'lrow'); if (tool.sizes) { const a = button('−', 'Smaller brush', () => stepSize(-1)), z = button('+', 'Larger brush', () => stepSize(1)); a.disabled = s.size === tool.sizes[0]; z.disabled = s.size === tool.sizes[tool.sizes.length - 1]; o.append(a, el('span', 'size', tool.sizeLabel ? tool.sizeLabel(s.size) : 'Size ' + s.size + ' m'), z); } if (tool.options) tool.options.forEach((q, i) => { const b = button('<span class="sw" style="background:' + q.swatch + '"></span>' + q.label, q.label, () => setOpt(i), 'opt'); b.setAttribute('aria-pressed', String(i === s.opt)); o.append(b); }); bar.append(o); }
  const p = el('div'); p.id = 'lea-panel'; bar.append(p); if (tool.panel) guard(tool, 'panel', p); placeChip();
}
/** Redraw the bar, e.g. after a panel's own state changed. */
export const refresh = () => { if (isOpen) paintBar(); };
function paintTop() {
  top.textContent = ''; const p = home.plot, u = button(svg('<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -3)"/>'), 'Undo (Z)', doUndo), r = button(svg('<path d="m15 7 5 5-5 5M20 12H10a6 6 0 0 0 0 12" transform="translate(0 -3)"/>'), 'Redo (Shift Z)', doRedo); u.disabled = !home.canUndo(); r.disabled = !home.canRedo();
  top.append(u, r, button(svg('<path d="M19 12a7 7 0 1 1-2-5M17 2v5h-5"/>'), 'Turn the view (Q, E)', () => { view.turnTo = (view.turnTo ?? view.yaw) + Math.PI / 4; }), el('span', 'gap'), button('Step out', 'Step out: stand at the gate', () => home.stepOut()), button('More', 'More', more), button('Done', 'Done (Esc)', () => home.closeTending(), 'done'));
}
/** Called after every change, also those made elsewhere. */
export function changed() { dirty = true; if (!isOpen || !top.firstChild) return; const b = top.querySelectorAll('button'); b[0].disabled = !home.canUndo(); b[1].disabled = !home.canRedo(); }
function placeChip() { if (chip && bar) chip.style.bottom = bar.offsetHeight + 26 + 'px'; }
export function say(text, bad) { if (!chip || !text) return; if (chip.textContent !== text || saidBad !== !!bad) { chip.textContent = text; chip.className = 'lea' + (bad ? ' bad' : ''); saidBad = !!bad; } chip.hidden = false; sayT = bad ? 1.6 : 6; placeChip(); }
function showCard(title, build) { cancelStroke(); card.textContent = ''; card.append(el('h2', '', title)); card.setAttribute('aria-label', title); build(card); card.hidden = false; const b = card.querySelector('.main,input,button'); if (b) b.focus({ preventScroll: true }); }
function hideCard() { card.hidden = true; }
function welcome() {
  showCard('Lamplea', (c) => { c.append(el('p', '', 'Lamplight soaked into this meadow for years, so the ground moves under a patient hand and stays where you put it. It is yours to look after.')); const touch = G.intent.device === 'touch', pad = G.intent.device === 'gamepad';
    c.append(el('ul', '', touch ? '<li>One finger uses the tool.</li><li>Two fingers move, turn and zoom the view.</li><li>Undo is at the top left.</li>' : pad ? '<li>Hold A to use the tool, left stick to move.</li><li>Right stick turns, the triggers zoom.</li><li>Press the left stick to undo.</li>' : '<li>Left button uses the tool. Number keys choose it.</li><li>W A S D moves, right drag turns, the wheel zooms.</li><li>Z undoes, Esc leaves.</li>'));
    const b = el('div', 'btns'), done = () => { home.note(2); hideCard(); say(tool.hint, false); }, h = home.part('house'); if (h && h.starter && !home.plot.houses.length) b.append(button('Start with a cottage', 'Start with a cottage', () => { done(); const r = home.apply(h.starter()); if (!r.ok) say(r.reason, true); paintTop(); }, 'main'), button('Start empty', 'Start empty', done)); else b.append(button('Start shaping', 'Start shaping', done, 'main')); c.append(b); });
}
function more() {
  if (!card.hidden) { hideCard(); return; } showCard('Lamplea', (c) => { const b = el('div', 'btns'); if (tools.some((t) => t.group !== 'land')) { const f = button('Try everything: ' + (home.plot.free ? 'on' : 'off'), 'Try everything', () => { home.setFree(!home.plot.free); hideCard(); more(); }); f.setAttribute('aria-pressed', String(!!home.plot.free)); b.append(f); } b.append(button('Reset Lamplea', 'Reset Lamplea', reset), button('Back', 'Back', hideCard, 'main')); c.append(el('p', '', 'The hero can always leave with Step out, whatever the land looks like.'), b); });
}
function reset() { showCard('Reset Lamplea?', (c) => { c.append(el('p', '', 'All shaped land, water, houses and things go. Known patterns stay. One undo brings everything back while the game is open. Type LAMPLEA to confirm.')); const i = el('input'); i.type = 'text'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Type LAMPLEA to confirm'); const b = el('div', 'btns'), y = button('Reset', 'Reset', () => { hideCard(); act({ t: 'reset' }); paintTop(); }); y.disabled = true; i.addEventListener('input', () => { y.disabled = i.value.trim().toUpperCase() !== 'LAMPLEA'; }); b.append(y, button('Keep it', 'Keep it', hideCard, 'main')); c.append(i, b); i.focus(); }); }

// ---------- input ----------
const toNdc = () => { const r = layer.getBoundingClientRect(); return [(ptr.x / Math.max(1, r.width)) * 2 - 1, 1 - (ptr.y / Math.max(1, r.height)) * 2]; };
function onDown(e) {
  if (!isOpen) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (!card.hidden) return; try { layer.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ } ptr.device = e.pointerType || 'mouse'; ptr.ids.set(e.pointerId, { x: e.clientX, y: e.clientY }); ptr.in = true;
  if (ptr.device === 'touch' && ptr.ids.size >= 2) { cancelStroke(); ptr.mode = 'two'; pinch = null; return; } ptr.x = ptr.lx = e.clientX; ptr.y = ptr.ly = e.clientY; if (ptr.mode) return;
  if (e.button === 2) { ptr.mode = 'turn'; layer.classList.add('turn'); } else if (e.button === 1) { ptr.mode = 'pan'; layer.classList.add('turn'); } else { ptr.mode = 'tool'; aim(...toNdc()); startStroke(); } ptr.down = true;
}
let pinch = null;
function onMove(e) {
  if (!isOpen) return; const t = ptr.ids.get(e.pointerId); if (t) { t.x = e.clientX; t.y = e.clientY; } if (ptr.mode === 'two') { twoFingers(); return; } if (e.pointerType) ptr.device = e.pointerType; ptr.in = true; ptr.x = e.clientX; ptr.y = e.clientY; const dx = ptr.x - ptr.lx, dy = ptr.y - ptr.ly; ptr.lx = ptr.x; ptr.ly = ptr.y;
  if (ptr.mode === 'turn') { view.turnTo = undefined; view.yaw -= dx * 0.006; view.pitch = clamp(view.pitch + dy * 0.004, 35 * DEG, 70 * DEG); } else if (ptr.mode === 'pan') pan(-dx, dy);
}
/** Slide the view by screen pixels. */
function pan(dx, dy) { const k = view.dist * 0.0016; slide(dx * k, dy * k / Math.sin(view.pitch)); }
function slide(right, ahead) { const s = Math.sin(view.yaw), c = Math.cos(view.yaw); home.focus.x = clamp(home.focus.x + s * ahead - c * right, BOX.x0 + 1, BOX.x1 - 1); home.focus.z = clamp(home.focus.z + c * ahead + s * right, BOX.z0 + 1, BOX.z1 - 1); }
function twoFingers() { const [a, b] = [...ptr.ids.values()]; if (!a || !b) return; const n = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) }; if (pinch) { pan(-(n.x - pinch.x) * 1.3, (n.y - pinch.y) * 1.3); view.wantDist = clamp(view.wantDist * pinch.d / n.d, 8, 45); view.dist = view.wantDist; let t = n.a - pinch.a; t = Math.atan2(Math.sin(t), Math.cos(t)); view.turnTo = undefined; view.yaw += t; } pinch = n; }
function onUp(e) { ptr.ids.delete(e.pointerId); if (ptr.mode === 'two') { if (!ptr.ids.size) { ptr.mode = null; ptr.in = false; } pinch = null; return; } if (ptr.mode === 'tool' && isOpen) { if (e.type === 'pointercancel') cancelStroke(); else finishStroke(); } ptr.mode = null; ptr.down = false; layer.classList.remove('turn'); if (ptr.device === 'touch') ptr.in = false; }
const LEAVE = { KeyU: 1 };
function onKey(e) {
  if (!isOpen) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName); e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); if (!card.hidden) hideCard(); else if (stroke) cancelStroke(); else if (!guard(tool, 'back')) home.closeTending(); return; }
  if (card.hidden && guard(tool, 'take', e)) return;
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return; const onButton = e.target && e.target.tagName === 'BUTTON'; if (onButton && (e.code === 'Enter' || e.code === 'Space')) return; if (e.code === 'Tab') return; e.preventDefault(); if (!card.hidden) return; keys[e.code] = true; if (e.repeat) return;
  const t = tools.find((q) => q.key === e.code && q.group === group) || tools.find((q) => q.key === e.code && groupOk(q.group)); if (t) { pick(t.id); return; }
  if (e.code === 'KeyZ') { if (e.shiftKey) doRedo(); else doUndo(); } else if (e.code === 'BracketLeft') stepSize(-1); else if (e.code === 'BracketRight') stepSize(1); else if (e.code === 'KeyR') turnObject(e.shiftKey ? -1 : 1); else if (e.code === 'KeyI' || e.code === home.key) home.closeTending(); else if (e.code === 'Tab') stepGroup(); else if ((e.code === 'Delete' || e.code === 'Backspace') && tool.remove) guard(tool, 'remove', E); else if (LEAVE[e.code]) say('Press Done first.', false);
}
function turnObject(d) { E.turn = (E.turn + d + 16) % 16; guard(tool, 'turn', d); dirty = true; }
const dz = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
let padStroke = false;
/** Called right after input.update: read the pad, move the view, then empty the intent so nothing else in the game reacts. */
export function input(dt) {
  const list = navigator.getGamepads ? navigator.getGamepads() : [], gp = [...(list || [])].find((g) => g && g.connected && g.buttons.length >= 12) || null; let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), turn = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0), tilt = 0;
  if (gp) {
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), edge = (i) => { const d = b(i), was = padPrev[i]; padPrev[i] = d; return d && !was; }, lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0), v = (i) => (gp.buttons[i] ? gp.buttons[i].value || 0 : 0); if (lx || ly || rx || ry || gp.buttons.some((q) => q.pressed)) { ptr.device = 'pad'; }
    mx += lx; mz -= ly; turn += rx; tilt += ry; view.wantDist = clamp(view.wantDist * Math.exp((v(6) - v(7)) * dt * 1.4), 8, 45); const press = b(0) || b(2), cardOpen = !card.hidden, e0 = edge(0), e2 = edge(2);
    if (!cardOpen && !stroke && guard(tool, 'pad', gp, edge)) { for (let i = 0; i < 16; i++) edge(i); padStroke = press; quiet(); return; }
    if (cardOpen) { if (e0) { const q = card.querySelector('.main'); if (q) q.click(); } padStroke = press; } else if (press && !padStroke) { padStroke = true; if (e0 || e2) { ptr.device = 'pad'; aim(0, 0); startStroke(); } } else if (!press && padStroke) { padStroke = false; if (ptr.device === 'pad') finishStroke(); }
    if (edge(1)) { if (cardOpen) hideCard(); else if (stroke) cancelStroke(); else if (!guard(tool, 'back')) { home.closeTending(); quiet(); return; } } if (edge(3)) turnObject(1); if (edge(4)) stepSize(-1); if (edge(5)) stepSize(1); if (edge(14)) stepTool(-1); if (edge(15)) stepTool(1); if (edge(12)) setOpt(state[tool.id].opt - 1); if (edge(13)) setOpt(state[tool.id].opt + 1); if (edge(10)) doUndo(); if (edge(11)) doRedo(); if (edge(8)) stepGroup(); if (edge(9)) more();
  }
  if (!card.hidden) mx = mz = turn = tilt = 0; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } const sp = (6 + view.dist * 0.7) * dt; if (mx || mz) slide(mx * sp, mz * sp); if (turn) { view.turnTo = undefined; view.yaw -= turn * dt * 1.7; } if (tilt) view.pitch = clamp(view.pitch + tilt * dt * 0.9, 35 * DEG, 70 * DEG);
  quiet();
}
/** Nothing the hero, the menus or the hunt would act on leaves this frame. */
function quiet() { const i = G.intent; clearIntentEdges(i); i.moveX = 0; i.moveZ = 0; i.jumpHeld = false; i.sprint = false; i.attackHeld = false; i.attackHeldT = 0; }

// ---------- per frame ----------
export function update(dt) {
  if (G.intent.device === 'kbm' && ptr.device === 'pad' && ptr.in === true) ptr.device = 'mouse';
  if (ptr.device === 'pad') aim(0, 0); else if (ptr.in && ptr.mode !== 'two') aim(...toNdc()); else if (!ptr.down) E.hit = false;
  if (stroke) { read(); if (E.moved) guard(tool, 'move', E); guard(tool, 'held', E, dt); } E.moved = false; if (tool && tool.update) guard(tool, 'update', E, dt);
  pvT -= dt; const t = ghost.material.uniforms.uT.value + dt; ghost.material.uniforms.uT.value = ring.material.uniforms.uT.value = t; if (dirty && pvT <= 0) { dirty = false; pvT = 0.05; drawPreview(); } if (!E.hit) ghost.visible = ring.visible = false; sayT -= dt; if (sayT <= 0) chip.hidden = true;
}
const look = new THREE.Vector3();
export function camera(dt) {
  const f = home.focus, cam = G.cam, c = ctx.camera, k = view.snap ? 1 : 1 - Math.exp(-dt * 9); if (view.turnTo !== undefined) { const d = view.turnTo - view.yaw; if (Math.abs(d) < 0.005) { view.yaw = view.turnTo; view.turnTo = undefined; } else view.yaw += d * (1 - Math.exp(-dt * 8)); }
  view.dist += (view.wantDist - view.dist) * k; const gy = heightAt(f.x, f.z); view.y += (gy - view.y) * (view.snap ? 1 : 1 - Math.exp(-dt * 5)); view.snap = false; f.y = view.y; const h = Math.cos(view.pitch) * view.dist, fx = Math.sin(view.yaw), fz = Math.cos(view.yaw); let x = f.x - fx * h, z = f.z - fz * h, y = view.y + Math.sin(view.pitch) * view.dist;
  y = Math.max(y, heightAt(x, z) + 1.2, heightAt((x + f.x) / 2, (z + f.z) / 2) + 1); c.position.set(x, y, z); look.set(f.x, view.y, f.z); c.lookAt(look); c.updateMatrixWorld(); const dx = f.x - x, dy = view.y - y, dz2 = f.z - z, l = Math.hypot(dx, dy, dz2) || 1; cam.x = x; cam.y = y; cam.z = z; cam.fx = dx / l; cam.fy = dy / l; cam.fz = dz2 / l; cam.yaw = view.yaw; cam.shake = 0; dirty = dirty || ptr.device === 'pad'; return true;
}

// ---------- life cycle ----------
export function init(c, api) { ctx = c; home = api; landTools(); makeUI(); makePreview(); tool = tools[0]; window.addEventListener('resize', () => { if (isOpen) placeChip(); }); }
export function open() {
  isOpen = true; holdBefore = G.uiHold; G.uiHold = true; if (G.sys.input) G.sys.input.exitPointerLock(); document.body.classList.add('tending'); view.yaw = G.cam.yaw; view.turnTo = undefined; view.snap = true; view.wantDist = view.dist = 24; for (const k in keys) keys[k] = false; padPrev.fill(true); padStroke = true; ptr.ids.clear(); ptr.mode = null; ptr.down = false; ptr.device = G.intent.device === 'gamepad' ? 'pad' : 'mouse'; ptr.in = false;
  layer.hidden = bar.hidden = top.hidden = false; paintBar(); paintTop(); say(tool.hint, false); dirty = true; if (!(home.plot.met & 2)) welcome(); G.focus = null;
}
export function close() { cancelStroke(); if (tool && tool.leave) tool.leave(); isOpen = false; G.uiHold = holdBefore === true ? false : !!holdBefore; document.body.classList.remove('tending'); layer.hidden = bar.hidden = top.hidden = chip.hidden = true; hideCard(); ghost.visible = ring.visible = false; for (const k in keys) keys[k] = false; ptr.ids.clear(); quiet(); }
/** Put the welcome card away: another window opens over the view. It comes again next time. */
export const hush = () => { if (isOpen) hideCard(); };
/** Choose a tool from outside the bar. */
export const use = (id) => { if (isOpen) pick(id); };
export const setSize = (v) => { if (tool && tool.sizes && tool.sizes.includes(v)) { state[tool.id].size = v; dirty = true; if (isOpen) paintBar(); } };
export const status = () => ({ open: isOpen, tool: tool && tool.id, stroke, spot: { x: E.x, z: E.z, hit: E.hit }, view: { ...view }, device: ptr.device });
/** Point the same bar and tools at another plot (the shared start area, BUILD.md). api is shaped like home's api, plus X0, Z0 (plot origin),
 *  box (where the view may go) and only (groups shown). Returns the api it replaced, so the caller can hand the bar back. */
export function target(api) {
  const was = home; cancelStroke(); home = api; X0 = api.X0; Z0 = api.Z0; BOX = api.box || HOME_LOT;
  if (tool && !groupOk(tool.group)) { const t = tools.find((q) => groupOk(q.group)); if (t) pick(t.id); }
  dirty = true; if (isOpen) { paintBar(); paintTop(); } return was;
}
