import {premium,isPremium} from '../pet/catalog.js';
import {checkout,ownsPet,refreshPets} from '../pet/shop.js';
import {CHOICES,PRESETS} from '../pet/look.js';
import {dressable,outfit} from '../pet/outfits.js';
import {canSummon} from '../pet/travel.js';
import {travelLabel} from '../pet/travel.js';
import { divePets } from '../divePets.js';
import { portrait } from '../fieldPortrait.js';
import { t, number } from '../i18n.js';
import { speciesName } from '../fieldLabels.js';
import { brandHeader, worldClose, worldBack, menuIcon } from '../worldMenu.js';
import { examine, sightingFacts } from '../speciesExam.js';
import { fieldPlace } from '../fieldJournal.js';
import { nativeSpecies } from './nativeSpecies.js';
import { companionNames, animalFlag as FLAG, animalRecord, journalId, journalName, recordedAnimal } from '../animalIdentity.js';
import { animalPerk } from '../mount/perks.js';
import { navigate } from '../menu-keys.js';
// Pets stay on P. Recorded animals appear alongside catches in the main Journal.
import { G, emit, on } from '../core.js';
import { KINDS, KIND } from './kinds.js';
import { nearFarm, herd } from './pasture.js';
import * as pets from './pets.js';
let root = null, grid = null, head = null, open = false, uiRoot = null;

function flags() { const q = G.quests; if (!q) return null; return q.flags || (q.flags = {}); }
export function seen(id, info) { return recordedAnimal(flags(),id,info); }
export function count() { let n = 0; for (const k of KINDS) if (seen(k.id)) n++; return n; }

/** First meeting: remember it, say so. Returns true only the first time. */
export function meet(k,place,depth) {
  const f = flags(), id = journalId(k.id,k);
  if (!f || recordedAnimal(f,id)) return false;
  // Never save a nickname as a new species, even when a visitor lacks metadata.
  const island = Object.hasOwn(KIND,id) && KIND[id];
  if (!island && !companionNames.has(id) && !nativeSpecies.has(id) &&
      !(/^catalog_[1-9]\d{0,10}$/.test(id) && k.row?.[1] && id === 'catalog_'+k.row[0])) return false;
  const record = animalRecord(id,island || k);
  if (!record.name) return false;
  const entry={...record,place:place||fieldPlace(),...sightingFacts(k.row,depth)};
  f[FLAG + id]=entry;
  const display=journalName(id,record);
  emit('journal:recorded',{tab:'animals',name:record.name,
    record:{id,kind:k.def?.kind||'animal',name:display,taxon:record.taxon}});
  emit('save:request',{});
  emit('wildlife:met', { id, count: count() });
  examine({...entry,id,kind:'animal',name:display});
  if (open) { fill(); grid.scrollTop=0; }
  return true;
}

export function init(ctx) {
  uiRoot = ctx.uiRoot || document.body;
  on('pet:fallen',()=>{ if (open) fill(); });
  on('farm:changed', ({ farm }) => {
    if (!open) return;
    // Do not interrupt a player renaming a pet or editing another pen.
    const controls = root.querySelectorAll('[data-pen]');
    if (!controls.length) { fillExtras(); return; }
    controls.forEach((select, i) => setPen(select, farm[i]));
  });
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyP' || e.defaultPrevented || e.isComposing || G.sys.home?.tending || e.repeat || e.metaKey || e.ctrlKey || e.altKey || !(open || (G.mode === 'play' && !G.uiHold))) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    toggle();
  });
  on('mode:changed', ({mode}) => { if (open && mode !== 'play') toggle(false); });
}

let derpy,premiumButton,prev,next,position,back,goBack,extras,scroller;
function callMount() {
  toggle(false);
  G.sys.mount?.call();
}
function make() {
  if (root) return;
  root = el('section', '', 'wl-journal');
  root.setAttribute('role','dialog');
  root.setAttribute('aria-modal','true');
  const title = t('pets.title', 'Pets');
  root.setAttribute('aria-label',title);
  const header = el('header');
  brandHeader(header);
  back = iconButton(t('pets.back', 'Back to Menu'), worldBack, leave);
  head = el('span', '', 'wl-n');
  const shortcut = el('button',t('pets.call','Summon / ride'),'wl-shortcut');
  shortcut.prepend(el('kbd','Z'));
  shortcut.setAttribute('aria-keyshortcuts','Z');
  shortcut.onclick = callMount;
  header.append(back, el('h2',title), head, shortcut, iconButton(t('pets.close', 'Close pets'),worldClose,() => toggle(false)));
  scroller = el('div','','wl-scroll scroll');
  grid = el('div','','wl-grid');
  extras = el('div','','wl-extra');
  const tabs=el('nav','','wl-collections');
  derpy=el('button',t('pets.derpy','Derpy'));
  premiumButton=el('button',t('pets.premium','Premium'));
  derpy.onclick=()=>jump(grid.firstElementChild);
  premiumButton.onclick=()=>jump(grid.querySelector('[data-premium]'));
  tabs.append(derpy,premiumButton);
  grid.tabIndex=0;
  grid.setAttribute('aria-label',title);
  grid.onscroll=layout;
  new ResizeObserver(layout).observe(grid);
  scroller.append(tabs,grid,extras);
  const pager = el('footer');
  prev = iconButton(t('pets.prevPet', 'Previous pet'), menuIcon('Next'), () => turn(-1));
  next = iconButton(t('pets.nextPet', 'Next pet'), menuIcon('Next'), () => turn(1));
  position=el('input');
  position.type='range';position.min=0;position.step=1;
  position.setAttribute('aria-label',t('pets.scroll','Scroll through pets'));
  position.oninput=()=>{grid.scrollLeft=Number(position.value)};
  pager.append(prev, position, next);
  root.append(header, scroller, pager);
  uiRoot.appendChild(root);
  window.addEventListener('keydown', e => {
    if (!open || e.isComposing || e.defaultPrevented || !(e.target instanceof Element)) return;
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopImmediatePropagation();
      const cancel = grid.querySelector('.wl-tailor [data-cancel]') || e.target.closest('.wl-edit')?.querySelector('[data-cancel]');
      if (cancel) cancel.click(); else leave();
    } else if (grid.querySelector('.wl-tailor')||e.target===position) return;
    else if (e.code === 'KeyZ' && !e.repeat && !e.altKey && !e.metaKey && !e.ctrlKey && !e.target.closest('input,select')) {
      e.preventDefault(); e.stopImmediatePropagation(); callMount();
    } else if (!e.target.closest('input,select') && (['PageUp','PageDown'].includes(e.key)||e.target===grid&&['ArrowLeft','ArrowRight'].includes(e.key))) {
      e.preventDefault(); e.stopImmediatePropagation(); turn(['PageUp','ArrowLeft'].includes(e.key)?-1:1);
    } else navigate(root,e);
  }, true);
}
function leave() {
  const parent = goBack;
  toggle(false);
  parent?.();
}
function layout(){
  if(!open||grid.querySelector('.wl-tailor'))return;
  const max=grid.scrollWidth-grid.clientWidth;
  prev.disabled=grid.scrollLeft<=1;
  next.disabled=grid.scrollLeft>=max-1;
  const step=grid.children[1]?.offsetLeft-grid.children[0]?.offsetLeft;
  position.max=Math.max(1,max);
  position.value=grid.scrollLeft;
  position.parentNode.hidden=max<=1;
  position.setAttribute('aria-valuetext',String(1+Math.round(grid.scrollLeft/(step||1))));
  const first=grid.querySelector('[data-premium]');
  const inShop=first&&first.getBoundingClientRect().left<=grid.getBoundingClientRect().left+grid.clientWidth*.5;
  derpy.setAttribute('aria-pressed',String(!inShop));
  premiumButton.setAttribute('aria-pressed',String(!!inShop));
}
function jump(node){
  if(!node)return;
  grid.scrollTo({left:node.offsetLeft-grid.firstElementChild.offsetLeft,behavior:'smooth'});
}
function turn(delta){
  const step=grid.children[1]?.offsetLeft-grid.children[0]?.offsetLeft;
  if(step)grid.scrollBy({left:delta*step,behavior:'smooth'});
}

let purchaseTimer,returnLeft=0;
function showOffer(id,trigger){
  returnLeft=grid.scrollLeft;
  const name=speciesName(id,premium[id].name);
  const panel=el('section','','wl-tailor wl-offer'),scene=el('div','','wl-scene');
  const fields=el('div','','wl-fittings'),actions=el('div','','wl-actions');
  const status=el('small',t('pets.checking','Checking availability…'));
  status.setAttribute('role','status');
  const cancel=el('button',t('pets.discard','Cancel'));
  cancel.dataset.cancel='';
  cancel.onclick=()=>{clearInterval(purchaseTimer);panel.remove();grid.scrollLeft=returnLeft;trigger.focus({preventScroll:true});layout()};
  fields.append(el('h3',name),el('small',travelLabel(id)),el('p',t('pets.support','Enjoy the game and want more developed? Help us out by purchasing a premium pet')),
    el('strong',t('pets.once','$5 USD plus applicable tax · One-time purchase')),status,actions);
  scene.append(portrait({id,kind:'pet'}));
  actions.append(cancel);
  panel.append(scene,fields);
  grid.append(panel);scroller.scrollTop=0;cancel.focus({preventScroll:true});
  checkout(id).then(result=>{
    if(!panel.isConnected)return;
    if(result.owned){fill();return}
    if(!result.url){
      status.textContent=result.signIn?t('pets.login','Sign in to World to buy and keep this pet.'):
        t('pets.unavailable','Checkout is unavailable right now. No payment was taken.');
      return;
    }
    status.textContent=t('pets.returnAfter','After payment, return here to meet your pet.');
    const pay=el('a',t('pets.stripe','Continue to Stripe'),'wl-main');
    pay.href=result.url;pay.target='_blank';pay.rel='noopener noreferrer';
    pay.onclick=()=>{
      pay.remove();
      status.textContent=t('pets.wait','Waiting for Stripe to confirm your payment…');
      let tries=0;
      clearInterval(purchaseTimer);
      purchaseTimer=setInterval(async()=>{
        if(!panel.isConnected||++tries>60){
          clearInterval(purchaseTimer);
          status.textContent=t('pets.reopen','Reopen Pets to check your purchase.');
          return;
        }
        await refreshPets();
        if(panel.isConnected&&ownsPet(id))fill();
      },3000);
    };
    actions.append(pay);
  });
}
function offer(id){
  const tile=el('article','','wl-pet wl-locked'),scene=el('div','','wl-scene');
  tile.dataset.premium=id;
  const name=speciesName(id,premium[id].name);
  scene.append(portrait({id,kind:'pet'}),el('span',t('pets.premium','Premium'),'wl-status'));
  const buy=el('button',t('pets.buy','Buy · $5'),'wl-main');
  buy.setAttribute('aria-label',t('pets.buyName','Buy {name} for $5',{name}));
  buy.onclick=()=>showOffer(id,buy);
  const actions=el('div','','wl-actions');
  actions.append(buy);
  tile.append(scene,el('h3',name),el('small',travelLabel(id)),actions);
  return tile;
}
function iconButton(label, icon, action) {
  const button = el('button');
  button.setAttribute('aria-label',label);
  button.title = label;
  button.innerHTML = icon;
  button.onclick = action;
  return button;
}
function el(t,text,cls){
  const e=document.createElement(t);
  if(text)e.textContent=text;
  if(cls)e.className=cls;
  if(t==='button')e.type='button';
  return e;
}
function petType(id, source, baby) {
  const type = speciesName(id, source);
  return baby ? t('pets.baby', 'Baby {type}', { type }) : type;
}
function setPen(select, q) {
  const id = q.k + ':' + q.b;
  if (![...select.options].some(o => o.value === id)) {
    select.add(new Option(petType(q.k, KIND[q.k].name, q.b), id));
  }
  select.value = id;
}
function sharedPens(box, el, list) {
  const build = G.sys.build, farm = build?.pasture?.(), near = nearFarm(G.player.pos);
  if (!farm) { box.append(el('p', t('pets.wait', 'Waiting for the shared pasture…'))); return; }
  box.append(el('p', t('pets.shared', 'Everyone here can choose the four animals on display. Your pets and their eggs stay with you.')));
  if (!near) box.append(el('p', t('pets.change', 'Visit the farm to change the shared pens.')));
  else if (!build.farmOpen()) box.append(el('p', t('pets.noBuild', 'Building is off in this world.')));
  farm.forEach((q, i) => {
    const label = el('label', t('pets.barn', 'Barn {index}', { index: i + 1 }), 'wl-pen'), select = el('select');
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
    egg.textContent = egg.disabled ? t('pets.eggTime', 'Egg in {minutes}:{seconds}', {
      minutes: Math.floor(left / 60), seconds: number(left % 60, {minimumIntegerDigits: 2})
    }) : t('pets.collect', 'Collect egg');
  }
}

function stablePets() {
  return G.world?.stable ? G.sys.mount.stableInfo().filter(p => p.id !== 'bike') : [];
}
export function petCount() {
  return (G.sys.real?1:0) + stablePets().length + (G.world?.pets?.list?.filter(q => pets.species(q.k)).length || 0);
}
function nameField(p, save) {
  const line = el('div','','wl-name');
  const name = el('h3',p.name);
  const rename = iconButton(t('pets.rename', 'Rename {name}', { name: p.name }), menuIcon('Pencil'), edit);
  function view() { line.replaceChildren(name,rename); }
  function edit() {
    const form = el('form','','wl-edit'), input = el('input');
    input.setAttribute('aria-label',t('pets.name', 'Name of your {type}', { type: p.type }));
    input.value = p.name;
    input.maxLength = 16;
    const ok = iconButton(t('pets.save', 'Save name'),menuIcon('SaveName'),null);
    ok.type = 'submit';
    const cancel = iconButton(t('pets.cancel', 'Cancel rename'),worldClose,() => { view(); rename.focus(); });
    cancel.dataset.cancel = '';
    form.onsubmit = e => {
      e.preventDefault();
      p.name = save(input.value.trim() || p.name);
      name.textContent = p.name;
      rename.setAttribute('aria-label',rename.title = t('pets.rename', 'Rename {name}', { name: p.name }));
      view(); rename.focus();
    };
    form.append(input,ok,cancel);
    line.replaceChildren(form);
    input.focus(); input.select();
  }
  view(); return line;
}

// Work on a draft. The portrait uses exactly the gear the journey will save.
function tailor(p,trigger){
  returnLeft=grid.scrollLeft;
  const id=p.id,bear=id==='galactic_bear';
  const draft=outfit(id,G.world.outfits?.[id]);
  const panel=el('section','','wl-tailor'),scene=el('div','','wl-scene');
  const fields=el('div','','wl-fittings'),actions=el('div','','wl-actions');
  const controls={};
  let timer;
  function preview(){
    const look={...(id==='cat_horse'?G.sys.mount.getLook():{}),outfit:{...draft}};
    scene.replaceChildren(portrait({id,kind:'pet',look}));
  }
  function field(key,text){
    const label=el('label',text),choices=CHOICES[key];
    const input=el(choices?'select':'input');
    if(choices)for(const c of choices)input.add(new Option(t('slime.'+key+'.'+c.id,c.name),c.id));
    else input.type='color';
    controls[key]=input;
    input.value=draft[key];
    input.oninput=()=>{
      draft[key]=input.value;
      clearTimeout(timer);timer=setTimeout(preview,choices?0:90);
    };
    label.append(input);fields.append(label);
  }
  fields.append(el('h3',p.name));
  field('body',t('pets.coat','Coat'));
  field('trim',bear?t('pets.suit','Flight suit'):t('pets.trim','Accents'));
  field('hat',t('slime.hat','Hat'));field('neck',t('slime.neck','Neckwear'));
  if(bear){
    fields.append(el('h3',t('pets.rocket','Rocket')));
    field('hull',t('pets.hull','Hull'));field('fins',t('pets.fins','Nose and fins'));field('bands',t('pets.bands','Bands'));
  }
  const roll=el('button',t('slime.surprise','Surprise me'));
  roll.onclick=()=>{
    const pick=list=>list[Math.floor(Math.random()*list.length)];
    [draft.body,draft.trim]=pick(PRESETS);
    if(bear){[draft.fins,draft.hull]=pick(PRESETS);draft.bands=draft.trim}
    for(const key of ['hat','neck'])draft[key]=pick(CHOICES[key]).id;
    for(const key in controls)controls[key].value=draft[key];
    preview();
  };
  const done=el('button',t('common.done','Done'),'wl-main');
  const cancel=el('button',t('pets.discard','Cancel'));
  cancel.dataset.cancel='';
  cancel.onclick=()=>{clearTimeout(timer);panel.remove();grid.scrollLeft=returnLeft;trigger.focus({preventScroll:true})};
  done.onclick=()=>{clearTimeout(timer);G.sys.mount.dress(id,draft);fill()};
  actions.append(roll,cancel,done);fields.append(actions);panel.append(scene,fields);
  grid.append(panel);scroller.scrollTop=0;preview();controls.body.focus({preventScroll:true});
}

function card(p) {
  const { id, shown, riding, index } = p;
  const wild = index != null, slime = id === 'pet_slime', mount = G.sys.mount;
  const tile = el('article', '', 'wl-pet' + (shown ? ' on' : ''));
  const scene = el('div','','wl-scene');
  if(isPremium(id))tile.dataset.premium=id;
  const lead = wild && pets.outNow() === index;
  scene.append(portrait({ id, kind:'pet', name:p.type }),
    el('span',riding ? t('pets.riding', 'Riding') : lead ? t('pets.leader', 'Leader') :
      shown ? t('pets.active', 'With you') : t('pets.resting', 'Resting'),'wl-status'));
  const row = el('div','','wl-actions');
  if(!wild&&dressable(id))action(t('pets.customize','Customize'),button=>tailor(p,button));
  if(id==='dolphin_cat'){
    const title=el('div','','wl-name');
    title.append(el('h3',p.name));
    tile.append(scene,title,el('small',travelLabel(id)));
    if(G.sys.real.canRideCat){
      action(riding?t('pets.dismount','Dismount'):t('pets.ride','Ride'),()=>{
        toggle(false);
        G.sys.real?.rideCat(!riding);
      },'wl-main');
    }else row.append(el('small',t('dive.waterOnly','Enter the ocean to ride')));
    tile.append(row);
    return tile;
  }
  tile.append(scene, nameField(p,value => wild ? pets.rename(index,value) : mount.rename(id,value)));
  if(p.type!==p.name)tile.append(el('small',p.type));
  const skills=travelLabel(id,wild?pets.species(id):null);
  if(skills) tile.append(el('small',skills));
  if (wild && !G.sys.real) tile.append(el('small',animalPerk(id).label));
  function action(label,fn,cls) {
    const button = el('button',label,cls);
    button.onclick = () => fn(button);
    row.append(button); return button;
  }
  const allowed=canSummon(G,id,wild?pets.species(id):undefined);
  if(shown||allowed)action(shown ? t('pets.dismiss', 'Dismiss') : t('pets.summon', 'Summon'), () => {
    if (wild) { if (shown) pets.home(index); else pets.call(index); }
    else if (!mount.manage(id,shown ? 'dismiss' : 'summon')) return;
    fill();
  },'wl-main');
  if(!allowed&&!riding&&!wild){tile.append(row);return tile}
  if (slime) action(t('pets.customize', 'Customize'), () => {
    if (!shown && !mount.manage(id,'summon')) return;
    toggle(false); G.sys.pet.openStyler();
  });
  else if (!wild) action(riding ? t('pets.dismount', 'Dismount') : t('pets.ride', 'Ride'), () => {
    if (riding) { mount.dismount(); fill(); }
    else if (mount.manage(id,'ride')) toggle(false);
  });
  else {
    if (allowed && shown && !lead) action(t('pets.makeLeader', 'Make leader'), () => { pets.call(index); fill(); });
    if (!shown && KIND[id]?.lays && !p.baby)
      action(t('pets.collect', 'Collect egg'), () => { pets.harvest(index); refreshEggs(); }).dataset.egg = index;
    action(t('pets.release', 'Release'), button => {
      if (button.dataset.sure) { pets.release(index); fill(); }
      else { button.dataset.sure = '1'; button.textContent = t('pets.confirmRelease', 'Confirm release?'); }
    },'wl-release');
  }
  tile.append(row);
  return tile;
}
function fillExtras() {
  extras.replaceChildren();
  if (G.sys.real) {
    const dive=divePets(G.sys.real.underwater?.companions);
    dive.title=t('dive.petHint','Swim solo or choose By site for a sea turtle at reefs and a dolphin in open water.');
    dive.querySelector('select').setAttribute('aria-description',dive.title);
    extras.append(dive);
    return;
  }
  const barns = el('details'), visit = el('button',t('pets.visit', 'Visit farm'));
  barns.append(el('summary',t('pets.barns', 'Barns · Lamp Lane')));
  visit.onclick = () => {
    if (!G.sys.travel || G.sys.net?.inHouse()) return emit('toast',{text:t('pets.return', 'Return to the island first.'),kind:'warn'});
    toggle(false); G.sys.travel.pick('at:-12,350');
  };
  barns.append(visit);
  if (G.sys.net?.live) sharedPens(barns, el, pets.list());
  extras.append(barns);
  const trapped = G.sys.trapping?.page();
  if (trapped) extras.append(trapped);
}
function fill() {
  const all = stablePets().filter(p=>!isPremium(p.id)).map(p => ({ ...p, type: petType(p.id, p.type, false) }));
  pets.list().forEach((q,index) => {
    const species = pets.species(q.k);
    if (species) all.push({index, id:q.k, name:q.n, type:petType(q.k, species.name, q.b), shown:!q.rest, baby:q.b});
  });
  if(G.sys.real){
    const riding=!!G.sys.real.underwater?.cat,name=t('dive.cat','Cat Fish');
    all.splice(3,0,{id:'dolphin_cat',name,type:name,riding,shown:riding});
  }
  clearInterval(purchaseTimer);
  const unlocked=stablePets().filter(p=>isPremium(p.id));
  const count=all.length+unlocked.length;
  head.textContent=t('pets.count',{one:'{count} pet',other:'{count} pets'},{count});
  const cards=all.map(card);
  const specials=Object.keys(premium).map(id=>{
    const pet=unlocked.find(p=>p.id===id);
    return pet?card(pet):offer(id);
  });
  const firstWild=all.findIndex(p=>p.index!=null);
  cards.splice(firstWild<0?cards.length:firstWild,0,...specials);
  const left=grid.querySelector('.wl-tailor')?returnLeft:grid.scrollLeft;
  grid.replaceChildren(...cards);
  grid.scrollLeft=left;
  requestAnimationFrame(layout);
  clearInterval(eggTimer);
  if (open && grid.querySelector('[data-egg]')) {
    refreshEggs(); eggTimer = setInterval(refreshEggs,1000);
  }
}
export function toggle(want, parent = null) {
  make();
  open = want == null ? !open : !!want;
  root.style.display = open ? 'flex' : 'none';
  goBack = open ? parent : null;
  back.hidden = !goBack;
  scroller.querySelector('.pet-equipment')?.remove();
  if (open) {
    grid.scrollLeft=0;
    scroller.prepend(G.sys.ui.petEquipment(()=>toggle(false)));
    fill(); fillExtras(); scroller.scrollTop = 0;
    refreshPets().then(changed=>{
      if(changed&&open&&!grid.querySelector('.wl-tailor,.wl-edit'))fill();
    });
    G.sys.input?.exitPointerLock();
  } else {
    clearInterval(eggTimer);
    clearInterval(purchaseTimer);
    grid.replaceChildren(); extras.replaceChildren();
  }
  G.uiHold = open;
  emit('wildlife:journal',{ open });
  return open;
}
export function isOpen() { return open; }
