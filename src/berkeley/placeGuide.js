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

export function geography(p){
  const city=p.city||p.town||p.village||(cityType.test(p.osm_value)?p.name:'');
  const district=cityType.test(p.osm_value)?'':(districtType.test(p.osm_value)&&p.name)||p.neighbourhood||p.locality||p.district;
  const country=/^[A-Z]{2}$/.test(p.countrycode)?countries.of(p.countrycode):p.country;
  const parts=[district,city,p.state||p.province||p.county,country].filter(Boolean);
  const location=parts.filter((v,i)=>parts.findIndex(n=>key(n)===key(v))===i).join(', ');
  return {city,district,summary:location?t('map.location','Located in {place}.',{place:location}):''};
}

export async function describe(item,signal,show){
  let p=item.place;
  if(signal.aborted)return;
  const {waypoint}=await import('./waypoint.js');
  if(signal.aborted)return;
  const isDistrict=districtType.test(p?.osm_value||item.poiClass);
  const fact=waypoint(item,isDistrict);
  const present=area=>show([fact,area].filter(Boolean).join(' '));
  if(fact){
    show(fact);
    if(isDistrict)return;
  }
  if(!p||!geography(p).summary){
    // A mapped route never depends on a reverse lookup. A dropped point
    // can borrow its surroundings, never the reverse result's identity.
    if(fact)return;
    const place=item.region?.length?item.region.join(', '):item.loc.map(v=>v.toFixed(4)).join(', ');
    show(t('map.location','Located in {place}.',{place}));
    const [lat,lon]=item.loc;
    // Use the same rounded geographic lookup as arrivals. Never send saved labels.
    const url='https://photon.komoot.io/reverse?lat='+lat.toFixed(3)+'&lon='+lon.toFixed(3)+'&lang=en&limit=1';
    const response=await fetch(url,{signal,referrerPolicy:'no-referrer'});
    if(!response.ok)return;
    p=(await response.json()).features?.[0]?.properties;
  }
  if(!p||signal.aborted)return;
  const {city,district,summary}=geography(p);
  if(summary)present(summary);
  const entry=cities.find(c=>matches([c.city,...c.aliases],city)&&guarded(c,item.loc));
  if(!entry?.language)return;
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
  const area=entry.areas.find(names=>matches(names,district));
  const detail=area&&rows.get(key(area[0]));
  const cityRow=rows.get('*');
  const lines=[];
  if(detail)lines.push((language===entry.language&&detail.local||area[0])+' · '+detail.description);
  else if(district&&summary)lines.push(summary);
  if(cityRow&&!detail)lines.push(cityRow.description);
  if(lines.length&&!signal.aborted)present(lines.join(' '));
}
