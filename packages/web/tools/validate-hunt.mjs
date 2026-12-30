// Hunt data integrity check. Run: node tools/validate-hunt.mjs [-v]   (exit code 1 on any error)
// Checks huntdata.js against itself, against data.js / core.js, and against the real terrain.
import { readFileSync } from 'node:fs';
import * as D from '../src/worlds/dwamptopia/content/data.js';
import * as core from '../src/core.js';
const itemsBefore = Object.keys(D.ITEMS).length, weaponsBefore = Object.keys(D.WEAPONS).length;
const H = await import('../src/worlds/dwamptopia/creatures/huntdata.js');
const verbose = process.argv.includes('-v');
// the systems layer (blocks, parry) cuts four quarries into the terrain at boot: check against the world as it will be
let S = null; try { S = await import('../src/mechanics/systems/data.js'); } catch { /* not there: plain terrain */ }
const PITS = (S && S.QUARRIES && !process.argv.includes('--plain')) ? S.QUARRIES : [];
for (const q of PITS) if (!D.TERRAIN_ZONES.some((t) => t.id === q.id)) D.TERRAIN_ZONES.push({ type: 'flat', id: q.id, x: q.x, z: q.z, r: q.r, fall: q.fall, h: q.h });
const inPit = (x, z, pad) => PITS.some((q) => Math.abs(x - q.x) < 9 + pad && Math.abs(z - q.z) < 9 + pad);
const errs = [], warn = [];
const E = (m) => errs.push(m), W = (m) => warn.push(m);
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const T = H.HUNT_TUNE, EL = D.ELEMENT_IDS;

core.buildTerrain();
const nodesBefore = JSON.stringify(core.gatherNodes());

// ---------------------------------------------------------------- vocabulary
const STATS = new Set(Object.keys(H.STAT_NAMES));
const statsOk = (where, s) => { for (const k in s || {}) { if (!STATS.has(k)) E(where + ': unknown stat ' + k); if (!Number.isFinite(s[k])) E(where + ': stat value ' + k); } };
const perksOk = (where, p) => { for (const k in p || {}) { if (!H.PERKS[k]) E(where + ': unknown perk ' + k); if (!Number.isFinite(p[k])) E(where + ': perk value ' + k); } };
const itemsOk = (where, list) => { for (const [id, n] of list || []) { if (!D.ITEMS[id]) E(where + ': unknown item ' + id); if (!(n > 0) || n !== Math.floor(n)) E(where + ': bad count ' + id); } };
const glyphs = new Set([...src('ui.js').matchAll(/(?:^|[\s,{])([a-z][A-Za-z]*): ?(?:[`'(]|[A-Z]{3,})/gm)].map((m) => m[1]).concat(EL));
const iconOk = (where, i) => { if (!glyphs.has(i)) E(where + ': unknown icon ' + i); };
for (const e of EL) if (!H.TOLLS[e]) E('no toll for ' + e);
const PASSIVES = { procHit: ['chance', 'cd', 'scale', 'radius', 'element'], nthHit: ['n', 'scale', 'radius', 'element'], afterSkill: ['dur', 'stats'], afterUlt: ['dur', 'stats'], onReaction: ['dur', 'stats'], onSwitchIn: ['dur', 'stats'], lowHp: ['below', 'stats'], highHp: ['above', 'stats'], stat: ['always'] };
const combat = src('worlds/dwamptopia/battles/combat.js') + src('core.js');
for (const k in PASSIVES) if (k !== 'stat' && !combat.includes("'" + k + "'")) E('combat.js / core.js do not implement passive ' + k);

// ---------------------------------------------------------------- places
const slopeMax = (x, z, r) => { let m = 0; for (let a = 0; a < 24; a++) for (const f of [0.3, 0.6, 1]) m = Math.max(m, core.slopeAt(x + Math.sin(a * 0.2618) * r * f, z + Math.cos(a * 0.2618) * r * f)); return m; };
for (const id in H.HUNT_AREAS) { const a = H.HUNT_AREAS[id];
  if (a.id !== id) E('area id ' + id);
  if (core.biomeAt(a.x, a.z) !== a.biome) E('area ' + id + ' biome is ' + core.biomeAt(a.x, a.z));
  if (core.isReserved(a.x, a.z, a.r)) E('area ' + id + ' overlaps a reserved spot');
  let inBiome = 0, n = 0, deep = 0;
  for (let k = 0; k < 72; k++) { const f = [0.35, 0.7, 1][k % 3] * a.r, x = a.x + Math.sin(k * 0.0873 * 1) * f, z = a.z + Math.cos(k * 0.0873) * f; n++; if (core.biomeAt(x, z) === a.biome) inBiome++; if (core.waterDepthAt(x, z) > 0.8) deep++; }
  if (inBiome / n < 0.6) W('area ' + id + ' only ' + Math.round(inBiome / n * 100) + '% inside its biome');
  if (deep) E('area ' + id + ' has deep water');
  const s = slopeMax(a.x, a.z, a.r); if (s > 0.72) E('area ' + id + ' too steep ' + s.toFixed(2)); else if (verbose) console.log('area', id, 'slope', s.toFixed(2));
  for (const c of D.CAMPS) { const d = Math.hypot(c.x - a.x, c.z - a.z) - c.r - a.r; if (d < 0) E('area ' + id + ' overlaps enemy camp ' + c.id); else if (d < 8) W('area ' + id + ' is ' + d.toFixed(0) + ' m from camp ' + c.id); }
  if (inPit(a.x, a.z, a.r + 1)) E('area ' + id + ' touches a quarry');
  if (a.stones.length < 3) E('area ' + id + ' needs 3+ stones');
  for (const [x, z] of a.stones) { const d = Math.hypot(x - a.x, z - a.z); if (d > a.r + 2 || d < a.r * 0.6) E('stone off the ring in ' + id); if (core.slopeAt(x, z) > 0.6) W('stone on a slope in ' + id); }
}
const seenHz = new Set();
for (const h of H.HUNT_HAZARDS) { const a = H.HUNT_AREAS[h.area], k = H.HAZARD_KINDS[h.kind];
  if (seenHz.has(h.id)) E('duplicate hazard ' + h.id); seenHz.add(h.id);
  if (!a || !k) { E('hazard ref ' + h.id); continue; }
  if (Math.hypot(h.x - a.x, h.z - a.z) > a.r) E('hazard outside its area ' + h.id);
  if (core.waterDepthAt(h.x, h.z) > 0.5) E('hazard under water ' + h.id);
  for (const [x, z] of a.stones) if (Math.hypot(h.x - x, h.z - z) < 4) W('hazard close to a stone ' + h.id);
  if (k.needs && !EL.includes(k.needs)) E('hazard needs ' + h.id); if (k.toll && !H.TOLLS[k.toll[0]]) E('hazard toll ' + h.id); iconOk('hazard ' + h.kind, k.icon); }
for (const id in H.HUNT_AREAS) if (!H.HUNT_HAZARDS.some((h) => h.area === id)) E('no hazard in ' + id);
for (const id in H.HUNT_CAMPS) { const c = H.HUNT_CAMPS[id];
  if (!D.WAYPOINT_MAP[c.waypoint]) E('camp waypoint ' + id); if (core.isReserved(c.x, c.z, 4)) E('camp reserved ' + id); if (core.biomeAt(c.x, c.z) !== c.biome) E('camp biome ' + id + ' is ' + core.biomeAt(c.x, c.z));
  if (slopeMax(c.x, c.z, 5) > 0.35) E('camp sloped ' + id); if (core.heightAt(c.x, c.z) < 0.5) E('camp wet ' + id);
  for (const a in H.HUNT_AREAS) if (Math.hypot(H.HUNT_AREAS[a].x - c.x, H.HUNT_AREAS[a].z - c.z) - H.HUNT_AREAS[a].r < 10) E('camp ' + id + ' too close to ' + a); }
const resv = new Set();
for (const k in H.HUNT_ROUTES) { const p = H.HUNT_ROUTES[k], [a, b] = k.split('>'), A = H.placeOf(a), B = H.placeOf(b);
  if (!A || !B) { E('route ends ' + k); continue; }
  if (p[0][0] !== A.x || p[0][1] !== A.z || p[p.length - 1][0] !== B.x || p[p.length - 1][1] !== B.z) E('route does not touch its ends ' + k);
  let mx = 0; for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.ceil(L); for (let j = 0; j <= n; j++) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * j / n, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * j / n; mx = Math.max(mx, core.slopeAt(x, z)); if (inPit(x, z, 2)) E('route through a quarry ' + k); if (core.isReserved(x, z, 0.5)) resv.add(k); if (core.waterDepthAt(x, z) > 0.95) E('route through deep water ' + k); if (Math.hypot(x - D.VILLAGE.x, z - D.VILLAGE.z) < D.VILLAGE.radius) E('route through the village ' + k); } }
  if (mx > 0.62) E('route too steep ' + k + ' ' + mx.toFixed(2)); }
for (const k of resv) W('route brushes a reserved spot ' + k);
for (const s of [H.HUNT_SLATE, H.HUNT_BENCH]) { if (Math.abs(core.heightAt(s.x, s.z) - D.VILLAGE.groundY) > 0.2) E('village fixture height ' + s.id); core.checkCond(s.unlock); if (s.unlock.questDone && !D.QUESTS[s.unlock.questDone]) E('unlock quest ' + s.id);
  for (const b of D.VILLAGE.buildings) if (Math.abs(b.x - s.x) < b.w / 2 + 0.8 && Math.abs(b.z - s.z) < b.d / 2 + 0.8 && Math.abs(Math.sin(2 * b.yaw)) < 0.3) W('fixture ' + s.id + ' near building ' + b.id);
  for (const id in D.NPCS) if (Math.hypot(D.NPCS[id].x - s.x, D.NPCS[id].z - s.z) < 2) E('fixture ' + s.id + ' on top of ' + id);
  for (const p in D.VILLAGE.props) if (Math.hypot(D.VILLAGE.props[p].x - s.x, D.VILLAGE.props[p].z - s.z) < 3.5) E('fixture ' + s.id + ' too close to ' + p); }

// ---------------------------------------------------------------- beasts
const OPS = { arc: ['range', 'arc'], circle: ['radius'], line: ['length', 'width'], ring: ['speed', 'maxR', 'width'], charge: ['dist', 'speed', 'width'], leap: ['air', 'lock', 'radius', 'maxDist'], burrow: ['speed', 'dur', 'lock', 'radius'],
  lob: ['n', 'spread', 'flight', 'aoe', 'visual'], shoot: ['n', 'speed', 'radius', 'life', 'visual'], rain: ['n', 'radius', 'spreadR', 'gap', 'delay'], steps: ['n', 'gap', 'delay', 'radius'], beam: ['length', 'width', 'sweep', 'dur', 'tick'],
  spin: ['radius', 'dur', 'tick', 'speed'], cloud: ['n', 'radius', 'dur', 'stamina'], pools: ['n', 'radius', 'dur', 'tick', 'dmg'], pull: ['radius', 'strength', 'dur', 'then'], flash: ['range', 'arc', 'stun'] };
const VISUALS = new Set(['pebble', 'tideGlob', 'glassShard', 'starBolt', 'meteor', 'spore']);
const CLIPS = new Set(['snap', 'swipe', 'slam', 'stomp', 'rear', 'charge', 'kick', 'body', 'tail', 'spin', 'spit', 'shake', 'burrow', 'leap', 'roar', 'beam', 'flap', 'dive', 'stab', 'step', 'cast']);
const BONES = new Set(['head', 'neck', 'chest', 'back', 'belly', 'rump', 'tail', 'foreL', 'foreR', 'hindL', 'hindR', 'wingL', 'wingR']);
const HABITS = new Set(['graze', 'scratch', 'dig', 'survey', 'headbutt', 'lurk', 'lure', 'soak', 'bask', 'eat_coal', 'doze', 'preen', 'circle', 'lampgaze', 'balance', 'gaze']);
const FLAGS_BY_CODE = new Set(['headOut', 'flipped']);
const ATS = new Set(['body', 'front', 'rear', 'head', 'tail', 'back', 'hero', 'last']);
if (H.BEAST_IDS.length !== Object.keys(H.BEASTS).length) E('BEAST_IDS incomplete');
const biomesCovered = new Set();
for (const id of H.BEAST_IDS) { const b = H.BEASTS[id], w = 'beast ' + id; if (!b || b.id !== id) { E(w); continue; }
  biomesCovered.add(b.biome); if (!D.ELEMENTS[b.element]) E(w + ' element'); if (!H.HUNT_MUSIC[b.music]) E(w + ' music ' + b.music);
  for (const e of EL) { if (!(b.elem[e] > 0 && b.elem[e] <= 1.6)) E(w + ' elem ' + e); if (!(b.toll[e] >= 0 && b.toll[e] <= 3)) E(w + ' toll ' + e); } if (!(b.toll.daze >= 0)) E(w + ' toll daze');
  for (const e of b.best) if (!(b.elem[e] >= 1.15)) E(w + ' best element not effective ' + e);
  if (b.toll[b.element] > 1) E(w + ' too easily affected by its own element');
  if (!H.HUNT_CAMPS[b.camp]) E(w + ' camp'); for (const a of [...b.areas, b.lair, b.feedAt]) if (!H.HUNT_AREAS[a]) E(w + ' area ' + a);
  if (!b.areas.some((a) => H.HUNT_AREAS[a].biome === b.biome)) E(w + ' never visits its own biome');
  if (!b.habits.every((h) => HABITS.has(h))) E(w + ' habit'); if (!['defends', 'hunts', 'ignores'].includes(b.mood)) E(w + ' mood');
  const all = [...new Set([...b.areas, b.lair])]; for (const a of all) { if (!H.routeBetween(b.camp, a) && a !== b.lair && !all.some((q) => q !== a && H.routeBetween(b.camp, q) && H.routeBetween(q, a))) E(w + ' no way from camp to ' + a); for (const q of all) if (a !== q && !H.routeBetween(a, q)) E(w + ' no route ' + a + ' > ' + q); }
  const ids = new Set(), sets = new Set(FLAGS_BY_CODE);
  for (const p of b.parts) if (p.onBreak && p.onBreak.set) for (const f in p.onBreak.set) sets.add(f);
  const reachable = b.parts.filter((p) => !p.when && ['foreL', 'foreR', 'hindL', 'hindR', 'belly', 'tail', 'rump'].includes(p.bone)); if (!reachable.length) E(w + ' has no low part');
  let brk = 0, tender = 0;
  for (const p of b.parts) { const pw = w + '.' + p.id; if (ids.has(p.id)) E(pw + ' duplicate'); ids.add(p.id);
    if (!BONES.has(p.bone) && !p.bone.startsWith('feature:')) E(pw + ' bone ' + p.bone); if (!(p.r > 0.2 && p.r < 2.6)) E(pw + ' r'); if (p.zone.length !== 3 || p.zone.some((z) => !(z > 0.1 && z < 1.8))) E(pw + ' zone');
    for (const k of ['after', 'open']) if (p[k] && p[k].length !== 3) E(pw + ' ' + k); for (const e in p.el || {}) if (!EL.includes(e)) E(pw + ' el');
    if (Math.max(...p.zone, ...(p.after || [0]), ...(p.open || [0])) >= 1.2) tender++;
    if (p.brk) { brk++; if (!p.after) E(pw + ' breaks without an after zone'); const tot = p.brk.reduce((a, c) => a + c, 0); if (tot > b.hp * 0.13) W(pw + ' takes ' + Math.round(tot / b.hp * 100) + '% of HP to break'); }
    if (p.sever) { brk++; if (p.drop !== 'tailbreak') E(pw + ' sever drop'); if (!b.drops.tail) E(w + ' tail table'); }
    if ((p.brk) && !b.drops[p.drop]) E(pw + ' drop table ' + p.drop); if ((p.brk || p.sever) && !(p.onBreak && p.onBreak.say)) E(pw + ' onBreak');
    if (p.when && !sets.has(p.when)) E(pw + ' when ' + p.when);
    if (p.onBreak) { for (const a of p.onBreak.disable || []) if (!b.attacks.some((x) => x.id === a)) E(pw + ' disables ' + a); for (const a in p.onBreak.weaken || {}) { const at = b.attacks.find((x) => x.id === a); if (!at) { E(pw + ' weakens ' + a); continue; } for (const oi of p.onBreak.weaken[a].drop || []) if (!at.ops[oi]) E(pw + ' drops op ' + a + '#' + oi); } } }
  if (brk < 4) E(w + ' has only ' + brk + ' breakable parts'); if (tender < 2) E(w + ' has too few tender parts');
  for (const l of b.rig.legs) if (!ids.has(l.part || l.id) && !ids.has(l.id.replace('fore', 'foreleg').replace('hind', 'hindleg')) && !ids.has(l.id.replace('fore', 'paw')) && !l.id.startsWith('hind')) E(w + ' rig leg without a part ' + l.id);
  // attacks
  const aids = new Set(); let calm = 0;
  for (const a of b.attacks) { const aw = w + '/' + a.id; if (aids.has(a.id)) E(aw + ' duplicate'); aids.add(a.id);
    if (!CLIPS.has(a.clip)) E(aw + ' clip ' + a.clip); if (!['front', 'rear', 'any'].includes(a.face)) E(aw + ' face'); if (!a.ops.length) E(aw + ' no ops'); if (!a.tell || !a.answer) E(aw + ' needs tell + answer text');
    if (a.element !== 'none' && !EL.includes(a.element)) E(aw + ' element'); if (!(a.range[0] < a.range[1])) E(aw + ' range');
    const minWind = b.tier === 1 ? 0.7 : 0.6; if (a.wind < minWind) E(aw + ' windup too short ' + a.wind); if (a.wind * T.anger.wind < T.minWind) E(aw + ' enraged windup too short'); if (a.rec < 0.8) E(aw + ' recovery too short');
    if (a.dmg > 2.2) E(aw + ' damage ' + a.dmg); if (a.dmg >= 1.4 && !a.heavy) W(aw + ' strong but not heavy'); if (a.dmg >= 1.8 && a.wind + a.act < 1.2) E(aw + ' signature hit with too little warning');
    if (!a.gate || (a.gate.state && !a.gate.rage)) calm++;
    if (a.gate) for (const g in a.gate) { if (!['below', 'rage', 'gauge', 'state', 'weather'].includes(g)) E(aw + ' gate ' + g); if (g === 'gauge' && !b.gauge) E(aw + ' gate without gauge'); if (g === 'state' && !b.gauge) E(aw + ' state gate'); if (g === 'weather' && !(b.weather && Object.values(b.weather).some((x) => x && x.element === a.gate.weather))) E(aw + ' weather gate'); }
    let end = 0;
    for (const o of a.ops) { const need = OPS[o.op]; if (!need) { E(aw + ' op ' + o.op); continue; } for (const k of need) if (o[k] === undefined) E(aw + ' op ' + o.op + ' lacks ' + k); if (o.visual && !VISUALS.has(o.visual)) E(aw + ' visual ' + o.visual); if (o.dmg !== undefined && o.dmg > 2.2) E(aw + ' op damage'); if (o.toll && !H.TOLLS[o.toll]) E(aw + ' op toll');
      if (o.at && !ATS.has(o.at) && !(o.at.startsWith('feature:') && b.parts.some((p) => p.bone === o.at))) E(aw + ' op at ' + o.at);
      if (!o.at && ['arc', 'circle', 'line', 'ring', 'lob', 'shoot', 'rain', 'beam', 'cloud', 'pools', 'pull', 'flash'].includes(o.op)) E(aw + ' op ' + o.op + ' lacks at');
      if (H.ANSWER_KIND[o.op] === undefined) E(aw + ' op without answer kind ' + o.op); if (S && S.DEFENCE && H.ANSWER_KIND[o.op] && S.DEFENCE.answers[H.ANSWER_KIND[o.op]] === undefined) E(aw + ' unknown answer kind');
      end = Math.max(end, o.t + (o.op === 'charge' ? Math.min(o.dist / o.speed, 3) : o.op === 'leap' ? o.air : o.op === 'burrow' ? o.dur : o.op === 'beam' || o.op === 'spin' || o.op === 'pull' ? o.dur : 0)); }
    if (end > a.act + 0.45 && !['rain', 'lob'].includes(a.ops[0].op)) E(aw + ' ops run ' + end.toFixed(2) + ' s but act is ' + a.act);
  }
  if (calm < 4) E(w + ' only ' + calm + ' ungated attacks'); if (b.attacks.length < 7) E(w + ' too few attacks');
  if (!b.attacks.some((a) => a.face !== 'front' && !a.gate)) E(w + ' never answers from behind');
  for (const c of b.chains) for (const s of c.seq) if (!aids.has(s)) E(w + ' chain ' + s);
  if (b.gauge) for (const r in b.gauge.rise) if (!aids.has(r)) E(w + ' gauge rise ' + r);
  if (b.weather) for (const a of b.areas) { const we = b.weather[a]; if (!we) E(w + ' weather for ' + a); else { if (!aids.has(we.signature)) E(w + ' signature ' + we.signature); for (const e of we.best) if (!EL.includes(e)) E(w + ' weather best'); } }
  for (const k of ['print', 'mark', 'shed', 'feed']) if (!b.signs[k]) E(w + ' sign ' + k); for (const k of ['silhouette', 'habitat', 'manner', 'tip', 'story']) if (!b.book[k]) E(w + ' book ' + k);
  for (const k of ['hide', 'belly', 'eye', 'gall']) if (!/^#[0-9a-f]{6}$/i.test(b.palette[k] || '')) E(w + ' palette ' + k); for (const k in b.palette) if (!/^#[0-9a-f]{6}$/i.test(b.palette[k])) E(w + ' palette ' + k);
  // drops
  const M = H.MATS[id]; for (const s in b.drops) { if (!b.drops[s].length) E(w + ' empty table ' + s); for (const r of b.drops[s]) { const it = M[r[0]]; if (!it) { E(w + ' drop slot ' + s + '.' + r[0]); continue; } if (!D.ITEMS[it]) E(w + ' drop item ' + it); if (!(r[1] > 0 && r[2] > 0)) E(w + ' drop weight ' + s); if (r[0] === 'p' && ['body', 'shed', 'reward', 'tail'].includes(s)) E(w + ' break-only trophy in ' + s); if (r[0] === 't' && s !== 'tail') E(w + ' sever-only trophy in ' + s); } }
  for (const slot in M) if (M[slot] && !Object.values(b.drops).some((t) => t.some((r) => r[0] === slot))) E(w + ' material never drops: ' + slot);
}
for (const bi of D.BIOME_IDS || Object.keys(D.BIOMES)) if (!biomesCovered.has(bi)) E('no beast in biome ' + bi);

// ---------------------------------------------------------------- items, weapons, forge, harness
for (const id in H.HUNT_ITEMS) { const i = H.HUNT_ITEMS[id]; if (i.id !== id || D.ITEMS[id] !== i) E('item not registered ' + id); iconOk('item ' + id, i.icon); if (!i.desc || !(i.sell > 0)) E('item text/sell ' + id); if (!/^hm_/.test(id)) E('item prefix ' + id); }
const used = new Set();
const useAll = (l) => { for (const [i] of l) used.add(i); };
for (const id in H.HUNT_WEAPONS) { const w = H.HUNT_WEAPONS[id], n = H.FORGE_TREE[id]; if (D.WEAPONS[id] !== w) E('weapon not registered ' + id); if (D.HEROES[w.hunt.hero].weaponType !== w.type) E('weapon type ' + id); statsOk('weapon ' + id, w.sub); perksOk('weapon ' + id, w.hunt.perks);
  const p = w.passive; if (!PASSIVES[p.kind]) E('passive ' + id); else for (const f of PASSIVES[p.kind]) if (p[f] === undefined) E('passive ' + id + ' lacks ' + f); if (!p.text || /undefined|NaN/.test(p.text)) E('passive text ' + id + ': ' + p.text); statsOk('passive ' + id, p.stats); statsOk('passive ' + id, p.always); if (p.element && !D.ELEMENTS[p.element]) E('passive element ' + id);
  if (!H.TOLLS[w.hunt.toll.element]) E('weapon toll ' + id); if (!n) { E('no forge node ' + id); continue; } itemsOk('forge ' + id, n.cost.items); useAll(n.cost.items);
  for (const q of n.parents) { if (!H.HUNT_WEAPONS[q] || H.HUNT_WEAPONS[q].hunt.hero !== n.hero || H.FORGE_TREE[q].tier >= n.tier) E('forge parent ' + id + ' ' + q); } if (n.tier > 1 && !n.parents.length) E('orphan forge node ' + id); if (n.tier === 4 && n.parents.length !== 2) E('apex needs two parents ' + id); }
for (const h of D.HERO_IDS) for (const b of H.BEAST_IDS) if (Object.values(H.HUNT_WEAPONS).filter((w) => w.hunt.hero === h && w.hunt.beast === b).length !== 1) E('expected one weapon for ' + h + ' from ' + b);
for (const id in H.ARMOR_SETS) { const s = H.ARMOR_SETS[id]; if (s.beast ? !H.BEASTS[s.beast] : !s.temper) E('set beast ' + id); for (const k of ['two', 'three']) { statsOk('set ' + id, s[k].stats); perksOk('set ' + id, s[k].perks); } for (const e in s.res) if (!EL.includes(e)) E('set res ' + id); }
if (Object.keys(H.ARMOR_PIECES).length !== Object.keys(H.ARMOR_SETS).length * 3) E('armor pieces'); for (const id in H.ARMOR_PIECES) { const p = H.ARMOR_PIECES[id]; itemsOk('armor ' + id, p.cost.items); useAll(p.cost.items); if (!p.name) E('armor name ' + id); }
for (const s of H.ARMOR_UPGRADE.steps) { itemsOk('armor step', s.items); useAll(s.items || []); if (s.gall) for (const q in H.ARMOR_SETS) used.add((H.MATS[H.ARMOR_SETS[q].beast] || H.ARMOR_SETS[q].temper).g); } if (H.ARMOR_UPGRADE.steps.length !== H.ARMOR_UPGRADE.max - 1) E('armor steps');
for (let t = 1; t <= 3; t++) used.add('hm_gallchip_' + t);
for (const id in H.HUNT_ITEMS) { if (!used.has(id)) W('material not used by any recipe: ' + id); const chip = id.startsWith('hm_gallchip'), reward = Object.values(H.HUNTS).some((w) => w.rewards.items.some(([i]) => i === id)); if (!H.sourcesOf(id).length && !reward && !chip) E('material cannot be obtained: ' + id); }

// ---------------------------------------------------------------- tools, suppers, writs
for (const id in H.HUNT_TOOLS) { const t = H.HUNT_TOOLS[id]; if (t.id !== id) E('tool id ' + id); iconOk('tool ' + id, t.icon); if (t.craft) itemsOk('tool ' + id, t.craft.items); statsOk('tool ' + id, t.use.stats); if (t.use.toll && !H.TOLLS[t.use.toll[0]]) E('tool toll ' + id); if (t.max >= 0 && t.carry > t.max) E('tool carry ' + id); if (t.use.at > t.cast) E('tool acts after its cast ' + id); if (!H.BELT_ORDER.includes(id)) E('tool not on the belt ' + id); }
if (H.BELT_ORDER.length !== H.TOOL_IDS.length) E('belt order');
for (const id in H.SUPPERS) { const s = H.SUPPERS[id]; iconOk('supper ' + id, s.icon); itemsOk('supper ' + id, s.cost.items); statsOk('supper ' + id, s.stats); perksOk('supper ' + id, s.perks); } for (const k of H.KETTLE_ROTA) if (!H.SUPPERS[k]) E('kettle rota ' + k);
for (const id of H.HUNT_IDS) { const w = H.HUNTS[id], b = H.BEASTS[w.beast]; if (w.id !== id || !b) { E('writ ' + id); continue; } if (!H.HUNT_CAMPS[w.camp]) E('writ camp ' + id); if (!b.areas.includes(w.start)) E('writ start ' + id); if (!H.routeBetween(w.camp, w.start) && !b.areas.some((a) => H.routeBetween(w.camp, a) && H.routeBetween(a, w.start))) E('writ no trail ' + id); if (!w.brief || !w.note || !w.poster) E('writ text ' + id); itemsOk('writ ' + id, w.rewards.items); itemsOk('writ first ' + id, w.first.items); for (const q of w.needs.done || []) if (!H.HUNTS[q] || H.HUNTS[q].tier > w.tier) E('writ needs ' + id); if (w.weather && !D.WEATHER[w.weather]) E('writ weather ' + id); }
for (const m of H.MARKS) for (const q of m.need) if (!H.HUNTS[q] || !H.HUNTS[q].key) E('mark need ' + q);
{ let mark = 1; const done = new Set(); for (let g = 0; g < 30; g++) { for (const id of H.HUNT_IDS) { const n = H.HUNTS[id].needs; if ((n.mark || 1) <= mark && (n.done || []).every((q) => done.has(q))) done.add(id); } for (const m of H.MARKS) if (m.mark === mark + 1 && m.need.every((q) => done.has(q))) { mark = m.mark; break; } } if (mark !== 4 || done.size !== H.HUNT_IDS.length) E('progression stalls at mark ' + mark + ' with ' + done.size + ' writs done'); }
for (const id of H.BEAST_IDS) if (!H.HUNT_IDS.some((w) => H.HUNTS[w].beast === id && !H.HUNTS[w].hard)) E('no writ for ' + id);
for (const id in H.MODIFIERS) for (const t of H.MODIFIERS[id].set.tools || []) if (!H.HUNT_TOOLS[t]) E('modifier tool ' + id);
{ const input = src('mechanics/controls/input.js'); for (const k in H.HUNT_KEYS) { const c = H.HUNT_KEYS[k]; const m = new RegExp("(case|===) *'" + c + "'|" + c + ": *'").exec(input); if (m && c !== 'Tab') W('key ' + c + ' appears in input.js: ' + m[0]); } }
for (const id in H.HUNT_MUSIC) { const c = H.HUNT_MUSIC[id]; if (D.MUSIC_CUES[id] !== c || !D.SCALES[c.scale]) E('music cue ' + id); }
// names that must never appear (other games' vocabulary)
{ const t = src('worlds/dwamptopia/creatures/huntdata.js').toLowerCase(); for (const b of ['wyvern', 'palico', 'felyne', 'scoutfl', 'astera', 'elder dragon', 'zenny', 'hunter rank', 'charge blade', 'switch axe', 'insect glaive', 'hunting horn', 'gunlance', 'whetstone', 'mega potion', 'shock trap', 'flash pod', 'dung', 'rathal', 'monster hunter', 'poogie', 'plunderblade']) if (t.includes(b) && b !== 'whetstone') E('forbidden word in huntdata: ' + b); }

// ---------------------------------------------------------------- registration + save round trip
if (Object.keys(D.ITEMS).length !== itemsBefore + Object.keys(H.HUNT_ITEMS).length || Object.keys(D.WEAPONS).length !== weaponsBefore + 28) E('registration counts');
core.newGame(); core.grant('weapon:hw_furrowblade', 1, 'test'); core.grant('hm_thatch_bristle', 5, 'test');
{ const inst = core.G.inv.weapons[core.G.inv.weapons.length - 1]; core.G.party.heroes.sorrel.weapon = inst.uid; core.addBuff({ id: 'hunt_armor_sorrel', name: 'Harness', stats: { def: 46 }, dur: 1e9, heroId: 'sorrel' }); const s = core.heroStats('sorrel'); if (!(s.def > 90 && s.weaponAtk === 26)) E('hunt weapon / harness buff in heroStats ' + s.def + ' ' + s.weaponAtk);
  core.G.world.hunt = { v: 1, mark: 2, belt: { suntonic: 3 } }; const snap = JSON.parse(JSON.stringify(core.serialize())); core.newGame(); if (core.G.world.hunt) W('newGame keeps world.hunt'); if (!core.applySave(snap)) E('applySave with hunt slice'); if (!core.G.world.hunt || core.G.world.hunt.belt.suntonic !== 3) E('hunt slice lost in save'); if (core.heroStats('sorrel').weaponAtk !== 26) E('hunt weapon lost in save'); }
// clearing the grounds must not move any gather node
if (H.reserveHuntGrounds() !== true || H.reserveHuntGrounds() !== false) E('reserveHuntGrounds is not once-only'); if (JSON.stringify(core.gatherNodes()) !== nodesBefore) E('gather nodes moved'); if (!core.isReserved(104, 256, 0)) E('grounds not reserved'); H.releaseHuntGrounds(); if (core.isReserved(104, 256, 0)) E('grounds not released'); if (!core.isReserved(76, 185, 0)) E('wayfire not reserved');
if (S) for (const k in H.ANSWERS) if (S.DEFENCE.answers[k] !== H.ANSWERS[k]) E('ANSWERS differs from DEFENCE.answers: ' + k);
for (const o in H.ANSWER_KIND) if (H.ANSWER_KIND[o] && !H.ANSWERS[H.ANSWER_KIND[o]]) E('no answer for op ' + o);
if (S) { const taken = new Set(Object.values(S.BINDINGS).map((b) => b.key)); for (const k in H.HUNT_KEYS) if (k !== 'brace' && taken.has(H.HUNT_KEYS[k])) E('key belongs to the systems layer: ' + k); for (const id in S.SYS_ITEMS) if (H.HUNT_ITEMS[id]) E('item id clash ' + id); }

// ---------------------------------------------------------------- balance report (warnings only)
const rows = [];
for (const id of H.HUNT_IDS) { const w = H.HUNTS[id], b = H.BEASTS[w.beast], f = H.fightStats(id, null), L = Math.min(D.LEVELS.maxHero, w.level), g = D.LEVELS.heroGrowth, h = D.HEROES.sorrel.base, k = L - 1;
  const def = h.def * (1 + g.def * k) + [0, 20, 50, 100, 130][w.tier], hp = h.hp * (1 + g.hp * k), hit = f.atk * core.defFactor(def, w.level) / hp, top = Math.max(...b.attacks.map((a) => a.dmg));
  const wAtk = [0, 26, 33, 38, 43][w.tier] * [0, 1.3, 1.9, 2.4, 2.7][w.tier], atk = (h.atk * (1 + g.atk * k) + wAtk) * [0, 1.1, 1.2, 1.35, 1.5][w.tier];
  const dps = 1.93 * atk * core.defFactor(f.def, L) * 0.95 * 1.25 * 1.5 * 0.42; rows.push([id, 'lv' + w.level, 'hp ' + f.hp, 'std ' + (hit * 100).toFixed(0) + '%', 'max ' + (hit * top * 100).toFixed(0) + '%', '~' + (f.hp / dps / 60).toFixed(1) + ' min of ' + w.limit / 60]);
  if (hit * top > 0.75) W(id + ' top hit takes ' + (hit * top * 100).toFixed(0) + '% of HP'); if (hit < 0.1) W(id + ' too soft'); if (f.hp / dps > w.limit * 0.62) W(id + ' tight on time'); }
if (verbose) for (const r of rows) console.log(r.join('  '));
{ // Monte Carlo: how many hunts for one weapon plus one harness set
  const rng = core.makeRng(5), pick = (t) => { let s = 0; for (const r of t) s += r[1]; let x = rng() * s; for (const r of t) { x -= r[1]; if (x <= 0) return r; } return t[0]; };
  for (const id of H.BEAST_IDS) { const b = H.BEASTS[id], M = H.MATS[id]; let total = 0; const N = 200;
    const need = {}; const add = (l) => { for (const [i, n] of l) if (Object.values(M).includes(i)) need[i] = (need[i] || 0) + n; };
    const weapon = Object.values(H.FORGE_TREE).find((n) => n.beast === id); add(weapon.cost.items); for (const p of Object.values(H.ARMOR_PIECES)) if (H.ARMOR_SETS[p.set].beast === id) add(p.cost.items);
    for (let q = 0; q < N; q++) { const inv = {}; let hunts = 0; const w = H.HUNTS[H.HUNT_IDS.find((x) => H.HUNTS[x].beast === id)]; for (const [i, n] of w.first.items) inv[i] = (inv[i] || 0) + n;
      const get = (t) => { const r = pick(t), it = M[r[0]]; inv[it] = (inv[it] || 0) + r[2]; };
      while (hunts < 40) { hunts++; for (let i = 0; i < 3; i++) get(b.drops.body); get(b.drops.shed); get(b.drops.shed); for (let i = 0; i < 4; i++) get(b.drops.reward); let br = 0; for (const p of b.parts) if (p.brk && rng() < 0.55 && br < 4) { br++; get(b.drops[p.drop]); } if (b.drops.tail && rng() < 0.6) get(b.drops.tail);
        const chip = M.chip; let short = 0; for (const i in need) { const d = need[i] - (inv[i] || 0); if (d > 0) short += i === M.g && (inv[chip] || 0) >= d * 8 ? 0 : 1; } if (!short) break; } total += hunts; }
    const avg = total / N; if (verbose) console.log('grind', id, 'weapon + full harness in', avg.toFixed(1), 'hunts'); if (avg > 9) W('grind for ' + id + ': ' + avg.toFixed(1) + ' hunts'); if (avg < 1.8) W('no reason to repeat ' + id); } }

for (const w of warn) console.log('warn:', w);
if (errs.length) { for (const e of errs) console.error('ERROR:', e); process.exit(1); }
const nAtk = H.BEAST_IDS.reduce((n, b) => n + H.BEASTS[b].attacks.length, 0), nParts = H.BEAST_IDS.reduce((n, b) => n + H.BEASTS[b].parts.length, 0);
console.log('OK - hunt data is consistent (' + H.BEAST_IDS.length + ' beasts, ' + nParts + ' parts, ' + nAtk + ' attacks, ' + H.HUNT_IDS.length + ' writs, ' + Object.keys(H.HUNT_ITEMS).length + ' materials, 28 weapons, 21 harness pieces, ' + H.TOOL_IDS.length + ' tools, ' + Object.keys(H.SUPPERS).length + ' suppers, ' + Object.keys(H.HUNT_AREAS).length + ' grounds, ' + H.HUNT_HAZARDS.length + ' hazards)');
