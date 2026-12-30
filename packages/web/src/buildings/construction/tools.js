// =============================================================================
// World — build/tools.js
// Plant and Place for shared land (BUILD.md): choose from a short list, see it stand there first, then press. They join the land tools'
// bar (home/tend.js) and are shown only on shared land; at home the Furnish list does the same with everything a player owns.
// =============================================================================
import { hasMaterials, craft, learned, requirements, matches, finder } from './recipes.js';
import { itemByType } from '../../worlds/dwamptopia/housing/home/catalog.js';
import { figure } from '../../worlds/dwamptopia/housing/home/pieces.js';
import * as tend from '../../worlds/dwamptopia/housing/home/tend.js';
import { PLANTS, THINGS } from './map.js';
import { footOf } from './things.js';

const SIZES = [2, 3, 4, 6, 8], WORDS = { 2: 'Half size', 3: 'Smaller', 4: 'Normal size', 6: 'Larger', 8: 'Double size' };
const LEAF = '<path d="M12 22v-9"/><circle cx="12" cy="8.500" r="6" fill="#8fd08a"/><path d="M12 16c3 0 5-2 6-4"/>', BENCH = '<path d="M3 11h18v3H3z" fill="#c79a74"/><path d="M5 14v5M19 14v5M3 6h18v3H3z"/>';
let scene = null, land = null, ghost = null, ghostKey = '';
const now = { tile: null, e: null, bad: null };

/** land: { tileAt(x, z) -> the map tile there, tile() -> the tile the bar points at, bad(tile, op) -> reason or null } */
export function init(theScene, theLand) {
  scene = theScene; land = theLand;
  tool('plant', 'Plant', 'KeyT', LEAF, PLANTS, 'Press to plant. Hold and draw for a row or a grove.', 2.2); tool('place', 'Craft & place', 'KeyB', BENCH, [...THINGS,...PLANTS], 'Press to put it down. R turns it.', 0);
}
function clearGhost() { if (ghost) { ghost.removeFromParent(); ghost = null; } ghostKey = ''; }
function tool(id, label, key, icon, list, hint, gap) {
  let query = '', category = 'All';
  const pick = { type: list[0], tint: 0, away: false }, last = { x: 0, z: 0 };
  const op = (e, turn = e.turn) => { const c = itemByType(pick.type); return { t: 'item', a: 'put', x: Math.round(e.x * 4) / 4, z: Math.round(e.z * 4) / 4, k: pick.type, rot: turn % 16, c: pick.tint, s: c.fixed ? 4 : e.size }; };
  /** The thing nearest to the pointer, for taking away. */
  const nearest = (e) => { let best = null, bd = 1.6; for (const q of land.tile().plot.items) { const d = Math.hypot(q[1] / 4 - e.x, q[2] / 4 - e.z); if (d < bd) { bd = d; best = q; } } return best; };
  const away = (e) => { const q = nearest(e); if (q) tend.act({ t: 'item', a: 'del', x: q[1] / 4, z: q[2] / 4, k: q[0] }); };
  const put = (e) => {
    const c = itemByType(pick.type);
    if (!learned(c)) { tend.say('Craft the pattern first · ' + requirements(c),true); return; }
    last.x = e.wx; last.z = e.wz; tend.act(op(e, gap ? Math.floor(Math.random() * 16) : e.turn)); };
  tend.registerTool({
    turns: true, asks: true, shut: '.bld-list button.ready', choice: () => (pick.away ? 'Take away' : itemByType(pick.type).name),
    id, group: 'land', before: 'natural', key, label, icon, hint, sizes: SIZES, size: 4, sizeLabel: (n) => WORDS[n], on: (home) => !!home.aimAt,
    radius: (e) => { const c = itemByType(pick.type); return Math.max(0.5, ...c.size) * (c.fixed ? 1 : e.size / 4); },
    enter() { clearGhost(); }, leave() { clearGhost(); },
    down(e) { if (pick.away) away(e); else put(e); },
    move(e) { if (pick.away) return; if (gap && Math.hypot(e.wx - last.x, e.wz - last.z) >= Math.max(gap, itemByType(pick.type).r * 3 || 0) * (e.size / 4)) put(e); },
    bad: (e) => (pick.away ? null : land.bad(land.tile(), op(e))),
    remove(e) { away(e); },
    /** The thing itself stands under the pointer before anything is put down. */
    update(e) {
      const key2 = pick.away ? '' : pick.type + '|' + pick.tint; if (key2 !== ghostKey) { clearGhost(); ghostKey = key2; if (key2) { ghost = figure(itemByType(pick.type), pick.tint); scene.add(ghost); } }
      if (!ghost) return; ghost.visible = e.hit; if (!e.hit) return; const o = op(e), t = land.tile(), rec = [o.k, o.x * 4, o.z * 4, o.rot, o.c, 0, o.s];
      ghost.position.set(t.x0 + o.x, footOf(t, rec) + 0.02, t.z0 + o.z); ghost.rotation.y = o.rot * Math.PI / 8; ghost.scale.setScalar(o.s / 4); ghost.updateMatrixWorld(true);
    },
    panel(box) {
      const row = document.createElement('div'); row.className = 'lrow bld-list'; const b = (text, on, fn) => { const q = document.createElement('button'); q.type = 'button'; q.className = 'opt'; q.textContent = text; q.setAttribute('aria-pressed', String(on)); q.addEventListener('click', () => { q.blur(); fn(); tend.refresh(); }); return q; };
      const tabs = document.createElement('div'); tabs.className = 'lrow';
      const status = document.createElement('p'); status.setAttribute('role','status');
      const search = finder(query, v => { query = v; category = 'All'; draw(); });
      function draw() {
        tabs.replaceChildren(); row.replaceChildren();
        for (const mode of ['All','Ready','Can craft','Flowers','Roofs','Walls']) {
          const tab = document.createElement('button'); tab.type='button'; tab.className='opt'; tab.textContent=mode;
          tab.setAttribute('aria-pressed',String(category===mode));
          tab.onclick=()=> {category=mode; draw();};
          tabs.append(tab);
        }
        for (const n of list) {
          const c = itemByType(n), known = learned(c), can = !known && hasMaterials(c);
          if (!matches(c,query) || (category==='Ready' && !known) || (category==='Can craft' && !can)) continue;
          if (!['All','Ready','Can craft'].includes(category) && !matches(c,category)) continue;
          const button = b(known ? c.name : 'Craft ' + c.name + ' · ' + requirements(c), !pick.away && n===pick.type, () => {
            if (!craft(c)) { tend.say('Gather ' + requirements(c),true); return; }
            pick.type=n; pick.tint=0; pick.away=false;
            if (!known) tend.say(c.name + ' crafted. Place copies anywhere you can build.',false);
          });
          if (known) button.classList.add('ready');
          button.disabled = !known && !can;
          row.append(button);
        }
        status.textContent = row.childElementCount ? row.childElementCount + ' items · Craft a pattern once to reuse it.' : 'No matches. Try another item or ingredient.';
      }
      draw();
      box.append(search,tabs,status,b('Take away', pick.away, () => { pick.away=!pick.away; }));
      const c = itemByType(pick.type), r2 = tend.turnButton(); if (!pick.away && c.tints) c.tints.forEach(([name], i) => r2.append(b(name, i === pick.tint, () => { pick.tint = i; }))); box.append(row); if (!pick.away) box.append(r2);
    },
  });
}
