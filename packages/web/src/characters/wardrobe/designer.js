import {shelf} from './studioShelf.js';
import { cityOutfits, topNames } from './tailoring.js';
import { destinationOutfits, collectionPicker } from './collections.js';
import {brandHeader, installMenuStyle, worldBack} from '../../ui/worldMenu.js';
import { t, locale } from '../../i18n.js';
// The title edits a local preview. Opening a journey commits its final look.
import { PALETTE } from '../../buildings/creator/objects.js';
import { MIN_STATURE, MAX_STATURE, BEARDS, DETAILS, FRINGES, EXTRAS, SKIN, FACES, SHAPES, SETS, HEMS, wearsSkirt, cleanLook, features, lookKey } from './look.js';
import { humanDetail, setHumanDetail } from '../human.js';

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
// Share the editor's slider presets with both Random buttons. The last
// entry in each row is the relative frequency before excluding repeats.
const eyeShapes=[
  ['natural','Natural',100,100,100,41],['round','Round',110,100,114,32],
  ['almond','Almond',102,107,87,11],['lifted','Upturned',100,117,97,4],
  ['relaxed','Relaxed',98,94,88,12]
];
const irisWeights={walnut:32,amber:18,pine:12,teal:7,blue:14,indigo:4,violet:3,slate:9,rose:1};
const irises=Object.keys(irisWeights);
function randomEyes(previous){
  // Exclude near matches to a custom slider setting as well as exact presets.
  const choices=eyeShapes.filter(([,,size,tilt,open])=>
    !previous || Math.hypot(size-(previous.eyeSize||100),tilt-(previous.eyeTilt||100),open-(previous.eyeOpen||100))>=10);
  const [,,eyeSize,eyeTilt,eyeOpen]=pick(choices.flatMap(row=>Array(row[5]).fill(row)));
  const eyes=pick(irises.flatMap(id=>Array(id===previous?.eyes?0:irisWeights[id]).fill(id)));
  return {eyes,eyeSize,eyeTilt,eyeOpen,eyeSpace:measurement(100,4,93,107),
    // Keep the resting expression open even with a narrow or lifted eye.
    brow:measurement(105,2,102,109),browSlope:measurement(115,2,112,118),
    smile:measurement(108,2,105,112)};
}
const fabric = ['ink','indigo','teal','pine','maroon','clay','rose','lilac','cream'];
const trim = ['night','walnut','gold','sand','butter','cream','ice','mint','rose'];
const bases={male:['sorrel','tock'],female:['niv','maren']};
export const startingHero=()=>pick(bases.male);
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
  look.cheeks=100+offset(5);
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
// Use the same complete outfits in the picker and the opening preview.
const daily=[
  [t('designer.daily.hoodie','Hoodie and slim trousers'),{coat:'coast',lower:'tapered',main:'slate',legs:'night',trim:'white',accent:'cream',boot:'laced',shoes:'white'}],
  [t('designer.daily.pullover','Pullover and wide trousers'),{coat:'studio',lower:'wide',main:'cream',legs:'indigo',trim:'sand',accent:'walnut',boot:'laced',shoes:'walnut'}],
  [t('designer.daily.shirt','Shirt and khakis'),{coat:'fieldday',lower:'tapered',main:'sky',legs:'sand',trim:'white',accent:'indigo',boot:'laced',shoes:'walnut'}],
  [t('designer.daily.jacket','Jacket and blue trousers'),{coat:'bay',lower:'wide',main:'pine',legs:'indigo',trim:'cream',accent:'sand',boot:'laced',shoes:'cream'}],
  [t('designer.daily.blazer','Blazer and grey trousers'),{coat:'blazer',lower:'tapered',main:'night',legs:'slate',trim:'ice',accent:'white',boot:'laced',shoes:'ink'}],
  [t('designer.daily.knit','Knit and plaid skirt'),{coat:'dawn',lower:'pleats',hem:'knee',weave:'check',main:'cream',legs:'maroon',trim:'walnut',accent:'sand',boot:'laced',shoes:'walnut'}],
  [t('designer.daily.coat','Long coat and boots'),{coat:'long',lower:'pleats',hem:'midi',legwear:'tights',main:'sand',legs:'ink',trim:'walnut',accent:'cream',boot:'tall',shoes:'ink'}],
  [t('designer.daily.campus','Letter jacket and skirt'),{coat:'varsity',lower:'pleats',hem:'knee',main:'indigo',legs:'slate',trim:'cream',accent:'gold',boot:'laced',shoes:'white'}],
];
let wardrobe;
// Sample a bounded bell curve in slider units. Exclude near repeats without
// clamping outliers onto the endpoints or retrying an unpredictable number of times.
function measurement(center,spread,min,max,last,gap){
  const weights=[];
  let total=0;
  for(let value=min;value<=max;value++){
    if(last!=null && Math.abs(value-last)<gap)continue;
    total+=Math.exp(-.5*((value-center)/spread)**2);
    weights.push([value,total]);
  }
  const draw=Math.random()*total;
  return weights.find(([,limit])=>draw<limit)[0];
}
// Prefer matching cuts and palettes without limiting the wardrobe to presets.
const neutral=new Set(['cream','white','night','ink','slate','iron','sand','walnut']);
const patterned=new Set(['nordic','breton','andean','happi']);
const outerwear=new Set(['long','field','denim','bomber','bay','haori','alpine']);
const allBottoms=Object.keys(SHAPES.lower);
const skirts=allBottoms.filter(id=>wearsSkirt(id));
const trousers=allBottoms.filter(id=>!wearsSkirt(id));
const randomPart=options=>pick(Object.keys(options));
const brightness=id=>{
  const hex=PALETTE[id].slice(1);
  return (.213*parseInt(hex.slice(0,2),16)+.715*parseInt(hex.slice(2,4),16)+.072*parseInt(hex.slice(4),16))/255;
};
// Style preferences only affect shuffle. Every garment stays available in Edit.
const preferences={
  male:['guayabera','tang','alpine','denim','bomber','cove','fieldday','varsity','field','guard'],
  female:['jeogori','andean','cardigan','grove','dawn','club','sailor','robe']
};
const sharedTops=Object.keys(SHAPES.coat).filter(id=>!preferences.male.includes(id)&&!preferences.female.includes(id));
function nextTop(gender,last){
  const other=gender==='male'?'female':'male';
  const roll=Math.random();
  const group=roll<.60?gender:roll<.93?'shared':other;
  return deal('tops-'+group,preferences[group]||sharedTops,last);
}
function outfitWeight(set,source,gender){
  const {coat,lower,main,legs,trim,weave}=set;
  const skirt=skirts.includes(lower);
  const roomy=lower==='wide'||lower==='cargo'||lower==='tiers';
  let score=0;
  if(lower===source.lower)score+=1.2;
  if(gender==='male'){
    if(['tapered','cargo','wide'].includes(lower))score+=.82;
    if(set.sleeve==='puff'||set.collar==='ruffle')score-=2.6;
    if(['ribbon','blossom','starclip','pins'].includes(set.hat))score-=1.8;
  }else{
    if(skirt&&preferences.female.includes(coat))score+=1.45;
    if(lower==='flareleg'||lower==='wide')score+=.48;
    if(set.sleeve==='puff'&&skirt)score+=.46;
  }
  if(main===source.main && trim===source.trim)score+=.9;
  if(neutral.has(main)||neutral.has(legs)||trim===legs)score+=1.5;
  else if(legs!==source.legs||main!==source.main)score-=1.5;
  if(set.boot==='tall' && roomy)score-=1.8;
  const contrast=Math.abs(brightness(main)-brightness(trim));
  if(contrast>.12 && contrast<.48)score+=1.1;
  if(contrast>.55 && (set.topWeave||weave||patterned.has(coat)))score-=1.35;
  if(set.topWeave && ['tang','denim','guayabera','alpine','jeogori','club','blazer'].includes(coat))score-=2.4;
  if(weave && !skirt && !neutral.has(legs))score-=1.65;
  if(Math.abs(brightness(main)-brightness(legs))>.18)score+=.8;
  if(patterned.has(coat)&&weave)score-=2.6;
  if(roomy && (set.sleeve==='bell'||coat==='long'))score-=1.3;
  if((lower==='joggers'||lower==='cargo')&&!['bomber','denim','coast','field','studio','bay','varsity'].includes(coat))score-=2;
  if(outerwear.has(coat)&&skirt&&set.hem==='maxi')score-=1;
  if(weave&&trim===legs)score-=2;
  if(set.boot==='snow'&&coat!=='puffer'&&coat!=='nordic'&&set.collar!=='fur')score-=1.8;
  if(set.cape&&set.collar)score-=1;
  if(set.cape && !source.cape && ['cove','fieldday','denim','guayabera','cardigan','bomber'].includes(coat))score-=3;
  if(set.hat && set.hat!==source.hat && !['beret','cap','flatbrim','pins','ribbon'].includes(set.hat))score-=1.6;
  if(set.hat && set.hat!==source.hat && set.hat==='bearskin' && coat!=='guard')score-=3;
  if(set.hat===source.hat && set.hat)score+=.65;
  return Math.exp(score);
}
function randomOutfit(gender,previous){
  const everyday=daily.map(([,set])=>set);
  const palettes=wardrobe??=[...everyday,...cityOutfits.map(([,set])=>set),...SETS.map(([,set])=>set),...destinationOutfits()];
  const coat=nextTop(gender,previous?.coat);
  const matching=palettes.filter(set=>set.coat===coat);
  const signature=cityOutfits.find(([,set])=>set.coat===coat)?.[1];
  const source=signature && Math.random()<.65?signature:matching.length?pick(matching):{...pick(everyday),coat};
  // Preserve complete ensembles on some rolls. Never import preset faces or hair.
  const keepSet=gender==='female'||(!skirts.includes(source.lower)&&source.sleeve!=='puff'&&source.collar!=='ruffle');
  if(source.lower && keepSet && Math.random()<.32){
    const {hair,eyes,cut,fringe,...ensemble}=source;
    return ensemble;
  }
  const options=[];
  let total=0;
  // Draw the garment first, then weight ways to style it. More colorways
  // for one city must not crowd other garment designs out of the rotation.
  for(let i=0;i<18;i++){
    // Mix silhouettes freely but usually carry the chosen palette through
    // the shoes, accessories and lower garment as one coordinated set.
    const palette=Math.random()<.72?source:pick(palettes);
    const keepLower=source.lower && (gender==='female'||!skirts.includes(source.lower)) && Math.random()<.29;
    const lower=keepLower?source.lower:pick(gender==='female'&&Math.random()<.48?skirts:trousers);
    const skirt=skirts.includes(lower);
    const legs=Math.random()<.68?palette.legs:Math.random()<.85?pick([...neutral]):pick(fabric);
    const boot=Math.random()<.15?randomPart(SHAPES.boot):
      source.boot&&Math.random()<.5?source.boot:skirt&&Math.random()<.4?'tall':'laced';
    const shoes=boot!=='tall' && palette.shoes && Math.random()<.74?palette.shoes:
      pick(boot==='tall'?['ink','walnut']:['white','walnut','cream','ink']);
    const set={coat:source.coat,main:palette.main,trim:palette.trim,accent:palette.accent||palette.trim,
      scarf:palette.scarf||palette.trim,lower,legs,boot,shoes};
    for(const [key,chance] of [['sleeve',.17],['collar',.09],['cape',.06]]){
      if(Math.random()<chance)set[key]=randomPart(SHAPES[key]);
      else if(source[key]&&Math.random()<.72)set[key]=source[key];
    }
    if(skirt){
      set.hem=lower===source.lower&&source.hem?source.hem:pick(['knee','midi',...Object.keys(HEMS)]);
      set.legwear=source.legwear||randomPart(SHAPES.legwear);
    }
    if(Math.random()<.24)set.weave=source.weave||randomPart(SHAPES.weave);
    else if(!patterned.has(coat)&&coat!=='guard'&&Math.random()<.21)set.topWeave=randomPart(SHAPES.topWeave);
    if(Math.random()<.38){
      const slots=Object.keys(EXTRAS).filter(slot=>!set.cape||slot!=='back');
      const paired=slots.filter(slot=>source[slot]);
      const slot=paired.length&&Math.random()<.7?pick(paired):pick(slots);
      set[slot]=source[slot]||randomPart(EXTRAS[slot]);
      set.bits=palette.bits||set.trim;
    }
    total+=outfitWeight(set,source,gender);
    options.push([set,total]);
  }
  const draw=Math.random()*total;
  return options.find(([,limit])=>draw<limit)[0];
}
function randomLook(gender,previous) {
  const pool=styles.filter(s=>s[1]===gender);
  const base=styleLook(deal('base'+gender,pool),true);
  base.stature=measurement(base.stature||100,5,90,114,previous && (previous.stature||100),5);
  base.build=measurement(99,5.5,87,114,previous && (previous.build||100),3);
  // Build already scales the entire body. Keep local tailoring subtle.
  const fullness=base.build-100;
  const fit=factor=>Math.round(100+factor*fullness+3*(Math.random()-Math.random()));
  base.waist=fit(.32);
  base.hips=fit(.18);
  base.chest=fit(.2);
  base.shoulders=fit(.15);
  const {cut,fringe}=base;
  const hair=pick(['ink','walnut','oak','walnut','sand','ink']);
  const outfit=randomOutfit(gender,previous);
  return {...features(base),hair,cut,fringe,...outfit,...randomEyes(previous)};
}

export const gladeClub=()=>({...styleLook(styles[0]),gender:'any'});
export function designer(parent, changeBase, tryOn, mirror=false, onBack=null, profileFields=null, earned=()=>({}), closetOwner=null) {
  let gender='male', inspect=false, pending=0;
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
    male:'M15 14a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0M13.4 10.1 21 2.5M15 2.5h6v6',
    female:'M18 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 14v8m-4-4h8',
    any:'M12 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M7.5 16.5V22m-3-2.8h6M18 10a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M16.7 6.8 21.5 2m-4.5 0h4.5v4.5',
    Profile:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-2a8 6 0 0 1 16 0v2Z',
    Eyes:'M2 12Q12 -2 22 12Q12 26 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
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
  const picker=element(launch,'label','look-mode');
  picker.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path/></svg>';
  const symbol=picker.querySelector('path');
  const modes=element(picker,'select','');
  modes.setAttribute('aria-label',t('designer.message.gender','Gender'));
  function selectMode(id){
    const target=id==='any'?frame():id;
    gender=id;
    if(target!==frame()){
      chooseBase(false,target);
      update(randomLook(target,look),true);
    }else update({frame:target});
    render();
  }
  for(const [id,glyph] of [['male','♂'],['female','♀'],['any','⚤']]){
    const label=id==='any'?t('designer.mixed','Mixed'):choiceFor('gender',id,cap(id));
    modes.add(new Option(glyph+' '+label,id));
  }
  modes.onchange=()=>selectMode(modes.value);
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
  const tabs=[...(profileFields ? ['Profile'] : []),'Face','Eyes','Body','Hair','Outfit','Accessories'].map(name=>{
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
    tab=profileFields ? 'Profile' : 'Outfit';render();back.focus({preventScroll:true});
  };
  back.onclick=()=>onBack ? onBack() : dismiss(true);
  window.addEventListener('keydown',e=>{
    if(!tab||root.hidden||e.target?.closest?.('dialog,input,select'))return;
    if(e.key==='Escape') { if(onBack)onBack();else dismiss(true); }
    else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z') {
      if(e.shiftKey)redo.click();else undo.click();
    }else return;
    e.preventDefault();e.stopPropagation();
  },true);
  function update(change, replace = false, source = null, fullSet = false) {
    // A packed design owns its clothes, hair and eye colors. Keep the
    // design when editing measurements and require a deliberate outfit switch.
    const base = replace ? {} : look;
    if(!replace && look.design){
      const merged=features({...look,...change});
      if(Object.keys(change).some(k=>!(k in merged)&&!(k in features(look)))){
        sync();
        designHint.hidden=false;
        designHint.scrollIntoView({block:'nearest'});
        return;
      }
    }
    // A full set carries its own editor mode. Layer edits keep the current one.
    // Keep the hero ID unchanged so the active journey and rig remain intact.
    look = cleanLook(hero, fullSet ? change : { ...base, ...change, gender });
    if(fullSet)gender=look.gender||look.frame||(bases.female.includes(hero)?'female':'male');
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
    for (const [id, label] of Object.entries(options)) control.add(new Option(choiceFor(key==='topWeave'?'weave':key, id, label), id));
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
    if(key!=='turn')input.refreshValue=()=>{input.value=look[key]||100;show()};
    row(title).append(input,value); show();
  }
  const designHint=document.createElement('p');
  designHint.hidden=true;
  designHint.setAttribute('role','status');
  designHint.textContent=locale.startsWith('es')?'Este diseño es de una sola pieza. Elige un conjunto en Ropa para editar prendas.':'This design is one piece. Choose a starter in Outfit to edit individual items.';
  const closet={closetOwner,page:0,mix:{cut:true,color:true,extras:true}};
  let syncShelf,syncCollection;
  function sync() {
    designHint.hidden=true;
    for(const input of fields.querySelectorAll('input[data-range]'))input.refreshValue?.();
    syncShelf?.();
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
    syncShelf=syncCollection=null;
    fields.replaceChildren();controls.replaceChildren();
    fields.scrollTop = 0;
    modes.value=gender;
    modes.title=modes.selectedOptions[0]?.text||'';
    symbol.setAttribute('d',icons[gender]);
    launch.hidden=!!tab;back.hidden=deck.hidden=!tab;
    title.querySelector('.title-card').inert=!!tab;
    root.classList.toggle('editing',!!tab);
    heading.textContent=tab ? labelFor(tab) : '';
    for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
    if (!tab) return;
    fields.append(designHint);
    if (tab === 'Profile') fields.append(profileFields());
    else if (tab === 'Face') {
      select('Face shape', 'jaw', Object.fromEntries(Object.keys(FACES).map(k => [k,cap(k)])));
      colors('Skin', 'skin', Object.keys(SKIN), SKIN);
      select('Complexion','detail',DETAILS);
      range('Jaw width','jawWidth',80,120,'%');
      range('Cheekbones','cheeks',80,120,'%');
      range('Chin length','chin',80,120,'%');
      for(const [name,key] of [['Nose','nose'],['Mouth','mouth'],['Smile','smile']])range(name,key,80,120,'%');
      select('Facial hair','beard',BEARDS);
    } else if (tab === 'Eyes') {
      const shapes=eyeShapes;
      const label=fieldFor('eyeShape','Eye shape');
      const shape=element(row(label),'select','');
      shape.setAttribute('aria-label',label);
      shape.add(new Option(choiceFor('eyeShape','custom','Custom'),''));
      shape.options[0].disabled=true;
      for(const [id,name] of shapes)shape.add(new Option(choiceFor('eyeShape',id,name),id));
      function showShape(){
        shape.value=shapes.find(([, ,size,tilt,open])=>size===(look.eyeSize||100)&&
          tilt===(look.eyeTilt||100)&&open===(look.eyeOpen||100))?.[0]||'';
      }
      shape.onchange=()=>{
        const [,,eyeSize,eyeTilt,eyeOpen]=shapes.find(([id])=>id===shape.value);
        update({eyeSize,eyeTilt,eyeOpen});render();
        fields.querySelector('select').focus({preventScroll:true});
      };
      showShape();
      colors('Eyes','eyes',irises);
      for(const [name,key] of [['Eye size','eyeSize'],['Eye spacing','eyeSpace'],['Eye tilt','eyeTilt'],['Lid height','eyeOpen'],['Brow height','brow']]){
        range(name,key,80,120,'%');
        fields.lastChild.querySelector('input').addEventListener('input',showShape);
      }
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
      syncShelf=shelf(fields,hero,()=>look,(next,fullSet)=>update(next,true,null,fullSet),earned(),closet);
      const advanced=document.createElement('details');advanced.className='set-advanced';
      const more=element(advanced,'summary','');
      more.textContent=locale.startsWith('es')?'Sastrería y colecciones regionales':'Tailoring and regional collections';
      fields.append(advanced);
      const outfits = document.createElement('select');
      outfits.setAttribute('aria-label',labelFor('Outfit'));
      outfits.add(new Option(t('designer.message.chooseSet', 'Choose a set…'),''));
      const regional=cityOutfits.map(([city,set])=>[choiceFor('coat',set.coat,topNames[set.coat]),set]);
      const choices=[...regional,...daily,...SETS.map(([name,set])=>[presetLabel(name),set])];
      choices.forEach(([name],i) => outfits.add(new Option(name,i)));
      outfits.onchange = () => {
        if (!outfits.value) return;
        const {hair,cut,eyes,fringe} = look;
        update({ ...choices[+outfits.value][1], ...features(look), hair,cut,eyes,fringe },true);
        outfits.value = '';
      };
      row(labelFor('Outfit')).append(outfits);
      syncCollection=collectionPicker(row, set=>{
        const {hair,cut,eyes,fringe}=look;
        update({...set,...features(look),hair,cut,eyes,fringe},true);
      });
      select('Top','coat',SHAPES.coat);
      select('Top pattern','topWeave',SHAPES.topWeave);
      select('Bottoms','lower',SHAPES.lower);
      select('Bottom pattern','weave',SHAPES.weave);
      select('Skirt length','hem',HEMS);
      range('Skirt width','flare',80,120,'%');
      select('Legwear','legwear',SHAPES.legwear);
      select('Sleeves','sleeve',SHAPES.sleeve);
      select('Collar','collar',SHAPES.collar);
      select('Cape','cape',SHAPES.cape);
      select('Boots','boot',SHAPES.boot);
      colors('Fabric','main',fabric); colors('Trim','trim',trim); colors('Bottoms','legs',fabric);
      colors('Lining','accent',trim); colors('Footwear','shoes',hair);
      colors('Cape','scarf',fabric);
      while(advanced.nextSibling)advanced.append(advanced.nextSibling);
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
    const target=gender==='any'?(frame()==='male'?'female':'male'):gender;
    chooseBase(true,target);update(randomLook(target,look),true);render();
  };
  return {
    open(){edit.click();},
    start(id, saved, initialMode) {
      if (hero === id && look) { tryOn(id,look); return; }
      hero = id; dirty = false; tab = ''; turn = 0;
      const target=bases.female.includes(id)?'female':'male';
      const existing=saved && Object.keys(saved).length;
      look=cleanLook(id,existing?saved:{...randomLook(target),gender:target});
      gender=initialMode||look.gender||look.frame||target;
      clearHistory();
      tryOn(id,look); render();
    },
    setVisible(show) {if(root.hidden===!show)return;root.hidden=!show;if(!show)dismiss();},
    reset() { cancelAnimationFrame(pending);pending=0;dismiss();inspect=false;hero = null; look = null;clearHistory(); },
    get look() { return look; },
    flush() { if(pending){cancelAnimationFrame(pending); pending=0; if(hero&&look)tryOn(hero,look);} },
    get dirty() { return dirty; },
    get angle() { return turn * Math.PI / 180; },
    get bootDetail(){return tab==='Outfit' && closet.page===0 && closet.slot==='boot';},
    get inspection(){return tab==='Body'&&inspect;},
    get editing(){return !!tab;},
    get closeUp() { return tab === 'Face' || tab === 'Eyes' || tab === 'Hair'; },
  };
}
