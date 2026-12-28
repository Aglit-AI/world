// Quick quest travel. Rebuild only on open, from current objective progress.
import { G, emit, on, questState, questStep, objectiveMarker, objectiveTarget } from './core.js';
import { QUEST_ORDER, QUESTS, NPCS, SHARDS, CHESTS, CAMPS } from './data.js';
import { account } from './account.js';
import { t } from './i18n.js';
import { locationKey } from './berkeley/atlas.js';
import { HUNT_SLATE } from './huntdata.js';

function node(tag, text) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (tag === 'button') { e.type = 'button'; e.className = 'btn sm'; }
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
  emit('toast',{text:t('questList.finished', 'Quest complete · {quest}', { quest: text }),kind:'info'});
}

export function init() {
  on('world:party',({size})=>{
    partySize=size;
    if(size>=2)finish(1,t('questList.party', 'Form a party'));
  });
  on('dialogue:open',({npcId})=>{
    if(npcId==='lucas_npc')finish(4,t('questList.lucas', 'Visit Lucas, the Creator'));
  });
  on('world:discovery',()=>{
    if(partySize>=2)finish(2,t('questList.discover', 'Find a new place together'));
  });
  window.addEventListener('keydown', e => {
    if (e.code !== 'KeyL' || e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.isComposing ||
        e.target?.closest?.('input,textarea,select,[contenteditable=true]') || G.uiHold) return;
    if (G.mode !== 'play' && !(G.mode === 'menu' && (G.menu === 'quests' || G.menu === 'pause'))) return;
    // A posted L (Lower) belongs to the open lift before this global binding.
    if (G.mode === 'play' && document.querySelector('.lift-stops button:enabled[data-stop^="L"]')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    emit('quest:travel', {});
  }, true);
}

// A single menu owns both travel and progress. The caller supplies the same
// objective, reward and commission markup used by the rest of the game.
export function buildQuestList(host, resume, questDetail, rounds) {
  const box = node('section');
  box.id = 'trybox';
  box.className = 'scroll quest-list';
  host.append(box);
  const trackers = [];
  function markTracked() {
    for (const [id, button, title] of trackers) {
      const active = G.quests.tracked === id;
      button.textContent = active ? t('questList.tracking', 'Tracking') : t('questList.track', 'Track quest');
      button.disabled = active;
      title.classList.toggle('tracking', active);
    }
  }
  function fold(parent, label) {
    const group = node('details');
    group.className = 'quest-group';
    group.append(node('summary', label));
    parent.append(group);
    return group;
  }
  function travelButton(name, point, id) {
    const go = node('button', G.sys.real ? t('questList.dream', 'To Dream Land') : t('questList.teleport', 'Teleport'));
    go.setAttribute('aria-label', t('questList.destination', '{action} · {name}', { action: go.textContent, name }));
    go.onclick = async () => {
      if (!G.sys.travel && !G.sys.real) return emit('toast', { text: t('questList.travelLoading', 'Travel is still loading.'), kind: 'info' });
      if (G.sys.net?.inHouse()) return emit('toast', { text: t('questList.return', 'Return to the island first.'), kind: 'warn' });
      // Quest coordinates belong to Dream Land. Leave the geographic frame first.
      if (G.sys.real) {
        const origin = G.sys.real;
        go.disabled = true;
        go.textContent = t('questList.loading', 'Loading Dream Land…');
        const ready = await G.sys.prepareDream();
        // Closing or reopening the list cancels travel during the download.
        if (!go.isConnected || G.sys.real !== origin) return;
        go.disabled = false;
        go.textContent = t('questList.dream', 'To Dream Land');
        if (!ready) return emit('toast', { text: t('questList.retry', 'Could not load Dream Land. Try again.'), kind: 'warn' });
        if (G.sys.net?.inHouse()) return;
        resume();
        emit('ui:world');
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
      if (box.isConnected) resume();
    };
    return go;
  }
  function goal(name,hint,done,label,run){
    const row=node('article'),info=node('div');
    info.append(node('strong',name),node('p',hint));row.append(info);
    if(done)row.append(node('strong',t('questList.done', '✓ Done')));
    else{
      const button=node('button',label);
      button.onclick=()=>{resume();run()};
      row.append(button);
    }
    box.append(row);
  }
  const done=completed(), signed=account.state==='in';
  const info=node('div'), card=node('article'), controls=node('div');
  info.append(node('strong',(done&4?'✓ ':'')+t('questList.lucas', 'Visit Lucas, the Creator')),
    node('p',G.sys.real
      ? t('questList.lucasReal', 'Talk to Lucas at the Campanile in Berkeley. Use @Lucas in chat to request game fixes or changes.')
      : t('questList.lucasDream', 'Talk to Lucas on Dwamp Lane. Use @Lucas in chat to request game fixes or changes.')),
    node('p',t('questList.location', 'Ask what to explore nearby, or say what needs fixing. The team saves the message and your in-game location.')));
  const visit=node('button',done&4?t('questList.revisit', 'Visit again'):t('questList.visit', 'Visit Lucas')), ask=node('button',t('questList.ask', 'Ask Lucas'));
  visit.classList.add('gold');
  visit.onclick=()=>{
    resume();
    if(G.sys.real)G.sys.real.visitLucas();
    else if(G.sys.travel&&!G.sys.net?.inHouse())G.sys.travel.pick('at:-16.2,319');
    else emit('toast',{text:t('questList.village', 'Return to the village to visit Lucas.'),kind:'info'});
  };
  ask.onclick=()=>{resume();emit('lucas:ask',{})};
  controls.className='quest-buttons';
  controls.append(visit,ask);info.append(controls);card.append(info);box.append(card);
  box.append(node('h4',t('questList.together', 'Explore together · {count}/{total}', { count: Number(signed)+Number(!!(done&1))+Number(!!(done&2)), total: 3 })));
  goal(t('questList.account', 'Make an account'),t('questList.accountHint', 'Sign in with Google or Apple to keep your name and progress.'),signed,t('title.signIn', 'Sign in'),()=>{
    emit('menu:open',{menu:'journey'});
  });
  const party=()=>emit('net:open',{});
  goal(t('questList.party', 'Form a party'),t('questList.partyHint', 'Invite another player or accept their invitation.'),done&1,t('questList.players', 'Players'),party);
  goal(t('questList.discover', 'Find a new place together'),t('questList.discoverHint', 'Add a new place to your World passport while in a party.'),done&2,partySize>=2?t('menu.map', 'Map'):t('questList.players', 'Players'),partySize>=2?()=>emit('menu:open',{menu:'map'}):party);

  for (const state of ['active', 'available', 'done']) {
    const list = QUEST_ORDER.filter(id => QUESTS[id] && questState(id) === state);
    if (!list.length) continue;
    const parent = state === 'done' ? fold(box, t('questList.completed', 'Completed · {count}', { count: list.length })) : box;
    if (state !== 'done') {
      const title = state === 'active' ? t('questList.active', 'In progress') : t('questList.available', 'New quests');
      box.append(node('h4', G.sys.real ? t('questList.dreamGroup', 'Dream Land · {title}', { title }) : title));
    }
    for (const id of list) {
      const q = QUESTS[id], giver = NPCS[q.giver], step = questStep(id), progress = G.quests.active[id]?.prog;
      const pending = step?.objectives.find((o, i) => (progress?.[i] || 0) < objectiveTarget(o));
      const point = state !== 'done' && ((pending && target(pending)) || giver);
      const name = t('quest.' + id + '.name', q.name);
      const row = node('details'), summary = node('summary', name);
      row.className = 'quest-entry';
      const detail = node('div');
      detail.innerHTML = questDetail(id);
      row.append(summary, detail);
      const actions = node('div');
      actions.className = 'quest-buttons';
      if (point) actions.append(travelButton(name, point, state === 'active' && id));
      if (state === 'active') {
        const track = node('button');
        track.onclick = () => { G.sys.quests.trackQuest(id); markTracked(); };
        trackers.push([id, track, summary]);
        actions.append(track);
      }
      if (actions.childElementCount) row.append(actions);
      parent.append(row);
    }
  }
  markTracked();
  if (rounds) {
    const group = fold(box, t('questList.rounds', 'Today’s rounds'));
    const list = node('div');
    list.innerHTML = rounds;
    group.append(list, node('p', t('questList.pay', 'Collect your pay at the Warden Board in World.')));
  }
  const trips = fold(box, t('questList.trips', 'Field trips'));
  function entry(id, title, description, point) {
    const name = t('trip.' + id + '.name', title);
    const hint = t('trip.' + id + '.hint', description);
    const row = node('article'), info = node('div');
    info.append(node('strong', name), node('p', hint));
    row.append(info, travelButton(name, point));
    trips.append(row);
  }
  entry('doctor', 'Village doctor & brewing', 'Ask Dr. Jichen for free healing or potions. Brew beside the inn.', { x: -25.5, z: 304.6 });
  entry('sahur', 'Tung Tung Tung Sahur', 'Count the knocks. Dodge the bat or jump the ring.', {x:-66,z:367});
  entry('crane', 'Christ Crane', 'Northhem · Evade the chess king’s cross, then strike the belt.', {x:-886,z:-2860});
  entry('piper', 'Nightfall Piper', 'Northhem · Dodge the giant bird’s falling stones.', {x:-794,z:-2860});
  entry('ashhorn', 'Ashhorn', 'Southhem · Sidestep the giant ram.', {x:1474,z:1820});
  entry('gloomlily', 'Gloomlily', 'Southhem · Strike the flower from behind.', {x:1566,z:1820});
  entry('hour', 'The Thirteenth Hour', 'Face Don Din Dondolo west of World. Dodge on the fourth beat.', { x: -119, z: 300 });
  entry('slate', 'The Beastwrit Slate', 'Choose a hunt after completing the first story quest.', HUNT_SLATE);
  entry('ambush', 'East Road Ambush', 'Look for Zean and the knitting needles.', { x: 126, z: 290 });
  entry('mikelex', 'Meet Mikelex', 'Find the lantern robot at the end of Lamp Lane.', { x: -3, z: 347 });
  entry('chickens', 'Lamp Lane chickens', 'Collect speckled eggs in the grass beside Angus.', { x: -6, z: 346 });
  entry('slime', 'Slime meadow', 'Find a companion south of the village.', { x: -28, z: 384 });
}
