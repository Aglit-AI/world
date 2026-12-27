import {locale,t} from '../i18n.js';
import {musicCities} from '../musicCities.js';
import {fold,worldwide} from './search.js';

import index from './atlasNames.js';
const key=s=>fold(s||'');
const matches=(names,name)=>names.some(n=>key(n)===key(name));
const language=new Intl.Locale(locale).language;
const countries=new Intl.DisplayNames([locale],{type:'region'});
const districtType=/^(quarter|suburb|district|neighbou?rhood|borough|city_district)$/;
const cityType=/^(city|town|village|municipality)$/;
function guarded(entry,[lat,lon]){
  const ref=musicCities.get(entry.city.toLowerCase());
  return ref && Math.hypot(lat-ref[1],(lon-ref[2])*Math.cos(lat*Math.PI/180))<.32;
}

// Fold once when the map opens. The index has no coordinates or descriptions.
const cities=index.map(([city,language,aliases,names])=>{
  const areas=names.map(n=>Array.isArray(n)?[...n]:[n]);
  if(city==='San Francisco'){
    aliases=[...aliases,'SF'];
    for(const area of areas){
      if(area[0]==='Mission District')area.push('Mission','The Mission');
      if(area[0]==='Dogpatch')area.push('Dog Patch');
    }
  }
  return {city,language,aliases,areas};
});
const options=cities.flatMap(entry=>entry.areas.map(area=>({
  entry,area,name:area[0]+', '+entry.city,terms:area.map(key),
  cities:[entry.city,...entry.aliases].map(key)
})));

export function suggestions(text){
  const q=key(text);
  if(q.length<2)return [];
  const exact=[],prefix=[];
  for(const option of options){
    const {terms,cities}=option;
    if(terms.includes(q)||cities.some(c=>q.endsWith(' '+c)&&terms.includes(q.slice(0,-c.length-1))||
      q.startsWith(c+' ')&&terms.includes(q.slice(c.length+1))))exact.push(option);
    else if(prefix.length<5&&(cities.includes(q)||terms.some(n=>n.startsWith(q))))prefix.push(option);
  }
  return [...exact,...prefix].slice(0,8);
}

export async function resolveDistrict({entry,area,name},signal){
  const query=entry.city==='San Francisco'&&area[0]==='Mission District'?'Mission':area[0];
  const {hits}=await worldwide(query+', '+entry.city,signal);
  return districtHit({entry,area,name},hits,signal);
}

export function districtHit({entry,area,name},hits,signal){
  const [,centerLat,centerLon]=musicCities.get(entry.city.toLowerCase());
  for(const {properties:p,geometry} of hits){
    if(signal.aborted)return;
    const [lon,lat]=geometry.coordinates;
    if(lat===centerLat&&lon===centerLon)continue;
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||!guarded(entry,[lat,lon]))continue;
    if(!districtType.test(p.osm_value)||!matches(area,p.name))continue;
    if(p.city&&!matches([entry.city,...entry.aliases],p.city))continue;
    return {name,title:area[0],loc:[lat,lon],place:{...p,city:entry.city}};
  }
}

// Dev JSON revalidates. Retain only the last successful destination per map module.
let recent;
export function parseRows(data,city,lang){
  const rows=new Map();
  if(!Array.isArray(data))return rows;
  for(const row of data){
    if(!Array.isArray(row)||!row.every(v=>typeof v==='string'))continue;
    const fields=row.map(s=>s.trim()==='='?'':s.trim());
    const [town,area,local,en,translation,url]=fields;
    if(fields.length!==6||key(town)!==key(city)||!area||!en||!/^https?:\/\/\S+$/.test(url))continue;
    const id=area==='*'?'*':key(area);
    if(!id||rows.has(id))continue;
    rows.set(id,{local,description:language===lang&&translation||en});
  }
  return rows;
}

export function geography(p,title=''){
  const city=p.city||p.town||p.village||(cityType.test(p.osm_value)?p.name:'');
  const district=cityType.test(p.osm_value)?'':(districtType.test(p.osm_value)&&p.name)||p.neighbourhood||p.locality||p.district;
  const country=/^[A-Z]{2}$/.test(p.countrycode)?countries.of(p.countrycode):p.country;
  const parts=[district,city,p.state||p.province||p.county,country].filter(Boolean);
  const unique=parts.filter((v,i)=>parts.findIndex(n=>key(n)===key(v))===i);
  const names=unique.filter(n=>key(n)!==key(title)&&n.length<=60).slice(0,2);
  const place=names.join(', ').length<=65?names.join(', '):names[0];
  return {city,district,summary:place?t('map.location','Located in {place}.',{place}):''};
}

export async function describe(item,signal,show){
  const type=item.place?.osm_value||item.poiClass;
  if(signal.aborted||districtType.test(type)||cityType.test(type)||item.type==='district')return;
  const {waypoint}=await import('./waypoint.js');
  if(signal.aborted)return;
  const fact=waypoint(item);
  if(fact)show(fact);
}

// Only a known city near its geographic center can select an atlas file.
export function arrivalArea(city,name,{lat,lon}){
  const entry=cities.find(c=>matches([c.city,...c.aliases],city)&&guarded(c,[lat,lon]));
  city=entry?.city||city.trim();
  if(!key(city)||/\d/.test(city))return;
  const district=entry?.language&&name&&entry.areas.find(names=>matches(names,name))?.[0];
  return {entry,city,district,id:district?city+'/'+district:city};
}

export async function arrivalFact({entry,district},signal){
  if(!entry?.language||signal.aborted)return;
  const [id]=musicCities.get(entry.city.toLowerCase());
  const url=new URL('../../assets/atlas/'+id+'.'+entry.language+'.json',import.meta.url);
  let rows=recent?.url===url.href?recent.rows:null;
  if(!rows){
    const response=await fetch(url,{signal});
    if(!response.ok||signal.aborted)return;
    rows=parseRows(await response.json(),entry.city,entry.language);
    if(signal.aborted||!rows.size)return;
    recent={url:url.href,rows};
  }
  const detail=district&&rows.get(key(district));
  const row=detail||rows.get('*');
  if(!row)return;
  const fact=row.description;
  if(fact.length>85||!/[.!?]$/.test(fact)||/[.!?]\s/.test(fact))return;
  const name=language===entry.language&&row.local||
    (district==='Mission District'?'the Mission':district);
  return {district:detail&&name,fact};
}
