import {dailyName,areaName,questComplete} from '../questAlerts.js';
// Quick quest travel. Refresh local entries when the visitor changes regions.
import { G, emit, on, questState, questStep, objectiveMarker, objectiveTarget } from '../core.js';
import { QUEST_ORDER, QUESTS, NPCS, SHARDS, CHESTS, CAMPS } from '../worlds/dwamptopia/content/data.js';
import { account, dreamSelected } from '../account.js';
import { t,locale } from '../i18n.js';
import {equipTitle} from './titles.js';
import {premium} from '../pets/catalog.js';
import { nearby,nextStep } from '../areaQuests.js';
import { raceControls } from '../skiRace.js';
import { titles } from './title-data.js';
import { startAgles,wallet,ownsPet } from '../pets/shop.js';
import { groups,once,daily,price } from '../pet/agles.js';
import { locationKey } from '../worlds/earth/districts/atlas.js';
import { HUNT_SLATE } from '../worlds/dwamptopia/creatures/huntdata.js';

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
  if(bit!==4)questComplete(text);
}

export function init() {
  startAgles();
  on('world:party',({size})=>{
    partySize=size;
    if(size>=2)finish(1,t('questList.party', 'Form a party'));
  });
  on('dialogue:open',({npcId})=>{
    if(npcId==='lucas_npc')emit('lucas:met',{});
  });
  on('lucas:met',()=>finish(4,t('questList.lucas', 'Visit Lucas, the Creator')));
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
    const go = node('button', t('questList.teleport', 'Teleport'));
    go.setAttribute('aria-label', t('questList.destination', '{action} · {name}', { action: go.textContent, name }));
    go.onclick = () => {
      if (!dreamSelected || G.sys.real) return;
      if (!G.sys.travel) return emit('toast', { text: t('questList.travelLoading', 'Travel is still loading.'), kind: 'info' });
      if (G.sys.net?.inHouse()) return emit('toast', { text: t('questList.return', 'Return to the island first.'), kind: 'warn' });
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
  const es=locale.startsWith('es'),funds=wallet();
  const progress=kind=>funds.counts[kind]?.length||0;
  const finished=groups.filter(kind=>progress(kind)===3).length;
  const dailyList=fold(box,funds.balance+' Agles · '+t('agles.daily','Daily quests')+' · '+finished+'/'+groups.length);
  dailyList.open=finished<groups.length;
  const goalText=Object.keys(premium).every(ownsPet)?'':funds.balance>=price?
    t('quests.enough','You can unlock a companion in Pets.'):
    t('quests.remaining','Earn {n} more Agles to unlock a pet.',{n:price-funds.balance});
  dailyList.append(node('p',t('quests.earned','{n} Agles from dailies today.',{n:finished*daily})+' '+goalText));
  const labels={
    species:'Record new plants or animals. First catches count too.',
    food:'Choose a new dish at a food stop and press Record.',
    art:'Visit a work of art and record it in your Journal.',
    city:'Travel on the map and spend a few seconds in each city.'
  };
  for(const kind of [...groups].sort((a,b)=>(progress(a)===3)-(progress(b)===3))){
    const n=progress(kind),row=node('article'),details=node('div');
    const hint=labels[kind];
    details.append(node('strong',dailyName(kind)));
    if(n<3)details.append(node('p',t('quests.'+kind,hint)));
    row.append(details,node('strong',(n===3?'✓ ':'')+n+'/3 · +'+daily+' Agles'));
    dailyList.append(row);
  }
  dailyList.append(node('p',t('agles.help','Resets at 00:00 UTC. Spend Agles in Pets.')));
  const together=node('h4',t('questList.together', 'Explore together · {count}/{total}', { count: Number(signed)+Number(!!(done&1))+Number(!!(done&2)), total: 3 }));
  box.append(together);
  let previous, localRows=[], lucasCard;
  function refreshRegion(){
    const localQuests=G.sys.space?[]:nearby(G.sys.real);
    const showLucas=!G.sys.space&&(G.sys.real?localQuests.some(q=>q.id==='tower_watch'):dreamSelected);
    const key=[showLucas,...localQuests.map(q=>q.id)].join('|');
    if(key===previous)return;
    previous=key;
    for(const row of localRows)row.remove();
    const fragment=document.createDocumentFragment();
    const earned=q=>!!G.world.earnedTitles?.[q.id];
    const completedHere=localQuests.filter(earned);
    if(localQuests.length){
      fragment.append(node('h4',t('agles.nearby','Nearby quests')+' · '+completedHere.length+'/'+localQuests.length));
      const buttons=new Map();
      function updateTitles(){
        for(const [id,button] of buttons){
          button.disabled=G.world.title===id;
          button.textContent=button.disabled?t('quests.equipped','Equipped'):t('quests.equip','Equip title');
        }
      }
      function entry(q,parent){
        const row=node('article'),info=node('div'),done=earned(q);
        info.append(node('strong',(done?'✓ ':'')+areaName(q)));
        if(!done){
          const step=nextStep(q,G.sys.real,G.quests,es,G.npcs);
          if(step.lead)info.append(node('p',step.lead));
          info.append(node('p',step.text));
        }
        info.append(node('small',t('agles.title','Title')+' · '+t('agles.'+q.id,titles.get(q.id).name)));
        if(q.id==='ruby_duel')raceControls(info);
        row.append(info);
        if(done){
          const wear=node('button');
          buttons.set(q.id,wear);
          wear.onclick=()=>{if(equipTitle(q.id))updateTitles()};
          row.append(wear);
        }
        parent.append(row);
      }
      for(const q of localQuests)if(!earned(q))entry(q,fragment);
      if(completedHere.length){
        const archive=fold(fragment,t('quests.complete','Completed · {count}',{count:completedHere.length}));
        archive.open=completedHere.length===localQuests.length;
        for(const q of completedHere)entry(q,archive);
        updateTitles();
      }
    }
    localRows=Array.from(fragment.children);
    dailyList.before(fragment);
    lucasCard?.remove();
    lucasCard=null;
    if(!showLucas)return;
    const info=node('div'), card=node('article'), controls=node('div');
    info.append(node('strong',(funds.lucas?'✓ ':'')+t('questList.lucas', 'Visit Lucas, the Creator')+' · +'+once+' Agles'),
      node('p',G.sys.real
        ? t('questList.lucasReal', 'Talk to Lucas at the Campanile in Berkeley. Use @Lucas in chat to request game fixes or changes.')
        : t('questList.lucasDream', 'Talk to Lucas on Dwamp Lane. Use @Lucas in chat to request game fixes or changes.')),
      node('p',t('questList.location', 'Ask what to explore nearby, or say what needs fixing. The team saves the message and your in-game location.')));
    const visit=node('button',funds.lucas?t('questList.revisit', 'Visit again'):t('questList.visit', 'Visit Lucas')), ask=node('button',t('questList.ask', 'Ask Lucas'));
    visit.classList.add('gold');
    visit.onclick=()=>{
      resume();
      if(G.sys.real)G.sys.real.visitLucas();
      else if(G.sys.travel&&!G.sys.net?.inHouse())G.sys.travel.pick('at:-16.2,319');
      else emit('toast',{text:t('questList.village', 'Return to the village to visit Lucas.'),kind:'info'});
    };
    ask.onclick=()=>{resume();emit('lucas:ask',{})};
    controls.className='quest-buttons';
    controls.append(visit,ask);info.append(controls);card.append(info);together.before(card);
    lucasCard=card;
  }
  refreshRegion();
  const regionTimer=setInterval(()=>{
    if(!box.isConnected)return clearInterval(regionTimer);
    refreshRegion();
  },500);
  goal(t('questList.account', 'Make an account')+' · +'+once+' Agles',t('questList.accountHint', 'Sign in with Google or Apple to keep your name and progress.'),signed,t('title.signIn', 'Sign in'),()=>{
    emit('menu:open',{menu:'journey'});
  });
  const party=()=>emit('net:open',{});
  goal(t('questList.party', 'Form a party'),t('questList.partyHint', 'Invite another player or accept their invitation.'),done&1,t('questList.players', 'Players'),party);
  goal(t('questList.discover', 'Find a new place together'),t('questList.discoverHint', 'Add a new place to your World passport while in a party.'),done&2,partySize>=2?t('menu.map', 'Map'):t('questList.players', 'Players'),partySize>=2?()=>emit('menu:open',{menu:'map'}):party);

  // Story quests, rounds and field trips use Dwamptopia coordinates.
  if (!dreamSelected || G.sys.real) return;
  for (const state of ['active', 'available', 'done']) {
    const list = QUEST_ORDER.filter(id => id!=='sq_tiputini' && QUESTS[id] && questState(id) === state);
    if (!list.length) continue;
    const parent = state === 'done' ? fold(box, t('questList.completed', 'Completed · {count}', { count: list.length })) : box;
    if (state !== 'done') {
      const title = state === 'active' ? t('questList.active', 'In progress') : t('questList.available', 'New quests');
      box.append(node('h4', title));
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
