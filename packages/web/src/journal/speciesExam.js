// Keep compact facts with the first sighting. Never save translated prose,
// whole catalogue pages, photos or meshes in a journey.
import {G,on} from '../core.js';
import {DIALOGUES,ITEMS} from '../worlds/dwamptopia/content/data.js';
import {t,number} from '../i18n.js';
import {plantFacts} from './plantFacts.js';
import {plantGuide} from './plantNotes.js';
import {creatureGuide} from './creatureGuide.js';

const text=v=>typeof v==='string'?v.trim().slice(0,100):'';
export function sightingFacts(row,depth){
  const facts={};
  const family=text(row?.[6]),group=text(row?.[7])||text(row?.[5]);
  if(family)facts.family=family;
  if(group)facts.group=group;
  if(Number.isFinite(depth))facts.depth=Math.max(0,Math.round(depth*10)/10);
  const sample=row?.life?.depth;
  if(sample?.length===3&&sample.every(Number.isFinite)&&sample[0]>=5)facts.sample=sample.slice();
  if(row?.life?.shape)facts.shape=text(row.life.shape);
  return Object.keys(facts).length?{facts}:{};
}

// Visual cues describe the shared group illustration. Species-specific
// accounts from the field guides take precedence.
function fieldMark(shape){
  switch(shape){
    case 'crab':case 'hermit':return t('exam.claws','Look closely at the front pair of legs. They end in claws that help handle food.');
    case 'brittle':return t('exam.brittle','Five slender arms radiate from a distinct central disc. A brittle star moves by bending its arms.');
    case 'bivalve':case 'mussel':return t('exam.shell','A hinge joins the two halves of the shell. The soft body lies between them.');
    case 'snail':return t('exam.snail','Look for the spiral of the shell and the broad muscular foot beneath it.');
    case 'isopod':case 'amphipod':return t('exam.segments','Look along the back for separate segments and follow the rows of jointed legs beneath them.');
    case 'ray':return t('exam.ray','Its broad, winglike fins extend from either side of the head. The gill openings are underneath.');
    case 'turtle':return t('exam.turtle','Watch the long front flippers sweep through the water. Sea turtles must return to the surface for air.');
    case 'kelp':case 'lettuce':case 'grass':return t('exam.blades','Follow the blades down to the seabed. Their flexible shape lets them bend with the moving water.');
    case 'colony':return t('exam.colony','What looks like one branching structure is a colony of tiny animals living together.');
    case 'tunicate':return t('exam.tunicate','Look for two openings. Water enters through one siphon and leaves through the other as the animal filters food.');
    case 'fish':case 'school':return t('exam.fins','Watch the tail sweep from side to side and the smaller paired fins adjust its direction.');
    default:return '';
  }
}

export function speciesGuide(entry){
  const plant=entry.kind==='plant',facts=entry.facts||{};
  const guide=plant?plantGuide(entry.id):creatureGuide(entry);
  const scientific=guide.scientific||entry.taxon||'';
  const family=text(facts.family),group=text(facts.group);
  const mark=fieldMark(facts.shape);
  const identity=family?t('exam.family','{species} belongs to the family {family}.',{species:scientific||entry.name,family}):
    group?t('exam.group','{species} is classified in {group}.',{species:scientific||entry.name,group}):'';
  const sample=facts.sample;
  const range=Array.isArray(sample)&&sample.length===3&&sample.every(Number.isFinite)?
    t('exam.range','The middle 90% of {count} reported depths fall between {low} and {high} m.',{count:sample[0],low:sample[1],high:sample[2]}):'';
  const item=plant&&!guide.description&&Object.values(ITEMS).find(it=>it.name===entry.id);
  const description=(plant&&mark&&!guide.marineId?mark:guide.description)||mark||item?.desc||entry.note||identity;
  const depth=Number.isFinite(facts.depth)?number(facts.depth)+' m':'';
  const details=plant?plantFacts(entry.id,scientific,family):[];
  return {...guide,scientific,description,family,range,depth,details};
}

// Use the artwork dialogue so the existing advance, dismiss, and touch
// behavior applies. Opening this panel does not award a discovery.
export function examine(entry){
  if(G.mode!=='play'||G.dialogue.active||!G.sys.quests?.startDialogue)return false;
  const g=entry.guide||speciesGuide(entry);
  const title=entry.name;
  const name=g.scientific&&g.scientific!==title&&!(g.description||'').startsWith(g.scientific)?g.scientific:'';
  const details=g.details;
  const body=details?.length?details[Math.floor(Math.random()*details.length)]:g.description||g.habitat||t('exam.observed','You spotted {name} at {place}.',{name:title,place:entry.place||t('exam.here','this location')});
  const lines=[[title,[name,body].filter(Boolean).join(' — ')]];
  if(g.range)lines.push([title,g.range]);
  DIALOGUES.world_species={lines};
  const opened=G.sys.quests.startDialogue('world_species');
  if(opened&&(entry.kind==='animal'||entry.kind==='bird'||entry.kind==='fish'))closeUp(entry);
  return opened;
}

// Keep the player's camera and position intact. A fitted model remains
// inspectable even if a small or flying subject leaves while reading.
function closeUp(entry){
  const box=document.querySelector('#ui-root .L-dialogue > .dlg');
  if(!box||!entry.id)return;
  const stage=document.createElement('div');
  stage.className='animal-stage examine-animal';
  const host=box.parentElement;
  let view,closed=false;
  function fit(){
    const available=box.getBoundingClientRect().top-host.getBoundingClientRect().top;
    const height=Math.min(540,available-56,host.clientWidth*.72);
    stage.style.height=Math.max(0,height)+'px';
    stage.style.top=Math.max(0,(available-height-24)/2)+'px';
  }
  const observer=new ResizeObserver(fit);
  const unsubscribe=on('dialogue:close',release);
  function release(){
    if(closed)return;
    closed=true;
    unsubscribe();
    observer.disconnect();
    view?.dispose();
    stage.remove();
  }
  import('./creatureView.js').then(({creatureView})=>{
    if(closed)return;
    host.append(stage);
    fit();
    observer.observe(host);
    observer.observe(box);
    view=creatureView(stage,{...entry,...entry.model,taxon:entry.taxon||entry.row?.[1],closeUp:true},release);
  }).catch(error=>{
    release();
    console.warn('Animal close-up unavailable',error);
  });
}

