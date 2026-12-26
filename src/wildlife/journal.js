import { nativeSpecies } from './nativeSpecies.js';
import { animalPerk } from '../mount/perks.js';
import { navigate } from '../menu-keys.js';
// Wildlife journal (Wildlife team): one card per native hybrid, filled in the first time you meet it.
// Saved as quest flags 'wildlife.seen.<id>' so it rides along with the normal save. Open with
// P, with the pets button, or G.sys.wildlife.journal.toggle(). The same page looks after your pets (pets.js).
import { G, emit, on } from '../core.js';
import { BIOMES, ITEMS } from '../data.js';
import { KINDS, KIND } from './kinds.js';
import { nearFarm, herd } from './pasture.js';
import * as pets from './pets.js';
import { DEFS } from './rules.js';

const WAY = { tuck: 'hides inside itself', roll: 'rolls away', zigzag: 'zigzags off', slide: 'slides away on its belly', bound: 'leaps away', stampede: 'the whole herd runs', fly: 'takes to the air', dive: 'sinks out of sight' };

const FLAG = 'wildlife.seen.';
let root = null, grid = null, head = null, open = false, uiRoot = null;

function flags() { const q = G.quests; if (!q) return null; return q.flags || (q.flags = {}); }
export function seen(id) { const f = flags(); return !!(f && f[FLAG + id]); }
export function count() { let n = 0; for (const k of KINDS) if (seen(k.id)) n++; return n; }

/** First meeting: remember it, say so. Returns true only the first time. */
export function meet(k) {
  const f = flags(); if (!f || f[FLAG + k.id]) return false;
  f[FLAG + k.id] = 1;
  emit('toast',{text:k.name+' added to your animal journal.',kind:'good'});
  emit('save:request',{});
  emit('wildlife:met', { id: k.id, count: count() });
  if (open) { fill(); grid.scrollTop=0; }
  return true;
}

export function init(ctx) {
  uiRoot = ctx.uiRoot || document.body;
  on('pet:fallen',()=>{ if (open) fill(); });
  on('farm:changed', ({ farm }) => {
    if (!open) return;
    // Do not interrupt a player renaming a pet or editing another pen.
    const controls = grid.querySelectorAll('[data-pen]');
    if (!controls.length) { fill(); return; }
    controls.forEach((select, i) => setPen(select, farm[i]));
  });
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyP' || e.defaultPrevented || e.isComposing || G.sys.home?.tending || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !(open || (G.mode === 'play' && !G.uiHold))) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    toggle();
  });
  style();

}

const CSS = `
.wl-journal{position:absolute;inset:6% 8%;z-index:60;background:#fbf3e1;border:3px solid #241f3d;border-radius:18px;
  box-shadow:0 8px 0 #241f3d33;display:flex;flex-direction:column;font-family:inherit;color:#241f3d;pointer-events:auto}
.wl-journal header{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:3px dashed #241f3d33}
.wl-journal h2{margin:0;font-size:24px;flex:1}
.wl-journal button{font:inherit;background:#ffd36b;border:3px solid #241f3d;border-radius:12px;padding:4px 14px;cursor:pointer}
.wl-grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));grid-auto-rows:max-content;gap:12px;padding:16px 20px}
.wl-card{background:#fffaf0;border:3px solid #241f3d;border-radius:14px;padding:10px 12px;min-height:118px}
.wl-card b{font-size:17px;display:block}
.wl-card i{font-size:12px;opacity:.7;display:block;margin-bottom:4px}
.wl-card p{margin:4px 0;font-size:13px;line-height:1.35}
.wl-card small{font-size:12px;color:#7a5a2e}
.wl-card.unk{background:#eee4cf;opacity:.75}
.wl-card.unk b{letter-spacing:3px}
.wl-mine{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:12px;align-items:stretch}
.wl-mine h3{flex:1 0 100%;margin:0;font-size:18px}.wl-mine>p{margin:0;font-size:14px}
.wl-pet{background:#fff;border:3px solid #241f3d;border-radius:14px;padding:10px 12px;width:250px;max-width:100%;box-sizing:border-box}
.wl-pet select{display:block;width:100%;font:inherit;color:inherit;background:#fffaf0;border:2px solid #241f3d;border-radius:10px;padding:8px;margin-top:5px}
.wl-pet button.egg:disabled{background:#f2ede4;color:#645949;border-color:#baaf9a;cursor:default;box-shadow:none}
.wl-pet button.egg:enabled{background:#ffe38a}
.wl-pet.on{background:#fff0c4}
.wl-pet input{font:inherit;font-size:17px;font-weight:700;color:inherit;width:100%;box-sizing:border-box;border:0;border-bottom:2px dashed #241f3d55;background:none;padding:2px 0}
.wl-pet small{display:block;margin-bottom:8px;color:#2d6255;font-weight:700}.wl-pet i{font-size:12px;opacity:.75;display:block;margin:4px 0 8px}.wl-pet div{display:flex;gap:8px;flex-wrap:wrap}
.wl-journal .wl-pet button{font-size:14px;min-height:36px}.wl-journal .wl-pet .free{background:none;border-color:transparent;text-decoration:underline}
.wl-journal{max-height:calc(100dvh - 32px);overflow:hidden}
.wl-journal .wl-n{font-size:14px;font-weight:700;color:#2d6255}
.wl-grid{min-height:0;overscroll-behavior:contain;touch-action:pan-y}
.wl-mine>p{flex:1 0 100%;line-height:1.45}
.wl-pet{flex:1 1 238px;max-width:360px;min-width:0;overflow-wrap:anywhere}
.wl-pet b{display:block;font-size:18px;line-height:1.25}
.wl-mine .wl-pet button{padding:6px 11px;min-height:40px}
.wl-pet button.home{background:#fff7e5}
.wl-journal button:focus-visible{outline:3px solid #237da8;outline-offset:2px}
@media (max-width:600px){
  .wl-journal{inset:max(12px,env(safe-area-inset-top)) 10px max(12px,env(safe-area-inset-bottom))}
  .wl-journal header{padding:9px 12px;gap:7px}
  .wl-journal h2{font-size:20px}
  .wl-journal .wl-n{font-size:12px}
  .wl-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:10px}
  .wl-card{padding:8px;overflow-wrap:anywhere}
  .wl-mine{gap:8px}.wl-pet{max-width:none}
  .wl-mine .wl-pet button,.wl-journal header button{min-height:44px}
}
`;

function style() { const st = document.createElement('style'); st.textContent = CSS+`
.wl-journal{color:#20364b;background:#faf6ed;border:1px solid #eddbb8;border-radius:23px;box-shadow:0 18px 80px #06152680;font:500 14px/1.45 Manrope,system-ui}
.wl-journal header{background:linear-gradient(112deg,#132d42,#236166);color:#fff7de;border:0;padding:14px 20px}
.wl-journal h2,.wl-journal h3{font:650 20px/1.3 Sora,system-ui;letter-spacing:-.025em}
.wl-journal .wl-pet,.wl-journal .wl-card{border:1px solid #dedacd;background:#fffefa;color:#183348;box-shadow:0 3px 9px #17334409;border-radius:15px;padding:14px}
.wl-journal .wl-pet.on{background:#effaf3;border-color:#5b9881}
.wl-journal .wl-pet input{font:650 16px Manrope,system-ui;color:#17334a;background:#f6f4ec;border:1px solid #dcd8ca;border-radius:9px;padding:7px;max-width:100%;box-sizing:border-box}
.wl-journal button,.wl-journal .wl-pet button{min-height:40px;padding:7px 13px;border:1px solid #c4d8d4;border-radius:11px;background:#e3f2ed;color:#164d49;font:700 13px Manrope,system-ui;box-shadow:none}
.wl-journal button:active{transform:scale(.97)}
.wl-journal button:focus-visible{outline:3px solid #d6a04c}
.wl-journal .wl-book-title{grid-column:1/-1;margin:12px 0 0}
.wl-journal .wl-card{min-height:60px}
.wl-journal .wl-card i{color:#236865;font:700 12px Manrope,system-ui;letter-spacing:.05em}
@media(pointer:coarse){.wl-journal button,.wl-journal .wl-pet button{min-height:44px}}
`; document.head.appendChild(st); }
function make() {
  if (root) return;
  root = document.createElement('div'); root.className = 'wl-journal'; root.setAttribute('role','dialog'); root.setAttribute('aria-label','Your pets'); root.style.display = 'none';
  root.innerHTML = '<header><h2>Your pets</h2><span class="wl-n"></span><button type="button">Close</button></header><div class="wl-grid"></div>';
  head = root.querySelector('.wl-n'); grid = root.querySelector('.wl-grid');
  root.querySelector('button').onclick = () => toggle(false);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  window.addEventListener('keydown', e => { if (open) navigate(root,e); if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); toggle(false); } }, true);
  uiRoot.appendChild(root);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function setPen(select, q) {
  const id = q.k + ':' + q.b;
  if (![...select.options].some(o => o.value === id)) {
    select.add(new Option((q.b ? 'Baby ' : '') + KIND[q.k].name, id));
  }
  select.value = id;
}
function sharedPens(box, el, list) {
  const build = G.sys.build, farm = build?.pasture?.(), near = nearFarm(G.player.pos);
  if (!farm) { box.append(el('p', 'Waiting for the shared pasture…')); return; }
  box.append(el('p', 'Everyone here can choose the four animals on display. Your pets and their eggs stay with you.'));
  if (!near) box.append(el('p', 'Visit the farm to change the shared pens.'));
  else if (!build.farmOpen()) box.append(el('p', 'Building is off in this world.'));
  farm.forEach((q, i) => {
    const label = el('label', 'Barn ' + (i + 1), 'wl-pet'), select = el('select');
    select.dataset.pen = i; select.disabled = !near || !build.farmOpen();
    for (const candidate of [...herd(), ...list.filter(q => Object.hasOwn(KIND,q.k))]) setPen(select, candidate);
    setPen(select, q);
    select.onkeydown = e => e.stopPropagation();
    select.onchange = () => {
      const [k, b] = select.value.split(':');
      G.sys.net?.bld({ pen: i, animal: { k, b: Number(b) } });
      setPen(select, build.pasture()?.[i] || q);
    };
    label.append(select); box.append(label);
  });
}
// Refresh only the egg buttons. Rebuilding the journal would interrupt renaming a pet.
let eggTimer;
function refreshEggs() {
  const now = Date.now(), list = pets.list();
  for (const egg of grid.querySelectorAll('[data-egg]')) {
    const hen = list[Number(egg.dataset.egg)];
    if (!hen) { egg.disabled = true; continue; }
    const left = Math.ceil((hen.nextEgg - now) / 1000);
    egg.disabled = left > 0;
    egg.textContent = egg.disabled ? 'Egg in ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : 'Collect egg';
  }
}
export function petCount(){
  return (G.world?.pets?.list?.length||0)+2+(G.world?.companion||G.sys.pet?1:0);
}
function el(t,text,cls){
  const e=document.createElement(t);
  if(text)e.textContent=text;
  if(cls)e.className=cls;
  if(t==='button')e.type='button';
  return e;
}
function companions(box){
  const mount=G.sys.mount;
  box.append(el('h3','Companions'));
  box.append(el('p','Summoning a pet sends your current companion home. Send pets to your world to see them at the Lamp Lane farm in Dream Land.'));
  for(const p of mount?.stableInfo()||[]){
    const card=el('div','','wl-pet'+(p.shown?' on':'')),row=el('div'),slime=p.id==='pet_slime';
    const status=p.riding?'Riding':p.shown?'With you':p.farm?'At Lamp Lane':'Resting';
    const name=el('input');
    name.value=p.name;name.maxLength=16;name.setAttribute('aria-label','Name of your '+p.type);
    name.onchange=()=>{name.value=mount.rename(p.id,name.value)};
    name.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')name.blur()};
    card.append(name,el('i',p.type+' · '+status));
    if(!slime)card.append(el('small',p.id==='winged_buffalo'?'Jump to fly · Hold to rise · Tap again to land':p.id==='cat_horse'?'Gallops faster than flight · Soft landings':'Rideable companion'));
    const action=(label,cmd,cls)=>{
      const button=el('button',label,cls);
      button.onclick=()=>{
        if(cmd==='down')mount.dismount();
        else if(cmd==='style'){
          if(!p.shown&&!mount.manage(p.id,'summon'))return;
          toggle(false);(slime?G.sys.pet:mount).openStyler();return;
        }else if(!mount.manage(p.id,cmd))return;
        if(cmd==='ride')toggle(false);else fill();
      };
      row.append(button);
    };
    if(!slime)action(p.riding?'Dismount':'Ride',p.riding?'down':'ride');
    action(p.shown?'Desummon':'Summon',p.shown?'dismiss':'summon','home');
    if(!p.farm)action('Send to your world','farm','home');
    if(slime||p.id==='cat_horse')action('Style','style','free');
    card.append(row);box.append(card);
  }
}
function petRow() {
  const box=el('section','','wl-mine'),L=pets.list();
  const real=!!G.sys.real,live=!!G.sys.net?.live;
  companions(box);
  box.append(el('h3', 'Collection '+L.length+' / '+pets.MOST));
  box.append(el('p', real
    ? 'Approach an animal on foot and choose Feed. You can also set a trap from Inventory, then choose Tame before it escapes. Only your active pet gives a bonus.'
    : 'Your active pet follows you and gives a bonus. Friends and enemies can hit them. At zero hearts a pet is lost permanently. Send it home for safety. Resting adult hens produce an egg every 3 minutes.'));
  let resting = 0;
  if (!L.length && !real) box.append(el('p', 'None yet. Walk up slowly to a wild animal with food it likes, and feed it until it trusts you.'));
  L.forEach((q, i) => {
    const on = !q.rest, lead = pets.outNow() === i, card = el('div', '', 'wl-pet' + (on ? ' on' : '')), name = el('input'), row = el('div');
    name.value = q.n; name.maxLength = 16; name.setAttribute('aria-label', 'Name of your ' + pets.species(q.k).name);
    name.onchange = () => { name.value = pets.rename(i, name.value); }; name.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') name.blur(); };
    const go = el('button', on ? 'Desummon' : 'Summon'), free = el('button', 'Release', 'free'); go.type = free.type = 'button';
    go.onclick = () => { if (on) pets.home(i); else pets.call(i); fill(); };
    free.onclick = () => { if (free.dataset.sure) { pets.release(i); fill(); } else { free.dataset.sure = 1; free.textContent = 'Confirm release?'; } };
    row.append(go);
    if (on && !lead) {
      const choose = el('button','Make leader');
      choose.onclick = () => { pets.call(i); fill(); }; row.append(choose);
    }
    const grazing = !on && q.farm && resting++ < 4;
    if (!grazing) {
      const pen = el('button',q.farm?'Move to front':'Send to your world','home');
      pen.onclick = () => { pets.pasture(i); fill(); }; row.append(pen);
    }
    if (!on && KIND[q.k]?.lays && !q.b) {
      const egg = el('button', 'Collect egg', 'egg');
      egg.dataset.egg = i;
      egg.onclick = () => { pets.harvest(i); refreshEggs(); };
      row.append(egg);
    }
    row.append(free); card.append(name, el('i', (q.b ? 'Baby ' : '') + pets.species(q.k).name + (lead ? ', leader' : on ? ', with you' : grazing ? ', at Lamp Lane' : q.farm ? ', at the farm' : ', resting')), el('small',q.hp + '/3 hearts · ' + (lead ? '' : 'If leading · ') + animalPerk(q.k).label), row); box.append(card);
  });
  if (!real) {
    box.append(el('h3', live ? 'Shared barns · Lamp Lane' : 'Barns · Lamp Lane'));
    box.append(el('p', 'The four pets you sent most recently roam at the farm.'));
    const visit = el('button','Visit farm');
    visit.onclick = () => {
      if (!G.sys.travel || G.sys.net?.inHouse()) return emit('toast', { text:'Return to the island first.',kind:'warn' });
      toggle(false); G.sys.travel.pick('at:-12,350');
    };
    box.append(visit);
    if (live) sharedPens(box, el, L);
  }
  return box;
}
const likes = (k) => (k.food || []).map((f) => (ITEMS[f] ? ITEMS[f].name : f)).join(', ');
function collection() {
  const entries=new Map([['pet_slime','Slime'],['cat_horse','Cat Horse'],['stray_0','Kaya'],['stray_1','Toro'],['fish_crayfish','Crayfish']]);
  for(const [id,def] of nativeSpecies)entries.set(id,def.taxon);
  for(const pet of pets.list())entries.set(pet.k,pets.species(pet.k)?.name || pet.n);
  const discovered=[...entries].filter(([id])=>seen(id)||pets.list().some(p=>p.k===id));
  const title=el('h3','Animal journal · '+discovered.length,'wl-book-title');
  const cards=discovered.map(([id,name],i)=>{
    const card=el('article','','wl-card');
    card.append(el('i','#'+String(i+1).padStart(3,'0')+' · '+(nativeSpecies.get(id)?.kind||'Friend')),el('b',name));
    return card;
  });
  if(!cards.length)cards.push(el('p','Walk up to an animal and choose Befriend to add your first entry.','wl-book-title'));
  return [title,...cards];
}
function fill() {
  if (G.sys.real) {
    head.textContent = petCount()+' owned';
    grid.replaceChildren(petRow(),...collection());
    clearInterval(eggTimer);
    if(open&&grid.querySelector('[data-egg]')){refreshEggs();eggTimer=setInterval(refreshEggs,1000)}
    return;
  }
  head.textContent = petCount()+' owned';
  grid.innerHTML = KINDS.map(k => {
    const where = k.where || (BIOMES[k.biome] && BIOMES[k.biome].name) || k.biome;
    if (!seen(k.id)) return `<div class="wl-card unk"><b>???</b><i>${esc(where)}</i><p>Not befriended yet. Something rustles in ${esc(k.where || (/^the /i.test(where) ? where.replace(/^The /, 'the ') : 'the ' + where))}.</p></div>`;
    const tags = [k.small ? 'small' : '', k.swims ? 'swims' : '', k.night ? 'awake at night' : '', k.temper].filter(Boolean).join(' · ');
    return `<div class="wl-card"><b>${esc(k.name)}</b><i>${esc(where)} · ${esc(tags)}</i><p>${esc(k.line)}</p><p>Startled: ${esc((k.flee || {}).way || WAY[(k.flee || {}).style] || 'runs')}.</p>` +
      `<small>Likes: ${esc(likes(k))} · Choose Befriend to record it${k.drop ? ' · Gives: ' + esc(k.drop.name) : ''}</small></div>`;
  }).join('');
  const hushed = G.sys.trapping && G.sys.trapping.page(); if (hushed) grid.prepend(hushed);      // trapping/: what you have hushed
  const guide=el('section','','wl-mine');
  guide.append(el('h3','Wildlife journal · '+count()+' / '+KINDS.length+' met'));
  grid.prepend(petRow(),...collection(),guide);
  clearInterval(eggTimer);
  if (open && grid.querySelector('[data-egg]')) {
    refreshEggs();
    eggTimer = setInterval(refreshEggs, 1000);
  }
}

/** Show or hide the journal page. */
export function toggle(want) {
  make();
  open = want == null ? !open : !!want;
  root.style.display = open ? 'flex' : 'none';
  if (open) { fill(); grid.scrollTop=0; }
  else clearInterval(eggTimer);
  G.uiHold = open; if (open && G.sys.input) G.sys.input.exitPointerLock();
  emit('wildlife:journal', { open });
  return open;
}
export function isOpen() { return open; }
