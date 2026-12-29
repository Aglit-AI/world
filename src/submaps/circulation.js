// View adapters only. Keep the saved plans immutable. Locations in plan metres.
// The Doe spiral and split stair use gardner.js and doeReadingRoom.js.
// The elevator bank is schematic, from the public Main Stacks A–D floor plans.
// https://www.lib.berkeley.edu/sites/default/files/stacks-allfloors.pdf
// Keep passage geometry and names of actual destinations, e.g. Reference Hall.
export function isGenericHall(p){
  if(p.landmark===true)return false;
  const name=typeof p.name==='string'?p.name.trim():Number.isFinite(p.name)?String(p.name):'';
  if(!name)return ['passage','hallway','corridor'].includes(p.kind);
  return /^(?:(?:main|central|side|upper|lower|north|south|east|west|public|entry|long|connecting|ground floor|[FB]\d+)\s+)*(?:hallway|hall|corridor|passage|passageway)(?:\s+\d+)?$/i.test(name)
    || (p.kind==='passage'&&/^(?:east\s*↔\s*west|north\s*↔\s*south)$/i.test(name));
}
const cache=new WeakMap();
export function floorDetails(f){
  if(cache.has(f))return cache.get(f);
  const doe=f.building==='cal-doe-main'&&f.rooms.some(r=>r.name==='Morrison Library'&&r.x===-30&&r.w===26);
  const features=(f.features||[]).filter(p=>!isGenericHall(p));
  const add=(kind,name,x,z,planOnly=true)=> {
    if(!features.some(p=>p.kind===kind))features.push({kind,name,x,z,planOnly,to:[],estimated:true});
  };
  let furniture=f.furniture||[];
  if(doe){
    // Reuse the fitted lounge only while the room still matches its authored frame.
    if(f.id==='1'&&!f.furniture?.some(([x,,w])=>x<0&&w<3)){
      furniture=furniture.filter(([x])=>x>=0);
      for(const x of [-10,-19,-26])furniture.push([x-1.4,9,1.22,1.16],[x+1.4,9,1.22,1.16],[x,11,2.2,1.14],[x,13.24,2.9,1.16]);
      for(let j=0;j<8;j++)furniture.push([-5.75-3.18*j,18.77,3.16,.78]);
      furniture.push([-15.29,18.05,2.72,.38]);
    }
  }
  if(!f.building&&f.doors?.length===1)add('exit','',f.doors[0][0],f.doors[0][1],false);
  const connectors=features.filter(p=>['stairs','lift','exit','restroom','emergency'].includes(p.kind));
  // Generated floor bands are scanlines, not walls. The mounted solids
  // already supply the perimeter, courtyard edges and suite partitions.
  const footprints=f.footprints||[];
  const generated=f.mapOrigin==='generated-collision';
  const partitions=generated&&footprints.some(p=>p.kind==='partition');
  // Explicitly continuous halls draw their real partitions over the joined fill.
  const bands=generated&&!partitions&&(f.building==='mounted-visit'||f.hallBands===true);
  const continuous=f.continuousHall===true&&!generated&&f.rooms.every(r=>!r.visitRings);
  const underlay=(bands||continuous)
    &&f.rooms.length>1&&f.rooms.every(r=>r.kind==='hall'&&!r.planOnly);
  const result={features,connectors,furniture,traced:partitions||underlay,underlay};cache.set(f,result);return result;
}
// Display-only numbering. Preserve source IDs for routing and signage.
// Keep source confidence on the record, outside the wayfinding text.
// HUD and atlas also show non-plan text. Leave ordinary names untouched.
export function worldLabel(value){
  return typeof value==='string'&&/\bestimated\b/i.test(value)?mapLabel(value):value;
}
// Arrival banners and passport cards only. Preserve original discovery
// and search keys. A bare address may be the only name of a destination.
const streetPart=/^(?:500 Howard|1515 Third|\d+[a-z]?(?:[-–]\d+)?\s+.+\s+(?:st(?:reet)?|ave(?:nue)?|rd|road|blvd|boulevard|dr(?:ive)?|ln|lane|way|pl(?:ace)?|ct|court|pkwy|parkway|hwy|highway|ter(?:race)?|sq(?:uare)?)\.?(?:\s+[NSWE]{1,2})?)$/i;
export function visitLabel(value,detail=false){
  const text=worldLabel(value);
  if(typeof text!=='string'||!/\d/.test(text))return text;
  const parts=text.split('·').map(s=>s.trim());
  const kept=parts.filter((s,i)=>(!detail&&i===0)||!streetPart.test(s));
  return kept.length===parts.length?text:kept.join(' · ');
}
export function mapLabel(value){
 return String(value??'').split('·').map(part=>part.trim()
  .replace(/^(?:estimated (?:layout|excerpt|public area|gallery route|lobby)|plano estimado|recorrido parcial estimado|collision geometry only)$/i,'')
  .replace(/(?:\s+[-–—:|]\s*)?(?:\(\s*estimated\s*\)|\[\s*estimated\s*\]|\bestimated\b)\s*$/i,'')
  .replace(/\bestimated\b\s*(?:[:–—|]\s*|-\s+)?/gi,'').trim()
  .replace(/^floor(?=\s+\d)/i,'Floor')
  .replace(/^(floor|level|piso|planta)\s+([A-Z]?\d+)\s*(?:of|de|\/)\s*\d+$/i,'$1 $2'))
  .filter(Boolean).join(' · ');
}
// A floor selector can show G while a place banner needs a destination.
// Preserve named rooms, including Gallery G, Room 101 and Main Stacks · Level A · East.
export function placeLabel(value,site){
  const text=mapLabel(value);
  if(!text)return '';
  const cut=text.lastIndexOf(' · '),tail=cut<0?text:text.slice(cut+3);
  const ground=/^(?:G|GF|ground (?:floor|level))$/i.test(tail);
  const level=/^(?:level|floor)\s+(?:[a-z]|-?\d+|[bf]\d+)$/i.test(tail);
  const code=/^(?:[a-z]|-?\d+|[bf]\d+|\d+f)$/i.test(tail);
  if(!ground&&!level&&!(code&&site))return text;
  if(!ground&&!level){
    const f=site.plans?.find(p=>p.id===site.id);
    if(![site.id,f?.levelLabel,f?.floorLabel].some(v=>mapLabel(v).toLowerCase()===tail.toLowerCase()))return text;
  }
  return cut<0?'':text.slice(0,cut);
}
// Only for mounted indoor displays. A dotted venue or city is not by
// itself evidence of a room. Keep the full site record for reporting.
export function indoorTitle(site,level=site.id){
  const name=placeLabel(site.name,site),room=placeLabel(site.room,site);
  const cut=name.lastIndexOf(' · '),suffix=cut<0?'':name.slice(cut+3);
  const floor=site.plans?.find(f=>f.id===site.id);
  const specific=suffix&&(
    /^(?:(?:east|west|north|south|lower|upper|central|main|public)\s+)*(?:bowl|foyer|lobby|gallery|atrium|concourse|auditorium|reading room|aisle|vestibule|exhibition hall)$/i.test(suffix)||
    floor?.rooms?.some(r=>!r.planOnly&&r.name&&mapLabel(r.name)===suffix));
  const host=specific?name.slice(0,cut):name;
  if(level!==site.id)return host;
  const usable=s=>s&&s!==host&&s!==name&&!isGenericHall({name:s})&&
    !/^(?:room|indoor|interior|inside|public area|unknown|unnamed|floor plan|(?:floor|level)\s*[-\w]+|stairs?|lift|elevator)$/i.test(s);
  const local=host&&room.startsWith(host+' · ')?room.slice(host.length+3):room;
  if(usable(local))return local;
  return specific&&usable(suffix)?suffix:host;
}
export function floorName(f){
  const posted=f.floorLabel||f.levelLabel;
  const label=typeof posted==='string'&&mapLabel(posted);
  if(label)return label;
  const id=String(f.id).trim();
  if(f.building==='cal-doe-main'&&/^[BCD]$/.test(id))return 'B'+(id.charCodeAt(0)-65);
  if(/^-[1-9]\d*$/.test(id))return 'B'+id.slice(1);
  if(/^[1-9]\d*$/.test(id))return 'Floor '+id;
  if(/^(?:B|F)\d+$/i.test(id))return id.toUpperCase();
  if(/^\d+F$/i.test(id))return 'F'+id.slice(0,-1);
  return id==='0'?'G':mapLabel(id);
}
export function directions(f,c,plans){
  return (c.to||[]).map(id=>plans.find(p=>p.id===id)).filter(Boolean)
    .map(p=>((p.floorOrder??p.y)>(f.floorOrder??f.y)?'↑':'↓')+floorName(p)).join(' ');
}
