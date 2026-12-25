// Quick quest travel. Rebuild only on open, from current objective progress.
import { G, emit, on, questState, questStep, objectiveMarker, objectiveTarget } from './core.js';
import { QUESTS, NPCS, SHARDS, CHESTS, CAMPS } from './data.js';
import { account } from './account.js';
import { locationKey } from './berkeley/atlas.js';
import { HUNT_SLATE } from './huntdata.js';

const CSS = `
#trybox button{font:700 14px/1.2 var(--f-display);cursor:pointer;color:var(--ink);border:2px solid var(--ink);border-radius:14px;background:var(--gold);padding:10px 13px;box-shadow:0 2px var(--ink)}
#trybox{position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(env(safe-area-inset-top) + 78px);touch-action:pan-y;z-index:61;width:min(390px,calc(100vw - 28px));max-height:min(600px,calc(100dvh - 100px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));overflow:auto;overscroll-behavior:contain;box-sizing:border-box;border-radius:18px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);font:500 14px/1.35 var(--f-body);box-shadow:0 6px var(--ink)}
#trybox header,#trybox article{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px}
#trybox header{position:sticky;top:0;background:var(--ink);color:var(--paper);font:700 19px var(--f-display)}
#trybox article{border-bottom:1px solid #34294225}
#trybox h3{margin:16px 16px 0;color:#644f81;font:700 13px var(--f-display);letter-spacing:.06em;text-transform:uppercase}
#trybox p{margin:4px 0 0;opacity:.82}
#trybox button:hover{filter:brightness(1.08)}
#trybox button:focus-visible{outline:3px solid #208caa;outline-offset:3px}
#trybox[hidden]{display:none}
@media(max-width:530px){#trybox{width:calc(100vw - 24px);top:calc(env(safe-area-inset-top) + 12px);max-height:calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}}
#trybox header button{min-height:44px}`;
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
  const btn = document.querySelector('[data-menu="questTravel"]'), box = node('section');
  box.id = 'trybox'; box.hidden = true;
  box.setAttribute('aria-label', 'Quest destinations');
  btn?.setAttribute('aria-controls', box.id);
  btn?.setAttribute('aria-expanded', 'false');
  document.body.append(box);
  function entry(name, hint, point, id) {
    const row = node('article'), info = node('div'), go = node('button', G.sys.real ? 'To Dream Land' : 'Teleport');
    info.append(node('strong', name), node('p', hint));
    go.setAttribute('aria-label', go.textContent + ' · ' + name);
    go.onclick = async () => {
      if (!G.sys.travel) return emit('toast', { text: 'Travel is still loading.', kind: 'info' });
      if (G.sys.net?.inHouse()) return emit('toast', { text: 'Return to the island first.', kind: 'warn' });
      // Quest coordinates belong to Dream Land. Leave the geographic frame first.
      if (G.sys.real) {
        const origin = G.sys.real;
        go.disabled = true;
        go.textContent = 'Loading Dream Land…';
        const ready = await G.sys.prepareDream();
        // Closing or reopening the list cancels travel during the download.
        if (box.hidden || !go.isConnected || G.sys.real !== origin) return;
        go.disabled = false;
        go.textContent = 'To Dream Land';
        if (!ready) return emit('toast', { text: 'Could not load Dream Land. Try again.', kind: 'warn' });
        if (G.sys.net?.inHouse()) return;
        show(false);
        emit('ui:dwamptopia');
        // Give the room welcome a chance to restore its spawn before
        // selecting the quest destination, as with travel from the map.
        const until = performance.now() + 2500;
        do {
          await new Promise(requestAnimationFrame);
          if (G.sys.real || G.mode !== 'play') return;
        } while ((G.sys.net?.status === 'connecting' || !G.sys.travel) && performance.now() < until);
        if (!G.sys.travel) return;
      }
      if (G.sys.travel.pick('at:' + point.x + ',' + point.z) !== 'go') return;
      if (id) G.sys.quests.trackQuest(id);
      show(false);
    };
    row.append(info, go); box.append(row);
  }
  let partySize=0;
  const key=()=>locationKey()+'.questProgress';
  const local=new Map();
  function completed(){
    const id=key();
    if(!local.has(id)){
      let done=0;
      try{done=Number(localStorage.getItem(id))&7}catch{}
      local.set(id,done);
    }
    return local.get(id);
  }
  function finish(bit,text){
    const done=completed();
    if(done&bit)return;
    local.set(key(),done|bit);
    try{localStorage.setItem(key(),String(done|bit))}catch{}
    emit('toast',{text:'Quest complete · '+text,kind:'info'});
  }
  on('world:party',({size})=>{
    partySize=size;
    if(size>=2)finish(1,'Form a party');
  });
  on('dialogue:open',({npcId})=>{
    if(npcId==='lucas_npc')finish(4,'Visit Lucas, the Creator');
  });
  on('world:discovery',()=>{
    if(partySize>=2)finish(2,'Find a new place together');
  });
  function goal(name,hint,done,label,run){
    const row=node('article'),info=node('div');
    info.append(node('strong',name),node('p',hint));row.append(info);
    if(done)row.append(node('strong','✓ Done'));
    else{
      const button=node('button',label);
      button.onclick=()=>{show(false);run()};
      row.append(button);
    }
    box.append(row);
  }
  function fill() {
    const head = node('header', 'Quests'), close = node('button', 'Close');
    close.onclick = () => show(false); head.append(close); box.replaceChildren(head);
    const done=completed(), signed=account.state==='in';
    box.append(node('h3','Your local guide'));
    const info=node('div'), card=node('article'), controls=node('div');
    info.append(node('strong',(done&4?'✓ ':'')+'Visit Lucas, the Creator'),
      node('p','Talk to Lucas '+(G.sys.real?'at the Campanile in Berkeley':'on Dwamp Lane')+'. From anywhere, open chat and type @Lucas followed by your question.'),
      node('p','Ask what to explore nearby, or say what needs fixing. The team saves the message and your in-game location.'));
    const visit=node('button',done&4?'Visit again':'Visit Lucas'), ask=node('button','Ask here');
    visit.onclick=()=>{
      show(false);
      if(G.sys.real)G.sys.real.visitLucas();
      else if(G.sys.travel&&!G.sys.net?.inHouse())G.sys.travel.pick('at:-16.2,319');
      else emit('toast',{text:'Return to the village to visit Lucas.',kind:'info'});
    };
    ask.onclick=()=>{show(false);emit('lucas:ask',{})};
    controls.style.cssText='display:flex;gap:10px;margin-top:12px;flex-wrap:wrap';
    controls.append(visit,ask);info.append(controls);card.append(info);box.append(card);
    box.append(node('h3','Explore together · '+(Number(signed)+Number(!!(done&1))+Number(!!(done&2)))+'/3'));
    goal('Make an account','Sign in with Google or Apple to keep your name and progress.',signed,'Sign in',()=>{
      emit('menu:open',{menu:'character'});
      document.querySelector('.char .journey')?.scrollIntoView({block:'nearest'});
    });
    const party=()=>emit('net:open',{});
    goal('Form a party','Invite another player or accept their invitation.',done&1,'Players',party);
    goal('Find a new place together','Add a new place to your World passport while in a party.',done&2,partySize>=2?'Map':'Players',partySize>=2?()=>emit('menu:open',{menu:'map'}):party);
    if(G.sys.real)box.append(node('h3','Dream Land'));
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
    box.hidden = !open; G.uiHold = open; btn?.setAttribute('aria-expanded', String(open));
    if (open) { G.sys.input.exitPointerLock(); fill(); box.scrollTop = 0; }
    else document.activeElement?.blur();
  }
  on('quest:travel', () => show(box.hidden));
  window.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.target?.closest?.('input,textarea,select,[contenteditable=true]') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    if ((e.code === 'KeyL' && (!box.hidden || G.mode === 'play' && !G.uiHold)) || (!box.hidden && e.code === 'Escape')) {
      e.preventDefault(); e.stopImmediatePropagation(); show(box.hidden);
    }
  }, true);
  on('mode:changed', () => { if (G.mode !== 'play') show(false); });
}
