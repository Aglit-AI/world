import { collectionPicker } from './collections.js';
import {brandHeader, installMenuStyle, worldBack} from '../worldMenu.js';
import { t, locale } from '../i18n.js';
// The title edits a local preview. Opening a journey commits its final look.
import { PALETTE } from '../creator/objects.js';
import { MIN_STATURE, MAX_STATURE, BEARDS, DETAILS, FRINGES, EXTRAS, SKIN, FACES, SHAPES, SETS, HEMS, wearsSkirt, cleanLook, features, lookKey } from './look.js';
import { humanDetail, setHumanDetail } from '../anime/human.js';

const pick = values => values[Math.floor(Math.random() * values.length)];
const percent = new Intl.NumberFormat(locale, { style: 'percent' });
const labelFor = icon => t('designer.label.' + icon, icon);
const fieldFor = (key, source) => t('designer.field.' + key, source);
const choiceFor = (key, id, source) => id
  ? t('designer.' + key + '.' + id, source) : t('designer.message.original', 'Original');
// The same named presets appear in two lists with different ordering and casing.
// Keep their indices for gameplay and their translation IDs independent of order.
const presetKeys = new Map([
  ['glade club', 'gladeClub'],
  ['sather hall', 'satherHall'],
  ['rose bowl', 'roseBowl'],
  ['strawberry creek', 'strawberryCreek'],
  ['golden hour', 'goldenHour'],
  ['night class', 'nightClass'],
  ['varsity', 'varsity'],
  ['cedar walk', 'cedarWalk'],
  ['harbor', 'harbor'],
  ['pines', 'pines'],
  ['glade varsity', 'gladeVarsity'],
  ['evening lecture', 'eveningLecture'],
  ['fogbound', 'fogbound'],
  ['botanic garden', 'botanicGarden'],
  ['harbor blue', 'harborBlue'],
  ['midnight rider', 'midnightRider'],
  ['orchard', 'orchard'],
  ['sakura tea', 'sakuraTea'],
  ['storm', 'storm'],
  ['baker', 'baker'],
  ['moth court', 'mothCourt'],
  ['frost', 'frost'],
  ['lantern night', 'lanternNight'],
]);
function presetLabel(name) {
  const key = presetKeys.get(name.toLowerCase());
  return key ? t('designer.style.' + key, name) : name;
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const hair = ['ink','walnut','oak','maroon','sand','cream','lilac','blush','slate'];
const irises = ['walnut','amber','pine','teal','blue','indigo','violet','slate','rose'];
const fabric = ['ink','indigo','teal','pine','maroon','clay','rose','lilac','cream'];
const trim = ['night','walnut','gold','sand','butter','cream','ice','mint','rose'];
const bases={male:['sorrel','tock'],female:['niv','maren']};
// Each starting point pairs a silhouette with a haircut and a small
// palette of hair/eye combinations. The editor still exposes every combination.
const styles = [
  ['Glade Club','female',15,'twins','wisps','soft','peach','maroon:walnut oak:amber ink:teal'],
  ['Sather Hall','female',16,'long','curtain','heart','honey','ink:amber walnut:pine maroon:teal'],
  ['Rose Bowl','female',7,'lob','side','oval','chestnut','walnut:amber ink:walnut oak:pine'],
  ['Strawberry Creek','female',2,'bob','wisps','round','pearl','oak:pine walnut:blue blush:rose'],
  ['Golden Hour','female',15,'braid','side','diamond','espresso','ink:amber maroon:walnut sand:teal'],
  ['Night Class','male',3,'ivy','side','oval','honey','ink:teal walnut:amber slate:blue'],
  ['Varsity','male',0,'curls','curl','angular','umber','ink:walnut walnut:amber oak:pine'],
  ['Cedar Walk','male',1,'knot','side','soft','peach','walnut:pine ink:amber oak:walnut'],
  ['Harbor','male',6,'shag','wisps','square','amber','oak:walnut walnut:blue ink:teal'],
  ['Pines','male',5,'bob','curtain','oval','chestnut','ink:amber walnut:pine oak:walnut'],
];
function styleLook(style, vary=false) {
  const [, , set, cut, fringe, jaw, skin, pairs] = style;
  const palette=pairs.split(' ');
  const [hair,eyes]=(vary?pick(palette):palette[0]).split(':');
  const look={...SETS[set][1],frame:style[1],cut,fringe,jaw,skin,hair,eyes,build:100};
  if(style[1]==='male'){
    Object.assign(look,{shoulders:100,stature:103,lower:'tapered'});
    if(set===3)Object.assign(look,{coat:'blazer',trim:'sand',accent:'cream',face:'',collar:'',boot:'laced'});
    if(set===1)Object.assign(look,{coat:'field',accent:'cream',trim:'gold',boot:'laced'});
    if(set===6)Object.assign(look,{coat:'blazer',accent:'ice',trim:'cream',boot:'laced'});
    if(set===5)Object.assign(look,{hat:'',coat:'puffer',main:'slate',legs:'ink',accent:'cream'});
  }else if(set===2)Object.assign(look,{boot:'tall',legwear:'socks',hat:'ribbon',bits:'maroon'});
  if(!vary){
    if(style[0]==='Rose Bowl')Object.assign(look,{lower:'wide',boot:'laced'});
    if(style[0]==='Sather Hall')look.hem='knee';
    if(style[0]==='Golden Hour')look.hem='midi';
    return look;
  }
  const offset=radius=>Math.round((Math.random()+Math.random()-1)*radius);
  if(Math.random()<.35)look.skin=pick(Object.keys(SKIN));
  if(Math.random()<.18)look.detail=pick(['freckles','beauty']);
  look.build+=offset(6);
  // Sample short and tall silhouettes regularly without clustering at the limits.
  const center=pick([MIN_STATURE+7,83,94,look.stature||100,107,MAX_STATURE-7]);
  look.stature=center+offset(7);
  look.chest=100+offset(4);
  look.cheeks=100+offset(5);
  look.eyeSize=101+offset(3);
  look.eyeSpace=100+offset(3);
  look.eyeTilt=100+offset(4);
  look.hairLength=100+offset(10);
  look.volume=100+offset(3);
  return look;
}
// Deal without replacement. Each category gets its own deck, so a new
// hairstyle never implies a fixed costume, skin tone or eye colour.
const decks=new Map();
function deal(key,choices,last){
  let deck=decks.get(key);
  if(!deck?.length){
    deck=[...choices];
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    decks.set(key,deck);
  }
  if(deck.length>1&&deck[deck.length-1]===last)deck.unshift(deck.pop());
  return deck.pop();
}
const cuts={
  male:['sweep','shag','ivy','bramble','spikes','part','wispy','swept','knot','curls','bob'],
  female:['twins','buns','long','lob','braid','bob','tail','low','fringe','hime','pony','tails','shag','part']
};
// Large colour blocks, one repeated accent. Hair and eyes share the
// palette, while every individual swatch remains available in the editor.
const swatches=[
  'pine ink gold cream mint ink walnut teal',
  'teal night gold cream pine night ink pine',
  'indigo ink ice white sky ink slate blue',
  'maroon walnut gold cream cream walnut oak amber',
  'cream pine gold white pine walnut walnut pine',
  'violet night ice cream lilac night ink violet',
  'rose maroon cream cream maroon walnut maroon rose',
  'sky indigo ice white indigo indigo cream blue',
  'night slate gold ice teal night ink teal',
  'sage walnut cream cream pine walnut sand pine',
  'clay ink gold cream maroon ink oak amber',
  'lilac indigo ice white violet indigo slate violet',
  'cream maroon gold white maroon walnut maroon amber',
  'blue night ice white sky night ink blue',
];
function randomLook(gender,previous,unrestricted) {
  const pool=styles.filter(s=>s[1]===gender);
  const look=styleLook(deal('base'+gender,pool),true);
  const any=unrestricted||gender==='any',male=look.frame==='male';
  for(const key of [...Object.keys(EXTRAS),'collar','cape','sleeve','legwear','bits'])delete look[key];
  look.cut=deal(any?'allCuts':gender,any?Object.keys(SHAPES.cut):cuts[gender],previous?.cut);
  look.fringe=pick(['wisps','wisps','curtain','side','curl']);
  // Coordinate the outer cut and the space around it first.
  // Every base garment remains independently selectable in Outfit.
  look.coat=deal('jackets',['robe','long','grove','club','sailor','bay','blazer','field','dawn'],previous?.coat);
  const palette=deal('fabric',swatches).split(' ');
  [look.main,look.legs,look.trim,look.accent,look.scarf,look.shoes,look.hair,look.eyes]=palette;
  const sporty=look.coat==='field';
  const flowing=['robe','long','sailor','grove'].includes(look.coat);
  const tied=['twins','tails','knot','buns','tail','low','pony','braid'].includes(look.cut);
  const long=look.coat==='long',wrap=look.coat==='robe';
  look.lower=long?'tapered':male?(wrap?'wide':'tapered'):
    sporty?'tapered':wrap?'tiers':pick(['pleats','pleats','tiers']);
  const skirt=wearsSkirt(look.lower,look.coat,!male);
  if(skirt){
    look.hem=wrap?pick(['midi','knee']):pick(['short','knee']);
    look.legwear=pick(['tights','socks']);
  }else delete look.hem;
  look.boot=wrap?'laced':'tall';
  look.sleeve=wrap||look.coat==='sailor'?'bell':look.coat==='dawn'?'puff':'cuff';
  look.bits=look.scarf;
  if(tied||['ivy','spikes','curls','bramble','sweep'].includes(look.cut))look.hat=pick(['pins','starclip','ribbon']);
  else if(sporty)look.face=pick(['hoops','rounds','spark']);
  else look.hat=deal('hats',['beret','blossom','lampcap','leaves','starclip'],previous?.hat);
  // Leave the back free for braids and loose lengths. Repeat the
  // mantle colour at the hairline and keep its clasp clear of high collars.
  const cropped=['ivy','spikes','curls','bramble','sweep','bob','fringe','part','swept','knot','shag'].includes(look.cut);
  if(cropped&&['field','bay','grove','blazer'].includes(look.coat)){
    look.cape=flowing||look.lower==='wide'?'short':deal('mantles',['short','long','hood'],previous?.cape);
    look.hat=pick(['beret','pins','starclip']);
  }
  if(flowing||look.coat==='blazer')look.hip=pick(['charm','bell','book']);
  else if(!tied&&!sporty)look.face=pick(['pearls','drops']);
  if(long||look.coat==='dawn')look.collar='high';
  return look;
}

export const gladeClub=()=>({...styleLook(styles[0]),gender:'any'});
export function designer(parent, changeBase, tryOn, mirror=false, onBack=null) {
  let gender='any', inspect=false, pending=0;
  function frame(){
    return look?.frame||(look?.gender!=='any'&&look?.gender)||(bases.female.includes(hero)?'female':'male');
  }
  function chooseBase(shuffle,target=gender) {
    const ids=bases[target] || [...bases.male,...bases.female];
    if(!shuffle && ids.includes(hero))return;
    const next=pick(shuffle?ids.filter(id=>id!==hero):ids);
    if(next!==hero && changeBase(next)){
      tryOn(hero,null);
      hero=next;
    }
  }
  let hero, look, tab = '', dirty = false, turn = 0;
  const root = document.createElement('div');
  root.className = 'make-look';
  const title=parent.closest('.L-title');
  title.append(root);
  root.hidden=true;
  const icons = {
    Face:'M12 3C6 3 4 7 5 13s5 8 7 8 6-2 7-8S18 3 12 3ZM9 11v1m6-1v1m-5 4q2 1 4 0',
    Body:'M9 4a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 9l-5 2v5l3-2 1 7h8l1-7 3 2v-5l-5-2q-3 3-6 0Z',
    Hair:'M4 19V10a8 8 0 0 1 16 0v9M4 12c4 0 8-3 9-7 1 4 3 6 7 7M7 15v5m10-5v5',
    Outfit:'M8 4 2 7l2 5 3-1v9h10v-9l3 1 2-5-6-3a4 4 0 0 1-8 0Z',
    Accessories:'M7 4h10l5 6-10 11L2 10zM2 10h20M7 4l5 17 5-17',
    Edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M13 20h8',
    Randomize:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3',
    Undo:'M8 4 3 9l5 5M3 9h12a5.5 5.5 0 0 1 0 11h-4',
    Redo:'M16 4l5 5-5 5M21 9H9a5.5 5.5 0 0 0 0 11h4',
  };
  function element(parent,tag,cls){
    const el=document.createElement(tag);el.className=cls;parent.append(el);return el;
  }
  function button(parent,icon,label=labelFor(icon)){
    const b=element(parent,'button','');
    b.type='button';b.title=label;b.setAttribute('aria-label',label);
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[icon]+'"/></svg>';
    return b;
  }
  const launch=element(root,'div','look-launch');
  const roll=button(launch,'Randomize'),edit=button(launch,'Edit');
  const back=element(root,'button','look-back');
  back.type='button';
  const backLabel=onBack ? t('common.back', 'Back') : mirror ? t('designer.message.fullView', 'Full view') : t('designer.message.login', 'Back to login');
  back.title=backLabel;back.setAttribute('aria-label',backLabel);
  back.innerHTML=worldBack;
  back.append(backLabel);
  const deck=element(root,'section','look-studio');
  deck.setAttribute('aria-label',t('designer.message.editor', 'Character editor'));
  const header=element(deck,'header','studio-head');
  installMenuStyle();
  brandHeader(header);
  const heading=element(header,'strong','');
  const undo=button(header,'Undo'),redo=button(header,'Redo'),shuffle=button(header,'Randomize',t('designer.message.shuffle', 'Randomize appearance'));
  const nav=element(deck,'nav','studio-tabs');
  nav.setAttribute('aria-label',t('designer.message.features', 'Character features'));
  const tabs=['Face','Body','Hair','Outfit','Accessories'].map(name=>{
    const b=button(nav,name);b.dataset.tab=name;return b;
  });
  const fields=element(deck,'div','look-fields');
  const controls=element(deck,'div','studio-rotation');
  const previous=[], future=[];
  let current, scrub;
  const snapshot=()=>({hero,look,gender,dirty});
  function status(){
    undo.disabled=!previous.length;redo.disabled=!future.length;
  }
  function clearHistory(){
    previous.length=future.length=0;scrub=null;current=snapshot();status();
  }
  function restore(from,to){
    const next=from.at(-1);
    if(!next)return;
    if(hero!==next.hero){
      if(!changeBase(next.hero))return;
      tryOn(hero,null);
    }
    cancelAnimationFrame(pending);pending=0;scrub=null;
    to.push(current);current=from.pop();
    ({hero,look,gender,dirty}=current);
    tryOn(hero,look);render();status();
  }
  undo.onclick=()=>restore(previous,future);
  redo.onclick=()=>restore(future,previous);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const card=title.querySelector('.title-card');
  let closing=null;
  function dismiss(focus=false){
    if(!tab)return;
    tab='';turn=0;inspect=false;
    if(reduce.matches||root.hidden){render();}
    else{
      // Keep the current controls painted for the exit. Release input and
      // reverse the preview camera at once, including from a close-up.
      const portrait=deck.offsetWidth>innerWidth*.86;
      const ease='cubic-bezier(.22,.74,.2,1)';
      root.classList.remove('editing');
      deck.inert=true;card.inert=false;launch.hidden=false;back.hidden=true;
      closing=deck.animate([{opacity:1,transform:'none'},
        {opacity:0,transform:portrait?'translateY(100%)':'translateX(100%)'}],
        {duration:340,easing:ease,fill:'forwards'});
      const end=closing;
      closing.onfinish=()=>{
        if(closing!==end)return;
        closing=null;deck.hidden=true;deck.inert=false;end.cancel();render();
      };
      card.animate([{opacity:0,transform:portrait?'translateY(30px)':'translateX(-32px)'},
        {opacity:1,transform:'none'}],{duration:370,delay:120,easing:ease,fill:'backwards'});
      launch.animate([{opacity:0,scale:'.8'},{opacity:1,scale:'1'}],
        {duration:280,delay:180,easing:ease,fill:'backwards'});
    }
    if(focus)edit.focus({preventScroll:true});
  }
  edit.onclick=()=>{
    if(closing){closing.cancel();closing=null;deck.hidden=true;deck.inert=false;}
    tab='Face';render();back.focus({preventScroll:true});
  };
  back.onclick=()=>onBack ? onBack() : dismiss(true);
  window.addEventListener('keydown',e=>{
    if(!tab||root.hidden)return;
    if(e.key==='Escape') { if(onBack)onBack();else dismiss(true); }
    else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z') {
      if(e.shiftKey)redo.click();else undo.click();
    }else return;
    e.preventDefault();e.stopPropagation();
  },true);
  function update(change, replace = false, source = null) {
    const base = replace ? {} : look.design ? features(look) : look;
    look = cleanLook(hero, { ...base, ...change, gender });
    if(current && hero===current.hero && current.gender===gender && lookKey(current.look)===lookKey(look))return;
    if(current && (!source||scrub!==source)){
      previous.push(current);
      if(previous.length>60)previous.shift();
    }
    future.length=0;scrub=source;dirty=true;current=snapshot();status();
    // Limit mesh construction to one per frame while scrubbing a slider.
    if(!pending)pending=requestAnimationFrame(()=>{
      pending=0;
      if(hero&&look)tryOn(hero,look);
    });
    sync();
  }
  function row(title) {
    const line = document.createElement('label');
    const text = document.createElement('span'); text.textContent = title;
    line.append(text); fields.append(line); return line;
  }
  function select(source, key, options) {
    const title = fieldFor(key, source);
    const control = document.createElement('select');
    control.setAttribute('aria-label', title);
    control.add(new Option(t('designer.message.original', 'Original'), ''));
    for (const [id, label] of Object.entries(options)) control.add(new Option(choiceFor(key, id, label), id));
    control.dataset.key = key;
    control.onchange = () => {
      const value = control.value, change = { [key]: value };
      if (key === 'cut') change.hat = '';
      update(change);
    };
    row(title).append(control);
  }
  function colors(source, key, choices, palette = PALETTE) {
    const title = fieldFor(key, source);
    const group = document.createElement('div'); group.className = 'look-palette';
    group.setAttribute('role','group'); group.setAttribute('aria-label',title);
    for (const value of choices) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.key = key; b.dataset.value = value;
      b.title = t('designer.message.color', '{field} · {color}', { field: title, color: choiceFor('color', value, cap(value)) });
      b.setAttribute('aria-label', b.title);
      b.style.setProperty('--dye', palette[value]);
      b.onclick = () => update({ [key]: value }); group.append(b);
    }
    const line = row(title); line.replaceWith(Object.assign(document.createElement('div'), {className:'look-colors'}));
    fields.lastChild.append(line.firstChild,group);
  }
  function range(source, key, min, max, suffix) {
    const title = fieldFor(key, source);
    const input = document.createElement('input'), value = document.createElement('output');
    input.type = 'range'; input.dataset.range = key; input.min = min; input.max = max;
    input.setAttribute('aria-label', title);
    input.value = key === 'turn' ? turn : look[key] || 100;
    const show = () => {
      const n = +input.value;
      value.textContent = key === 'posture' || suffix === '°'
        ? t('designer.message.degrees', '{value}°', { value: key === 'posture' ? n - 100 : n })
        : percent.format(n / 100);
      input.setAttribute('aria-valuetext', value.textContent);
    };
    input.oninput = () => {
      if (key === 'turn') turn = +input.value;
      else update({ [key]: +input.value },false,input);
      show();
    };
    input.onchange=()=>{scrub=null;};
    row(title).append(input,value); show();
  }
  let syncCollection;
  function sync() {
    syncCollection?.(look);
    const skirt=wearsSkirt(look.lower,look.coat,frame()==='female');
    for(const el of fields.querySelectorAll('[data-key="hem"],[data-range="flare"],[data-key="legwear"]')){
      el.closest('label').hidden=!skirt;
    }
    for (const el of fields.querySelectorAll('[data-key]')) {
      const value = look[el.dataset.key] || '';
      if (el.tagName === 'SELECT') el.value = value;
      else el.setAttribute('aria-pressed', String(value === el.dataset.value));
    }
  }
  function render() {
    syncCollection=null;
    fields.replaceChildren();controls.replaceChildren();
    launch.hidden=!!tab;back.hidden=deck.hidden=!tab;
    title.querySelector('.title-card').inert=!!tab;
    root.classList.toggle('editing',!!tab);
    heading.textContent=tab ? labelFor(tab) : '';
    for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
    if (!tab) return;
    if (tab === 'Face') {
      select('Face shape', 'jaw', Object.fromEntries(Object.keys(FACES).map(k => [k,cap(k)])));
      colors('Skin', 'skin', Object.keys(SKIN), SKIN);
      colors('Eyes', 'eyes', irises);
      select('Complexion','detail',DETAILS);
      range('Jaw width','jawWidth',80,120,'%');
      range('Cheekbones','cheeks',80,120,'%');
      range('Chin length','chin',80,120,'%');
      for(const [name,key] of [['Eye size','eyeSize'],['Eye spacing','eyeSpace'],['Eye tilt','eyeTilt'],['Lid height','eyeOpen'],['Brow height','brow'],['Nose','nose'],['Mouth','mouth'],['Smile','smile']])range(name,key,80,120,'%');
      select('Facial hair','beard',BEARDS);
    } else if (tab === 'Body') {
      const group=document.createElement('div');
      group.className='gender-pick';group.setAttribute('role','group');group.setAttribute('aria-label',t('designer.message.gender', 'Gender'));
      for(const id of ['male','female','any']){
        const b=document.createElement('button');b.type='button';b.textContent=choiceFor('gender', id, cap(id));
        b.setAttribute('aria-pressed',String(gender===id));
        b.onclick=()=>{
          const target=id==='any'?frame():id;
          gender=id;chooseBase(false,target);
          update({frame:target});render();
        };
        group.append(b);
      }
      fields.append(group);
      const preset=document.createElement('select');
      preset.setAttribute('aria-label',t('designer.message.starting', 'Starting look'));
      preset.add(new Option(t('designer.message.chooseLook', 'Choose a look…'),''));
      styles.forEach(([name],i)=>preset.add(new Option(presetLabel(name),i)));
      preset.onchange=()=>{
        if(!preset.value)return;
        const style=styles[+preset.value];chooseBase(false,style[1]);
        update(styleLook(style),true);render();
      };
      row(t('designer.message.starting', 'Starting look')).append(preset);
      const quality=document.createElement('select');
      quality.setAttribute('aria-label',t('designer.message.quality', '3D detail'));
      for(const [label,value] of [['Automatic','auto'],['High','high'],['Mobile','mobile']])quality.add(new Option(choiceFor('quality', value, label), value));
      quality.value=humanDetail();
      quality.onchange=()=>{setHumanDetail(quality.value);tryOn(hero,look);};
      row(t('designer.message.quality', '3D detail')).append(quality);
      const pose=document.createElement('select');
      pose.setAttribute('aria-label',t('designer.message.pose', 'Preview pose'));
      for (const [id, label] of [['idle','Relaxed'],['t','T-pose'],['head','Portrait'],['hand','Hand detail']])
        pose.add(new Option(choiceFor('pose', id, label), id));
      pose.value=inspect||'idle';
      pose.onchange=()=>{inspect=pose.value==='idle'?false:pose.value;};
      row(t('designer.message.pose', 'Preview pose')).append(pose);
      range('Height','stature',MIN_STATURE,MAX_STATURE,'%');
      range('Build','build',80,125,'%');
      range('Waist','waist',80,120,'%');
      range('Hips','hips',80,120,'%');
      range('Chest','chest',85,120,'%');
      range('Shoulders','shoulders',80,120,'%');
      range('Head size','headSize',90,110,'%');
      range('Posture','posture',95,120,'%');
    } else if (tab === 'Hair') {
      const styles=document.createElement('div');
      styles.className='cut-grid';
      for(const [id,name] of Object.entries({'':'Original',...SHAPES.cut})) {
        const b=document.createElement('button');
        b.type='button'; b.dataset.key='cut'; b.dataset.value=id; b.textContent=choiceFor('cut', id, name);
        b.onclick=()=>{update({cut:id,hat:''}); if(!turn){turnControl.value=42;turnControl.oninput()}};
        styles.append(b);
      }
      fields.append(styles);
      range('Length','hairLength',80,120,'%');
      range('Volume','volume',80,120,'%');
      select('Fringe','fringe',FRINGES);
      colors('Hair color','hair',hair);
    } else if(tab==='Outfit') {
      const outfits = document.createElement('select');
      outfits.setAttribute('aria-label',labelFor('Outfit'));
      outfits.add(new Option(t('designer.message.chooseSet', 'Choose a set…'),''));
      SETS.forEach(([name],i) => outfits.add(new Option(presetLabel(name),i)));
      outfits.onchange = () => {
        if (!outfits.value) return;
        const {hair,cut,eyes,fringe} = look;
        update({ ...SETS[+outfits.value][1], ...features(look), hair,cut,eyes,fringe },true);
        outfits.value = '';
      };
      row(labelFor('Outfit')).append(outfits);
      syncCollection=collectionPicker(row, set=>{
        const {hair,cut,eyes,fringe}=look;
        update({...set,...features(look),hair,cut,eyes,fringe},true);
      });
      select('Bottoms','lower',SHAPES.lower);
      select('Fabric pattern','weave',SHAPES.weave);
      select('Skirt length','hem',HEMS);
      range('Skirt width','flare',80,120,'%');
      select('Legwear','legwear',SHAPES.legwear);
      const jackets=document.createElement('div');
      jackets.className='cut-grid';
      for (const [value,name] of Object.entries(SHAPES.coat)) {
        const button=document.createElement('button');
        button.textContent=choiceFor('coat', value, name);
        button.dataset.key='coat'; button.dataset.value=value;
        button.onclick=()=>{
          const coat=look.coat===value?'':value;
          const change={coat,sleeve:'',cape:'',collar:''};
          update(change);
        };
        jackets.append(button);
      }
      fields.append(jackets);
      select('Sleeves','sleeve',SHAPES.sleeve);
      select('Collar','collar',SHAPES.collar);
      select('Cape','cape',SHAPES.cape);
      select('Boots','boot',SHAPES.boot);
      colors('Fabric','main',fabric); colors('Trim','trim',trim); colors('Bottoms','legs',fabric);
      colors('Lining','accent',trim); colors('Footwear','shoes',hair);
      colors('Cape','scarf',fabric);
    } else {
      select('Headwear','hat',EXTRAS.hat);
      select('Face accessory','face',EXTRAS.face);
      select('Back','back',EXTRAS.back);
      select('Belt','hip',EXTRAS.hip);
      select('Effects','aura',EXTRAS.aura);
      colors('Color','bits',trim);
    }
    const views=document.createElement('div');
    views.className='view-angles';
    for (const [label,angle] of [['Front',0],['Side',90],['Back',180]]) {
      const btn=document.createElement('button');btn.type='button';btn.textContent=choiceFor('view', label, label);
      btn.onclick=()=>{turn=angle;turnControl.value=angle;turnControl.oninput()};
      views.append(btn);
    }
    controls.append(views);
    range('Rotate','turn',-180,180,'°');
    const turnControl=fields.lastChild.querySelector('input');
    controls.append(fields.lastChild);
    sync();fields.scrollTop=0;
  }
  for(const b of tabs)b.onclick=()=>{
    if(tab===b.dataset.tab)return;
    tab=b.dataset.tab;turn=0;inspect=false;render();
  };
  roll.onclick=shuffle.onclick=()=>{
    const any=gender==='any',target=any?(frame()==='male'?'female':'male'):gender;
    chooseBase(true,target);update(randomLook(target,look,any),true);render();
  };
  return {
    open(){edit.click();},
    start(id, saved) {
      if (hero === id && look) { tryOn(id,look); return; }
      gender=saved?.frame && saved?.gender || 'any';
      hero = id; dirty = false; tab = ''; turn = 0;
      const starters=bases.female.includes(id)?styles.slice(0,3):styles.slice(5,8);
      look = cleanLook(id, saved && Object.keys(saved).length ? saved : styleLook(pick(starters)));
      clearHistory();
      tryOn(id,look); render();
    },
    setVisible(show) {if(root.hidden===!show)return;root.hidden=!show;if(!show)dismiss();},
    reset() { cancelAnimationFrame(pending);pending=0;dismiss();inspect=false;hero = null; look = null;clearHistory(); },
    get look() { return look; },
    flush() { if(pending){cancelAnimationFrame(pending); pending=0; if(hero&&look)tryOn(hero,look);} },
    get dirty() { return dirty; },
    get angle() { return turn * Math.PI / 180; },
    get inspection(){return tab==='Body'&&inspect;},
    get editing(){return !!tab;},
    get closeUp() { return tab === 'Face' || tab === 'Hair'; },
  };
}
