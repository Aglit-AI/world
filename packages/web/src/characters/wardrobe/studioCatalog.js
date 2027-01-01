// Outfit recipes contain catalog choices only. No identity, location, arbitrary
// designs, measurements or free text in a shared pattern.
import {SHAPES,HEMS,EXTRAS,COLOURS} from './look.js';
import {PALETTE} from '../../buildings/creator/objects.js';

export const dyes=COLOURS.filter(k=>k!=='hair'&&k!=='eyes');
export const layers={
  cut:['coat','sleeve','lower','legwear','boot','cape','collar','hem','topWeave','weave'],
  color:dyes,extras:['hat','face','back','aura','hip']
};
const options={...SHAPES,hem:HEMS,...EXTRAS,...Object.fromEntries(dyes.map(k=>[k,PALETTE]))};
const keys=Object.values(layers).flat();
const valid=(k,v)=>typeof v==='string'&&Object.hasOwn(options[k],v);
export const clothing=look=>Object.fromEntries(keys.filter(k=>valid(k,look?.[k])).map(k=>[k,look[k]]));
export function pattern(look){
  if(look?.design||!Object.keys(clothing(look)).length)return '';
  return 'AW1:'+keys.map(k=>valid(k,look[k])?look[k]:'').join('.');
}
export function readPattern(code){
  if(typeof code!=='string'||code.length>400||!code.startsWith('AW1:'))return null;
  const values=code.slice(4).split('.');
  if(values.length!==keys.length||!values.some(Boolean)||values.some((v,i)=>v&&!valid(keys[i],v)))return null;
  return Object.fromEntries(keys.flatMap((k,i)=>values[i]?[[k,values[i]]]:[]));
}
export const palettes=[
  ['Night market','Mercado nocturno','indigo mint night ice gold'],
  ['Apricot','Albaricoque','ember butter maroon cream gold'],
  ['Lagoon','Laguna','teal ice pine night lime'],
  ['Orchid','Orquídea','violet blush ink lilac rose'],
  ['Matcha','Matcha','sage cream pine walnut butter'],
  ['Paper moon','Luna de papel','white slate night iron red'],
  ['Sorbet','Sorbete','rose mint cream white sky'],
  ['Aurora','Aurora','night lime indigo teal mint'],
  ['Canyon','Cañón','clay sand walnut ink amber'],
  ['Glacier','Glaciar','sky white indigo ice blue']
].map(([en,es,row])=>{
  const [main,trim,legs,shoes,bits]=row.split(' ');
  return {en,es,look:{main,trim,legs,shoes,bits,scarf:trim,accent:bits}};
});
const recipe=(en,es,p,coat,lower,extra,id='',task='',tarea='')=>({
  en,es,id,task,tarea,look:{...palettes[p].look,coat,lower,boot:'laced',...extra}
});
export const starters=[
  recipe('Moon courier','Correo lunar',0,'bomber','cargo',{hat:'phones',back:'pack',aura:'stars',hip:'charm'}),
  recipe('Petal parade','Desfile floral',6,'haori','pleats',{hat:'blossom',sleeve:'bell',face:'petal',aura:'petals',hem:'midi'}),
  recipe('Fern scout','Explorador',4,'field','tapered',{hat:'leaves',back:'scrolls',hip:'pouch',boot:'tall',topWeave:'check'}),
  recipe('Afterglow','Crepúsculo',1,'denim','wide',{hat:'beret',face:'hoops',aura:'embers',weave:'stripe'}),
  recipe('Cloud racer','Entre nubes',9,'coast','joggers',{hat:'ears',back:'wings',face:'spark',sleeve:'cuff'}),
  recipe('Star reader','Astrónomo',3,'tunic','aline',{face:'halfmoon',hip:'book',cape:'long',hat:'starclip',topWeave:'diamond'})
];
export const trophies=[
  recipe('River of Stars','Río de estrellas',2,'haori','tapered',{hat:'starclip',back:'wings',aura:'fireflies',hip:'charm',topWeave:'diamond'},'river_stars','Restore the field guide with Inés in Tiputini','Restaura la guía con Inés en Tiputini'),
  recipe('Trail blaze','Senda de fuego',1,'bomber','joggers',{hat:'phones',aura:'embers',sleeve:'cuff',weave:'stripe'},'trail_race','Finish the eight trail gates','Cruza las ocho puertas de la carrera'),
  recipe('Sky ribbon','Cinta celeste',9,'coast','wide',{hat:'ribbon',aura:'stars',cape:'short',topWeave:'stripe'},'kite_weaver','Fly a kite through five rings','Vuela la cometa por cinco aros'),
  recipe('Field notes','Notas de campo',4,'field','cargo',{hat:'leaves',back:'scrolls',hip:'book',boot:'tall',collar:'fur'},'puma_pages','Finish the field book in Tiputini','Completa el cuaderno en Tiputini'),
  recipe('Nightfall','Ocaso',7,'alpine','cargo',{hat:'beanie',boot:'snow',collar:'fur',aura:'frost'},'northstar_run','Finish Northstar’s eight gates','Cruza las ocho puertas de Northstar'),
  recipe('Signal keeper','Guía de luces',8,'nordic','tapered',{hat:'alpine',aura:'fireflies',hip:'bell',back:'pack'},'northstar_light','Collect Mira’s three lights','Recoge las tres luces de Mira'),
  recipe('Summit gold','Oro alpino',5,'alpine','wide',{hat:'crown',bits:'gold',trim:'gold',boot:'snow',cape:'short',aura:'stars'},'northstar_gold','Beat 23 s at Northstar','Baja de 23 s en Northstar'),
  recipe('Half court','Media cancha',1,'varsity','joggers',{hat:'flatbrim',face:'hoops',aura:'embers'},'glade_hoops','Score 3 of 5 in Bag → Basketball','Encesta 3 de 5 en Bolsa → Baloncesto'),
  recipe('Net rush','Salto de red',2,'breton','cargo',{hat:'boater',topWeave:'stripe',hip:'charm'},'glade_roundnet','Make 4 contacts in one Spikeball match','Haz 4 toques en una partida de Spikeball'),
  recipe('Sky cutter','Corte celeste',9,'varsity','joggers',{hat:'flatbrim',face:'spark',topWeave:'stripe',boot:'laced',accent:'lime',trim:'sky',back:'wings'},'glade_ultimate','Catch 3 passes in one Ultimate match','Atrapa 3 pases en una partida de Ultimate'),
  recipe('Baseline ace','As de fondo',5,'club','tapered',{hat:'flatbrim',main:'white',legs:'indigo',shoes:'lime',trim:'lime',topWeave:'stripe',face:'rounds'},'glade_tennis','Return 5 shots on a mapped tennis court','Devuelve 5 golpes en una pista de tenis del mapa'),
  recipe('Glade volley','Voleibol del Glade',4,'club','pleats',{main:'white',trim:'pine',hat:'ribbon',legwear:'socks',shoes:'white'},'glade_volley','Return 5 at Glade volleyball','Devuelve 5 en voleibol')
];
export function unlocks(owner,earned,read){
  const get=k=>{try{return JSON.parse(read(owner+k))}catch{return null}};
  earned={...get('.looks.v1'),...earned};
  const snow=get('.northstar.v1')||{};
  return {...earned,
    river_stars:!!(earned.river_stars||earned.puma_pages),
    northstar_run:!!(earned?.northstar_run||snow.best480||snow.best),
    northstar_light:!!earned?.northstar_light||snow.lights===7,
    northstar_gold:!!earned?.northstar_gold||snow.medal===true,
    glade_hoops:!!earned.glade_hoops||Number(get('.sports.glade_hoops'))>=3,
    glade_roundnet:!!earned.glade_roundnet||Number(get('.sports.glade_roundnet'))>=4,
    glade_ultimate:!!earned.glade_ultimate||Number(get('.sports.glade_ultimate'))>=3,
    glade_volley:!!earned.glade_volley||Number(get('.sports.glade_volley'))>=5,
    glade_tennis:!!earned.glade_tennis||Number(get('.sports.glade_tennis'))>=5};
}
export function compose(current,source,groups){
  const out=clothing(current);
  for(const layer of groups)for(const key of layers[layer]){
    delete out[key];if(valid(key,source[key]))out[key]=source[key];
  }
  if(out.cape&&out.back){
    if(groups.includes('cut'))delete out.cape;else if(groups.includes('extras'))delete out.back;
  }
  return out;
}

// Ordinary complete outfits keep the original format. A partial code carries
// a layer mask so missing fields never reset the receiver's other layers.
const groupKeys=Object.keys(layers);
export const includedLayers=(look,groups=groupKeys)=>groupKeys.filter(k=>
  groups.includes(k)&&layers[k].some(key=>valid(key,look?.[key])));
export function outfitCode(look,groups=groupKeys){
  return encodeLayers(look,includedLayers(look,groups));
}
function encodeLayers(look,groups){
  if(look?.design)return '';
  const mask=groupKeys.reduce((bits,k,i)=>groups.includes(k)?bits|(1<<i):bits,0);
  if(mask===7)return pattern(look);
  const subset={};
  for(const k of groupKeys)if(groups.includes(k)){
    for(const key of layers[k])if(valid(key,look?.[key]))subset[key]=look[key];
  }
  const raw=pattern(subset);
  return raw?'AW2:'+mask+':'+raw.slice(4):'';
}
export function decodeOutfit(code){
  if(typeof code!=='string'||code.length>400)return null;
  const partial=/^AW2:([1-6]):/.exec(code);
  const groups=partial?groupKeys.filter((k,i)=>Number(partial[1])&(1<<i)):[...groupKeys];
  const look=readPattern(partial?'AW1:'+code.slice(6):code);
  // Old AW1 and AW2 codes may declare empty layers. Validate their original
  // mask, then offer only layers with at least one actual catalog item.
  if(!look||encodeLayers(look,groups)!==code)return null;
  return {groups:includedLayers(look,groups),look};
}

// Shared outfits never award a prize. A hat-only code should not strip
// the recipient's other accessories when that hat is still locked.
import {critters} from './critters.js';
export function remix(current,source,groups,flags){
  groups=includedLayers(source,groups);
  const prize=groups.includes('extras')&&critters.find(row=>row[1]===source.hat&&!flags[row[0]]);
  if(!prize)return {look:source,groups};
  const look={...source};
  delete look.hat;
  if(!groups.some(g=>layers[g].some(k=>look[k])))return {look,groups:[],prize};
  if(!layers.extras.some(k=>look[k]))groups=groups.filter(g=>g!=='extras');
  else if(current.hat)look.hat=current.hat;
  return {look,groups,prize};
}
