/**
 * Strict check for a save before anything reads it. Pure, no DOM: the browser (core.js isUsableSave) and the
 * server (server/store.mjs checkJourney, through isUsableSave) run the same rules, so a crafted journey shared
 * by a recovery code is refused at both ends.
 *
 * saveProblem(d) returns '' for a save this build may read, else a short reason. It checks:
 *  - the whole tree: plain JSON only, no __proto__ / constructor / prototype keys, depth, size, key and text limits,
 *    and keys free of markup characters;
 *  - the parts that reach the page or point at other things: hero ids, weapon and relic instances (uid a whole
 *    number, id a plain id), item and recipe ids and counts, quest, commission and waypoint ids.
 * Old good saves pass: every limit is far above what play produces, and unknown extra fields are left alone.
 */
import { HERO_IDS } from './worlds/dwamptopia/content/data.js';

export const ID_RE = /^[A-Za-z0-9_.:\-]{1,64}$/;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const BAD_KEY = /[<>"'`&\u0000-\u001f\u007f]/;
const LIMIT = { nodes: 200000, depth: 40, text: 20000, key: 120, list: 20000, members: 8, count: 1e12 };
const HEROES = new Set(HERO_IDS);

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const isId = (v) => typeof v === 'string' && ID_RE.test(v);
const isUid = (v) => Number.isSafeInteger(v) && v > 0;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= LIMIT.count;

/** Shape of the whole tree. */
function treeProblem(root) {
  let nodes = 0;
  const stack = [[root, 0]];
  while (stack.length) {
    const [v, depth] = stack.pop();
    if (++nodes > LIMIT.nodes) return 'too large';
    if (depth > LIMIT.depth) return 'too deep';
    if (v === null || typeof v === 'boolean') continue;
    if (typeof v === 'number') { if (!Number.isFinite(v)) return 'number not finite'; continue; }
    if (typeof v === 'string') { if (v.length > LIMIT.text) return 'text too long'; continue; }
    if (Array.isArray(v)) { if (v.length > LIMIT.list) return 'list too long'; for (const x of v) stack.push([x, depth + 1]); continue; }
    if (!isObj(v)) return 'not plain data';
    for (const k of Object.keys(v)) {
      if (FORBIDDEN.has(k)) return 'forbidden key';
      if (k.length > LIMIT.key || BAD_KEY.test(k)) return 'bad key';
      stack.push([v[k], depth + 1]);
    }
  }
  return '';
}

function instProblem(list, what) {
  if (list === undefined) return '';
  if (!Array.isArray(list)) return what + ' not a list';
  for (const w of list) {
    if (!isObj(w)) return what + ' entry not an object';
    if (!isUid(w.uid)) return what + ' uid not a whole number';
    if (!isId(w.id)) return what + ' id not a plain id';
    if (w.level !== undefined && !isNum(w.level)) return what + ' level not a number';
    if (w.wear !== undefined && !isNum(w.wear)) return what + ' wear not a number';
  }
  return '';
}

function idKeys(o, what) {
  if (o === undefined || o === null) return '';
  if (!isObj(o)) return what + ' not an object';
  for (const k of Object.keys(o)) if (!ID_RE.test(k)) return what + ' key not a plain id';
  return '';
}

/** '' when the save may be read, else the reason it is refused. */
export function saveProblem(d) {
  if (!isObj(d)) return 'not an object';
  const tree = treeProblem(d);
  if (tree) return tree;
  if (!isNum(d.v)) return 'no version';

  const p = d.party;
  if (!isObj(p)) return 'no party';
  if (p.members !== undefined) {
    if (!Array.isArray(p.members) || p.members.length > LIMIT.members) return 'party members not a short list';
    for (const id of p.members) if (!HEROES.has(id)) return 'unknown hero in party';
  }
  if (p.active !== undefined && !Number.isInteger(p.active)) return 'party active not a whole number';
  if (p.heroes !== undefined) {
    if (!isObj(p.heroes)) return 'heroes not an object';
    for (const id of Object.keys(p.heroes)) {
      if (!HEROES.has(id)) return 'unknown hero';
      const h = p.heroes[id];
      if (!isObj(h)) return 'hero not an object';
      if (h.weapon !== undefined && h.weapon !== null && h.weapon !== 0 && !isUid(h.weapon)) return 'hero weapon not a uid';
      if (h.relics !== undefined && h.relics !== null) {
        if (!isObj(h.relics) && !Array.isArray(h.relics)) return 'hero relics not a list';
        for (const r of Object.values(h.relics)) if (r !== null && r !== 0 && !isUid(r)) return 'hero relic not a uid';
      }
    }
  }

  const inv = d.inv;
  if (!isObj(inv)) return 'no bag';
  for (const k of ['glint', 'starseeds', 'shards', 'nextUid']) if (inv[k] !== undefined && !isNum(inv[k])) return k + ' not a number';
  const items = idKeys(inv.items, 'items');
  if (items) return items;
  if (inv.items) for (const n of Object.values(inv.items)) if (!isNum(n)) return 'item count not a number';
  const recipes = idKeys(inv.recipes, 'recipes');
  if (recipes) return recipes;
  const wp = instProblem(inv.weapons, 'weapon');
  if (wp) return wp;
  const rl = instProblem(inv.relics, 'relic');
  if (rl) return rl;

  const q = d.quests;
  if (q !== undefined) {
    if (!isObj(q)) return 'quests not an object';
    for (const k of ['active', 'done', 'flags']) { const e = idKeys(q[k], 'quest ' + k); if (e) return e; }
    if (q.tracked !== undefined && q.tracked !== null && !isId(q.tracked)) return 'tracked quest not a plain id';
  }

  const cm = d.commissions;
  if (cm !== undefined) {
    if (!isObj(cm)) return 'commissions not an object';
    if (cm.list !== undefined) {
      if (!Array.isArray(cm.list) || cm.list.length > 64) return 'commissions not a short list';
      for (const c of cm.list) if (!isObj(c) || !isId(c.id)) return 'commission id not a plain id';
    }
  }

  const w = d.world;
  if (w !== undefined) {
    if (!isObj(w)) return 'world not an object';
    const e = idKeys(w.waypoints, 'waypoints');
    if (e) return e;
    if (w.lastWaypoint !== undefined && w.lastWaypoint !== null && !isId(w.lastWaypoint)) return 'waypoint not a plain id';
  }
  return '';
}
