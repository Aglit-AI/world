// Quick quest travel. Rebuild only on open, from current objective progress.
import { G, emit, on, questState, questStep, objectiveMarker, objectiveTarget } from './core.js';
import { QUESTS, NPCS, SHARDS, CHESTS, CAMPS } from './data.js';
import { HUNT_SLATE } from './huntdata.js';

const CSS = `
#trybox-b,#farm-open,#trybox button{font:700 14px/1.2 var(--f-display);cursor:pointer;color:var(--ink);border:2px solid var(--ink);border-radius:14px;background:var(--gold);padding:10px 13px;box-shadow:0 2px var(--ink)}
#farm-open{position:fixed;left:136px;bottom:44px;z-index:59;background:var(--paper)}
html.tc-on #farm-open,#trybox-b:is([hidden])+#farm-open{display:none}
#trybox-b{position:fixed;left:14px;bottom:44px;z-index:60}
#trybox{position:fixed;left:14px;bottom:98px;z-index:61;width:min(390px,calc(100vw - 28px));max-height:min(70dvh,600px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;border-radius:18px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);font:500 14px/1.35 var(--f-body);box-shadow:0 6px var(--ink)}
#trybox header,#trybox article{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px}
#trybox header{position:sticky;top:0;background:var(--ink);color:var(--paper);font:700 19px var(--f-display)}
#trybox article{border-bottom:1px solid #34294225}
#trybox h3{margin:16px 16px 0;color:#644f81;font:700 13px var(--f-display);letter-spacing:.06em;text-transform:uppercase}
#trybox p{margin:4px 0 0;opacity:.82}
#trybox button:hover,#trybox-b:hover{filter:brightness(1.08)}
#trybox button:focus-visible,#trybox-b:focus-visible{outline:3px solid #208caa;outline-offset:3px}
#trybox[hidden],#trybox-b[hidden]{display:none}`;
function node(tag, text) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  return e;
}
function nearest(points, usable) {
  const p = G.player.pos;
  let best, distance = Infinity;
  for (const q of points) {
    if (!usable(q)) continue;
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d < distance) { distance = d; best = q; }
  }
  return best;
}
function target(o) {
  if (o.type === 'collect') return nearest(G.interactables, i => i.kind === 'gather' && i.enabled && i.ref.item === o.item);
  if (o.type === 'shards') return nearest(SHARDS, s => !G.world.shards[s.id]);
  if (o.type === 'chests') return nearest(CHESTS, c => !G.world.chests[c.id]);
  if (o.type === 'clearCamps') return nearest(CAMPS, c => !G.world.campsEver[c.id]);
  const point = objectiveMarker(o);
  return point && { ...point };
}
export function init() {
  const style = node('style', CSS); document.head.append(style);
  const btn = node('button', 'Quests'), box = node('section');
  const key = node('span', ' (F9)'); key.className = 'quest-key'; btn.append(key);
  btn.id = 'trybox-b'; box.id = 'trybox';
  btn.setAttribute('aria-controls', box.id); box.setAttribute('aria-label', 'Quest destinations');
  btn.hidden = box.hidden = true;
  document.body.append(btn, box);
  function entry(name, hint, point, id) {
    const row = node('article'), info = node('div'), go = node('button', 'Teleport');
    info.append(node('strong', name), node('p', hint));
    go.setAttribute('aria-label', 'Teleport · ' + name);
    go.onclick = () => {
      if (!G.sys.travel) return emit('toast', { text: 'Travel is still loading.', kind: 'info' });
      if (G.sys.net?.inHouse()) return emit('toast', { text: 'Return to the island first.', kind: 'warn' });
      if (G.sys.travel.pick('at:' + point.x + ',' + point.z) !== 'go') return;
      if (id) G.sys.quests.trackQuest(id);
      show(false);
    };
    row.append(info, go); box.append(row);
  }
  function fill() {
    const head = node('header', 'Quest log'), close = node('button', 'Close');
    close.onclick = () => show(false); head.append(close); box.replaceChildren(head);
    for (const state of ['active', 'available']) {
      const list = Object.values(QUESTS).filter(q => questState(q.id) === state);
      if (!list.length) continue;
      box.append(node('h3', state === 'active' ? 'In progress' : 'New quests'));
      for (const q of list) {
        const step = questStep(q.id), giver = NPCS[q.giver], progress = G.quests.active[q.id]?.prog;
        const pending = step?.objectives.find((o, i) => (progress?.[i] || 0) < objectiveTarget(o));
        const point = pending && target(pending);
        if (point || giver) entry(q.name, point ? step.text : step ? step.text + ' · Visit ' + giver.name : 'Speak to ' + giver.name, point || giver, step && q.id);
      }
    }
    box.append(node('h3', 'Field trips'));
    entry('Village doctor & brewing', 'Ask Dr. Jichen for free healing or potions. Brew beside the inn.', { x: -25.5, z: 304.6 });
    entry('Tung Tung Tung Sahur', 'Count the knocks. Dodge the bat or jump the ring.', {x:-66,z:367});
    entry('Christ Crane', 'Northhem · Evade the chess king’s cross, then strike the belt.', {x:-886,z:-2860});
    entry('Nightfall Piper', 'Northhem · Dodge the giant bird’s falling stones.', {x:-794,z:-2860});
    entry('Ashhorn', 'Southhem · Sidestep the giant ram.', {x:1474,z:1820});
    entry('Gloomlily', 'Southhem · Strike the flower from behind.', {x:1566,z:1820});
    entry('The Thirteenth Hour', 'Face Don Din Dondolo west of Dwamptopia. Dodge on the fourth beat.', { x: -119, z: 300 });
    entry('The Beastwrit Slate', 'Choose a hunt after completing the first story quest.', HUNT_SLATE);
    entry('East Road Ambush', 'Look for Zean and the knitting needles.', { x: 126, z: 290 });
    entry('Meet Mikelex', 'Find the lantern robot at the end of Lamp Lane.', { x: -3, z: 347 });
    entry('Lamp Lane chickens', 'Collect speckled eggs in the grass beside Angus.', { x: -6, z: 346 });
    entry('Slime meadow', 'Find a companion south of the village.', { x: -28, z: 384 });
  }
  function show(open) {
    if (open && (G.mode !== 'play' || G.uiHold)) return;
    if (box.hidden === !open) return;
    box.hidden = !open; G.uiHold = open; btn.setAttribute('aria-expanded', String(open));
    if (open) { G.sys.input.exitPointerLock(); fill(); box.scrollTop = 0; }
    else document.activeElement?.blur();
  }
  on('quest:travel', () => show(true));
  const farm = node('button','Pets & farm');
  farm.id = 'farm-open'; farm.hidden = true;
  farm.onclick = () => { farm.blur(); if (!box.hidden) show(false); if (!G.uiHold) G.sys.wildlife?.journal.toggle(true); };
  btn.after(farm);
  btn.onclick = () => { btn.blur(); show(box.hidden); };
  window.addEventListener('keydown', e => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    if (e.code === 'F9' || (!box.hidden && e.code === 'Escape')) {
      e.preventDefault(); e.stopImmediatePropagation(); show(box.hidden);
    }
  }, true);
  on('mode:changed', () => { farm.hidden = btn.hidden = G.mode !== 'play'; if (btn.hidden) show(false); });
}
