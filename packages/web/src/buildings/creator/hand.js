// =============================================================================
// World — creator/hand.js
// Hand: touch anything that stands in the own world, then drag, turn, size, copy or remove it. Things and creatures alike; one action, one undo step.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt, on } from '../../core.js';
import * as tend from '../../worlds/dwamptopia/housing/home/tend.js';
import { OWN } from '../../worlds/dwamptopia/housing/home/plot.js';
import { designId, creature } from './doc.js';
import { kindOf } from './kinds.js';
import { el, button } from './look.js';

let own = null, home = null, sel = null, ring = null, grab = null, creatures = null;      // sel = { c: true, n } for a creature, { c: false, i, key } for a thing
const SZ = [2, 3, 4, 5, 6, 8], CZ = [3, 4, 5, 6];
export async function init(api) {
  own = api.own; home = api.home; creatures = await import('./creatures.js'); ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc83a', transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, fog: false })); ring.renderOrder = 22; ring.visible = false; ring.raycast = () => {}; ring.userData.noOutline = true; api.ctx.scene.add(ring); tend.registerTool(tool);
  on('creator:changed', () => { if (sel && !record()) select(null); else if (sel) tend.refresh(); });
}
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);
/** The record of what is selected; things are found again by their numbers, because removing others moves them up. */
function record() { if (!sel) return null; if (sel.c) return own.doc.creatures.find((r) => r[0] === sel.n) || null; const l = home.plot.items; if (same(l[sel.i], sel.key)) return l[sel.i]; const i = l.findIndex((q) => same(q, sel.key)); if (i < 0) return null; sel.i = i; return l[i]; }
function look(q) { const d = q[0] < OWN && home.part('decor'); if (d && d.heightOf) { const f = own.itemOf(q[0]) || {}, s = (q[6] || 4) / 4; return { x: q[1] / 4 + home.X0, y: d.heightOf(q, sel && !sel.c ? sel.i : -1), z: q[2] / 4 + home.Z0, r: Math.max(0.3, Math.min(1.2, Math.hypot(...(f.size || [0.4, 0.4])) * 0.8) * s), h: Math.max(0.2, Math.min(3, f.h || 1) * s) }; } const f = own.itemOf(q[0]) || {}, s = (q[6] || 4) / 4, x = q[1] / 4 + home.X0, z = q[2] / 4 + home.Z0; return { x, y: heightAt(x, z), z, r: Math.max(0.35, (f.reach || f.r || 0.4) * s), h: Math.max(0.3, (f.top || f.h || 1) * s) }; }
function name() { const r = record(); if (!r) return ''; if (sel.c) { const c = creature(r); return (c.name || kindOf(c.kind).name) + (creatures.place(sel.n)?.waiting ? ' (waiting for room)' : ''); } if (r[0] >= OWN) { const id = designId(own.doc, r[0]); return id ? own.doc.designs[id].object.name : 'Empty Parcel'; } const e = own.itemOf(r[0]); return (e && e.name) || 'Thing'; }
const P = new THREE.Vector3(), C = new THREE.Vector3();
/** What the pointer touches: the figure whose upright line lies closest to the ray. */
function touch() {
  const ray = tend.pointerRay(); let best = null, bd = 1; const test = (p, out) => { const w = Math.max(0.4, p.r * 0.8); for (let k = 0; k <= 5; k++) { P.set(p.x, p.y + p.h * k / 5, p.z); ray.closestPointToPoint(P, C); const d = C.distanceTo(P) / w + C.distanceTo(ray.origin) * 0.004; if (d < bd) { bd = d; best = out; } } };
  home.plot.items.forEach((q, i) => test(look(q), { c: false, i, key: q })); for (const r of own.doc.creatures) { const p = creatures.place(r[0]); if (p) test(p, { c: true, n: r[0] }); } return best;
}
function select(s) { sel = s; grab = null; if (!s) ring.visible = false; if (tend.status().tool === 'hand') { tend.refresh(); tend.say(s ? name() : tool.hint, false); } }
function act(label, ops, follow) { const r = own.run({ label, by: 'hand', ops }); if (!r.ok) { tend.say(r.reason, true); return false; } if (follow && sel && !sel.c) { sel.key = home.plot.items[sel.i]; } tend.refresh(); return true; }
function setThing(label, fn) { const r = record(); if (!r) return; const q = r.slice(); while (q.length < 7) q.push(q.length === 6 ? 4 : 0); fn(q); const i = sel.i, o = sel.key; sel.key = q[6] === 4 ? q.slice(0, 6) : q; if (!act(label, [{ t: 'items', set: [[i, q]] }], true)) sel.key = o; }
const setCreature = (label, v) => act(label, [{ t: 'creature', a: 'set', n: sel.n, v }]);
function turnBy(d) { const r = record(); if (!r) return; if (sel.c) setCreature('turn ' + name(), { turn: ((creature(r).turn + d) % 16 + 16) % 16 }); else setThing('turn ' + name(), (q) => { q[3] = ((q[3] + d) % 16 + 16) % 16; }); }
function grow(d) { const r = record(); if (!r) return; const l = sel.c ? CZ : SZ, now = (sel.c ? r[5] : r[6]) || 4, v = l[Math.max(0, Math.min(l.length - 1, l.indexOf(now) + d))]; if (v === now || !canSize()) return; if (sel.c) setCreature('size ' + name(), { size4: v }); else setThing('size ' + name(), (q) => { q[6] = v; }); }
function canSize() { const r = record(); if (!r) return false; if (sel.c) return !(r[4] === 1) && !kindOf(r[1]).solo; const e = own.itemOf(r[0]); return !!e && !e.fixed; }
function remove() { const r = record(); if (!r) return; const label = 'remove ' + name(), n = name(); if (act(label, [sel.c ? { t: 'creature', a: 'del', n: sel.n } : { t: 'items', del: [sel.i] }])) { select(null); tend.say(n + ' is gone. Z brings it back.', false); } }
function copy() { const r = record(); if (!r) return; let e, o; if (sel.c) { const c = creature(r); e = own.entries().find((q) => q.id === 'creature:' + c.kind); o = { rot: c.turn, size: c.size }; } else { const id = r[0] >= OWN ? 'my:' + designId(own.doc, r[0]) : 'item:' + (own.itemOf(r[0]) || {}).id; e = own.entries().find((q) => q.id === id); o = { rot: r[3], size: (r[6] || 4) / 4, tint: r[4] || 0 }; } if (e) own.holdEntry(e, { ...o, done: () => tend.use('hand') }); }
function manner() { const r = record(); if (!r || !sel.c) return; const c = creature(r); if (setCreature((c.manner ? 'calm ' : 'spar with ') + name(), { manner: c.manner ? 0 : 1 }) && !c.manner && c.size !== 1) tend.say('Ready to spar, at its own size.', false); }

const tool = {
  id: 'hand', group: 'things', key: 'KeyH', label: 'Hand', icon: '<path d="M8 21c-3-3-4-6-5-8 2-1 3 0 5 2V5c0-2 3-2 3 0v6V3c0-2 3-2 3 0v8V5c0-2 3-2 3 0v7c1-3 4-3 3 0-1 5-2 7-4 9z" fill="#ffe9b8"/>', hint: 'Touch something to choose it. Drag it to move it.', own: true, sizes: null, options: null,
  down(e) { const t = touch(); if (!t) { select(null); return; } if (!sel || sel.c !== t.c || (t.c ? sel.n !== t.n : sel.i !== t.i)) select(t); grab = { x: e.x, z: e.z, moved: false }; },
  held(e) { if (grab && !grab.moved && Math.hypot(e.x - grab.x, e.z - grab.z) > 0.45) grab.moved = true; }, cancel() { grab = null; },
  up(e) { const g = grab; grab = null; const r = record(); if (!g || !g.moved || !r) return; const x4 = Math.round(e.x * 4), z4 = Math.round(e.z * 4); if (sel.c) setCreature('move ' + name(), { x4, z4 }); else setThing('move ' + name(), (q) => { const d = q[0] < OWN && home.part('decor'), t = d && d.placeAt ? d.placeAt(own.itemOf(q[0]), e.x, e.z, q[3], { tint: q[4], size4: q[6], keep: true }) : null; if (t) { q[1] = t[1]; q[2] = t[2]; q[3] = t[3]; } else { q[1] = x4; q[2] = z4; } }); },
  turn(d) { turnBy(d); }, remove() { remove(); }, back() { if (sel) { select(null); return true; } return false; }, leave() { select(null); },
  take(ev) { if (!sel || ev.metaKey || ev.ctrlKey || ev.altKey || ev.repeat || /^(INPUT|TEXTAREA)$/.test(ev.target && ev.target.tagName)) return false; const f = { KeyJ: () => grow(-1), KeyK: () => grow(1), KeyC: copy }[ev.code]; if (!f) return false; ev.preventDefault(); f(); return true; },
  pad(gp, edge) { if (!sel) return false; if (edge(4)) { grow(-1); return true; } if (edge(5)) { grow(1); return true; } if (edge(12)) { copy(); return true; } if (edge(13)) { remove(); return true; } return false; },
  panel(p) {
    const r = el('div', 'own-tools'), add = (label, fn, off) => { const b = el('button', '', label); b.type = 'button'; b.disabled = !!off; b.addEventListener('click', () => { b.blur(); fn(); }); r.append(b); }, q = record();
    if (!q) { const b = own.budget(); r.append(el('span', 'what', 'Nothing chosen')); add('Send everyone home', () => act('everyone goes home', own.doc.creatures.map((c) => ({ t: 'creature', a: 'del', n: c[0] }))), !b.creatures[0]); add('Clear all things', () => act('clear all things', [{ t: 'items', del: home.plot.items.map((_, i) => i) }]), !b.things[0]); }
    else { r.append(el('span', 'what', name())); const f = !sel.c && q[0] < OWN && own.itemOf(q[0]); if (f && f.tints) add('Colour: ' + (f.tints[q[4]] || f.tints[0])[0], () => setThing('colour ' + name(), (v) => { v[4] = (v[4] + 1) % f.tints.length; })); add('Turn', () => turnBy(1)); add('Smaller', () => grow(-1), !canSize()); add('Bigger', () => grow(1), !canSize()); add('Copy', copy); if (sel.c && kindOf(q[1]).spar) add(q[4] ? 'Make calm' : 'Let spar', manner); add('Remove', remove); } p.append(r);
  },
  update(e) {
    const r = record(); if (!r) { ring.visible = false; return; } const p = sel.c ? creatures.place(sel.n) : look(r); if (!p) { ring.visible = false; return; } let { x, z } = p; if (grab && grab.moved && e.hit) { x = Math.round(e.x * 4) / 4 + home.X0; z = Math.round(e.z * 4) / 4 + home.Z0; } ring.visible = true; ring.position.set(x, heightAt(x, z) + 0.08, z); ring.scale.setScalar(Math.max(0.5, p.r) * 1.15);
  },
};
export function update() { if (ring && ring.visible && !home.tending) ring.visible = false; }
export const status = () => ({ selected: sel && name(), sel });
