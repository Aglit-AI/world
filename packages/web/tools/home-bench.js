// Browser helper for testing the homestead by hand: import('/tools/home-bench.js') on a local test page. Not loaded by the game.
// Keeps its own save key, collects errors, and lets a test look from any place: shot([camera x, y, z, target x, y, z]) in lot metres.
const w = window; w.__errs = []; for (const k of ['error', 'warn']) { const o = console[k]; console[k] = (...a) => { w.__errs.push(k + ': ' + a.map((x) => (x && x.stack ? x.stack.slice(0, 600) : String(x))).join(' ').slice(0, 800)); o.apply(console, a); }; }
w.addEventListener('error', (e) => w.__errs.push('ERR ' + e.message + ' ' + e.filename + ':' + e.lineno));
const FILES = ['catalog', 'rules', 'panel', 'pieces', 'house', 'decor', 'life', 'index', 'plot', 'tend', 'kitset', 'land'].map((f) => 'src/worlds/dwamptopia/housing/home/' + f + '.js').concat(['main', 'core', 'data', 'player', 'world', 'quests', 'ui', 'anime/vrmhero', 'anime/slimes', 'anime/look/cohesion', 'creator/index', 'creator/bring', 'creator/hand', 'creator/photo', 'creator/look', 'creator/bar', 'creator/draw', 'creator/doc', 'creator/creatures', 'creator/kinds', 'creator/starters', 'creator/objects', 'creator/mood'].map((f) => 'src/' + f + '.js'), ['tools/home-bench.js']);
export async function fresh() { await Promise.all(FILES.map((f) => fetch('/' + f, { cache: 'reload' }).then((r) => r.text()).catch(() => 0))); setTimeout(() => location.reload(), 60); return 'reloading'; }
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
export async function boot(key, isNew) {
  const t0 = Date.now(); while ((!w.__core || w.__core.G.mode !== 'title') && Date.now() - t0 < 35000) await nap(300); const G = w.__core.G; w.__data.GAME.saveKey = key; w.HS = G.sys.home; w.HA = w.HS.api; w.C = await import('/src/worlds/dwamptopia/housing/home/catalog.js');
  const cam = G.three.camera, base = Object.getPrototypeOf(cam).updateMatrixWorld; w.__shot = null; cam.updateMatrixWorld = function (f) { if (w.__shot && !cam.busy_) { const s = w.__shot; cam.position.set(HA.X0 + s[0], s[1], HA.Z0 + s[2]); cam.busy_ = true; cam.lookAt(HA.X0 + s[3], s[4], HA.Z0 + s[5]); cam.busy_ = false; } base.call(cam, f); };
  const st = document.createElement('style'); document.head.append(st); w.hudoff = (v) => { st.textContent = v ? 'body>*:not(canvas):not(.lea):not(#lea-layer):not(script){opacity:0!important}' : ''; }; w.shot = (a, n = 2) => { w.__shot = a; for (let i = 0; i < n; i++) w.__dbg.step(1); };
  setTimeout(() => w.__core.emit(isNew ? 'ui:newGame' : 'ui:continue'), 20); return 'title after ' + (Date.now() - t0) + ' ms';
}
w.key = (c, d) => { const e = new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, key: c.replace('Key', '').toLowerCase(), bubbles: true }); (document.activeElement || document.body).dispatchEvent(e); };
w.go = (x, z, yaw = Math.PI, n = 3) => { w.__core.G.sys.player.teleport(HA.X0 + x, HA.Z0 + z, yaw); for (let i = 0; i < n; i++) w.__dbg.step(1, 0.15); };
w.P = (id, x, z, o = {}) => { const e = w.C.itemById(id), v = [e.type, Math.round(x * 4), Math.round(z * 4), o.r || 0, o.t || 0, 0]; if (o.s) v.push(o.s); const r = HA.apply({ t: 'item', a: 'put', v }); return r.ok ? 'ok' : id + ': ' + r.reason; };
w.press = (text, q = '#lea-layer button, .lea button, #lea-sheet button, #lea-bar button') => { const b = [...document.querySelectorAll(q)].find((n) => n.textContent.trim() === text); if (!b) return 'no ' + text; b.click(); w.__dbg.step(1); return 'ok'; };
export async function playing() { const t0 = Date.now(); while (w.__core.G.mode !== 'play' && Date.now() - t0 < 30000) await nap(300); return w.__core.G.mode; }
