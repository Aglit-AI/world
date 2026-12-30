// World server: tagscheck.mjs. Everybody who writes names over heads does it on the same page, without getting in each other's way:
// the villagers (ui.js), the dog and the cat (strays/tag.js), named animals (wildlife/sign.js) and slimes (kevins/tags.js). Needs no browser.
//   node server/tagscheck.mjs
import { readFileSync } from 'node:fs';

let failed = 0, passed = 0;
const ok = (name, c, more = '') => { c ? passed++ : failed++; console.log((c ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
/** Just enough of a page. */
class El {
  constructor() { this.children = []; this.parentNode = null; this.style = {}; this.names = new Set(); this.text = ''; this.classList = { add: (c) => this.names.add(c), remove: (c) => this.names.delete(c), toggle: (c, on) => (on ? this.names.add(c) : this.names.delete(c)), contains: (c) => this.names.has(c) }; }
  get className() { return [...this.names].join(' '); } set className(v) { this.names = new Set(v.split(' ').filter(Boolean)); Object.assign(this.classList, { add: (c) => this.names.add(c), remove: (c) => this.names.delete(c) }); }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); } set textContent(v) { this.children = []; this.text = String(v); }
  get innerHTML() { return this.textContent; } set innerHTML(v) { this.textContent = v; }
  get isConnected() { let e = this; while (e.parentNode) e = e.parentNode; return e === document.body; }
  put(l, at) { for (const e of l) { if (e.parentNode) e.remove(); e.parentNode = this; } this.children.splice(at, 0, ...l); }
  append(...l) { this.put(l, this.children.length); } appendChild(e) { this.append(e); return e; } prepend(...l) { this.put(l, 0); }
  remove() { const p = this.parentNode; if (p) p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; }
  setAttribute() {} addEventListener() {}
  cloneNode() { const e = new El(); e.className = this.className; e.text = this.text; Object.assign(e.style, this.style); e.append(...this.children.map((c) => c.cloneNode())); return e; }
  *all() { for (const c of this.children) { yield c; yield* c.all(); } }
  querySelectorAll(s) { return [...this.all()].filter((e) => e.names.has(s.slice(1))); } querySelector(s) { return this.querySelectorAll(s)[0] || null; }
}
const body = new El(), root = new El(); body.append(root);
globalThis.innerWidth = 1280; globalThis.innerHeight = 720;
globalThis.document = { body, createElement: () => new El(), getElementById: (id) => (id === 'ui-root' ? root : null), querySelector: (s) => body.querySelector(s), querySelectorAll: (s) => body.querySelectorAll(s) };

// the villagers' tag exactly as ui.js writes it
const html = (readFileSync(new URL(import.meta.resolve('#game/ui.js')), 'utf8').match(/<div class="ntag">.*?<\/div><\/div>/) || [''])[0], parts = [...html.matchAll(/class="(ntag-[a-z]+)"/g)].map((m) => m[1]);
ok('the villagers\' tag is found in ui.js', parts.length >= 3, parts.join(' '));
const layer = new El(); root.append(layer); for (let n = 0; n < 8; n++) { const t = new El(); t.className = 'ntag'; for (const c of parts) { const e = new El(); e.className = c; t.append(e); } layer.append(t); }

const { G } = await import('#game/core.js'), slimes = await import('#game/worlds/dwamptopia/settlements/kevins/tags.js'), strays = await import('#game/worlds/dwamptopia/settlements/strays/tag.js'), wild = await import('#game/worlds/dwamptopia/creatures/wildlife/sign.js');
const V = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; }, clone() { return V(this.x, this.y, this.z); }, project() { this.x /= 20; this.y /= 20; this.z = 0.5; return this; } });
G.mode = 'play'; G.player = { pos: V() }; G.three = { ...G.three, camera: { position: V() } };
const seen = () => body.querySelectorAll('.ntag-name').filter((e) => e.names.has('on') && Number(e.parentNode.style.opacity) > 0).map((e) => e.textContent).sort().join(', ');
const S = () => { slimes.tag('Kevin', 2, 0, 1); slimes.tag('Tong', 3, 0, 1); slimes.tagsDone(); }, D = () => { strays.tag('dog', 'Dog', 1, 1, 1, 3); strays.tag('cat', 'Cat', 4, 1, 1, 4); }, W = () => wild.sign({ k: { name: 'Bird', named: 14, size: 1 }, x: 5, y: 1, z: 1, dist: 3 }, true);
let error = ''; const frame = (...l) => { for (const f of l) try { f(); } catch (err) { error += err.message + ' '; } };
frame(S); frame(D); frame(W); ok('slimes first, then the dog and the cat, then an animal: no error', !error, error); ok('and all five names can be read', seen() === 'Bird, Cat, Dog, Kevin, Tong', seen());
error = ''; for (let n = 0; n < 3; n++) frame(D, S); ok('they stay for the next frames', !error && seen() === 'Bird, Cat, Dog, Kevin, Tong', error + seen());
ok('nobody is written into a villager\'s tag', layer.children.slice(0, 8).every((t) => t.textContent === '')); ok('the first tag of the page is a whole one, fit to be copied', document.querySelector('.ntag').children.length === parts.length);
G.mode = 'menu'; frame(S, D); ok('no slime, dog or cat has a name over a menu', !/Kevin|Tong|Dog|Cat/.test(seen()), seen());
console.log('\n' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
