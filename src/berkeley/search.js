// Global discovery of built landmarks should work even without a geocoder.
// These are pedestrian viewpoints. Keep the actual coordinates out of labels.
const routes=[
  ['Googleplex · Gradient Canopy','Google Visitor Experience',37.421690,-122.081055,37.4217445,-122.0807166,'google mountain view charleston east googleplex visitor experience'],
  ['Anthropic · San Francisco','500 Howard Street',37.78857,-122.39625,37.78849,-122.39674,'anthropic claude foundry square iv soma san francisco'],
  ['OpenAI · San Francisco','1515 Third Street',37.768722,-122.389464,37.7691,-122.389,'openai mission bay san francisco'],
  ['Zea & Elliot · Berkeley','Durant & Telegraph',37.867874,-122.258594,37.867835,-122.258592,'bagel street cafe asian ghetto durant food court southside'],
  ['Stanford University · Main Quad','Memorial Church',37.42749,-122.17025,37.427163,-122.17036,'stanford main quadrangle memorial church'],
  ['Stanford · Hoover Tower','Hoover Tower',37.428395,-122.166726,37.427617,-122.166987,'stanford university hoover institution carillon observation deck',-.448],
  ['Stanford Shopping Center · Garden Walk','Stanford Shopping Center',37.4416615,-122.1722715,37.4420747,-122.1723394,'stanford shopping mall palo alto garden walk outdoor plaza fountain',-.085],
  ['Apple · Stanford Shopping Center','Apple Stanford Shopping Center',37.441779,-122.172285,37.4417757,-122.1723917,'apple store palo alto stanford shopping mall showroom',-.115],
  ['UCLA · Royce Hall','Royce Hall',34.072160,-118.442180,34.072483,-118.442182,'university of california los angeles dickson court'],
  ['USC · Bovard','Bovard',34.020735,-118.285000,34.020895,-118.285361,'university of southern california hahn plaza'],
  ['UC Davis · Water Tower','UC Davis Water Tower',38.534844,-121.751103,38.5350885,-121.750919,'university of california davis arboretum'],
  ['UC Berkeley · Memorial Glade','Memorial Glade',37.873015,-122.259835,37.872060,-122.257832,'university of california berkeley doe library campanile']
].map(([name,title,a,b,c,d,tags,pitch])=>({name,title,loc:[a,b],resume:true,view:pitch==null?true:{pitch},
  yaw:Math.atan2((d-b)*Math.cos(a*Math.PI/180),a-c),key:fold(name+' '+tags)}));
export {routes as authored};
export const officePlaces=routes.slice(0,3).map(({loc,name})=>[...loc,name,'Offices']);
export function fold(s){
  return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function similar(a,b){
  if(a===b)return true;
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
export function landmarks(key){
  if(key.length<3)return [];
  const words=key.split(' ');
  return routes.filter(r=>words.every(w=>r.key.split(' ').some(k=>k.startsWith(w)||similar(k,w))));
}
// Focus a qualified query on the named town, even if the map source
// assigns its streets to another municipality. No device location needed.
const cities=[
  ['redwood city',37.485,-122.235,'redwood'],['palo alto',37.444,-122.16],
  ['san francisco',37.769,-122.437,'sf'],['oakland',37.805,-122.271],
  ['berkeley',37.871,-122.273],['stanford',37.427,-122.17],['san mateo',37.565,-122.325],
  ['san jose',37.337,-121.89],['mountain view',37.394,-122.08],['atherton',37.46,-122.2],
  ['menlo park',37.45,-122.18],['san carlos',37.505,-122.26],['santa clara',37.354,-121.955],
  ['sunnyvale',37.37,-122.04],['cupertino',37.322,-122.032],['fremont',37.55,-121.99]
];
function parts(text){
  const key=fold(text).replace(/ (ca|california)( usa)?$/,'');
  for(const [city,lat,lon,alias] of cities){
    for(const term of alias?[city,alias]:[city]){
      const words=key.split(' '),n=term.split(' ').length;
      if(words.length<=n)continue;
      const before=similar(words.slice(-n).join(' '),term),after=similar(words.slice(0,n).join(' '),term);
      if(!before&&!after)continue;
      const name=(before?words.slice(0,-n):words.slice(n)).join(' ').replace(/ (in|near)$/,'');
      if(name.length>=2)return {name,lat,lon,city};
    }
  }
}
const cache=new Map();
let last=0;
async function photon(q,signal,city){
  let url='https://photon.komoot.io/api/?limit=12&q='+encodeURIComponent(q);
  if(city){
    const {lat,lon}=city;
    url+='&lat='+lat+'&lon='+lon+'&bbox='+[lon-.1,lat-.07,lon+.1,lat+.07].map(v=>v.toFixed(3)).join(',');
  }
  if(cache.has(url))return cache.get(url);
  const wait=last+1250-Date.now();
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait));
  if(signal.aborted)return [];
  last=Date.now();
  const r=await fetch(url,{signal,referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();
  const hits=(await r.json()).features.filter(i=>i.properties&&i.geometry?.type==='Point');
  if(hits.length&&!signal.aborted){
    if(cache.size>=20)cache.delete(cache.keys().next().value);
    cache.set(url,hits);
  }
  return hits;
}
export async function worldwide(query,signal){
  const area=parts(query);
  if(area){
    const hits=await photon(area.name,signal,area);
    const terms=area.name.split(' ').filter(w=>w.length>1||/^[0-9]$/.test(w));
    const match=hits.filter(({properties:p})=>{
      const s=fold([p.name,p.housenumber,p.street].filter(Boolean).join(' '));
      return terms.length&&terms.every(t=>s.includes(t)||s.split(' ').some(w=>similar(w,t)));
    });
    if(match.length)return {hits:match,area:area.city.replace(/\b[a-z]/g,c=>c.toUpperCase())};
  }
  // For an explicit place in a city anywhere else, prefer an ordinary
  // one-request hit. Only resolve the city separately if it wasn't found.
  const split=query.match(/^(.{2,}?)\s+(?:in|near)\s+(.{3,})$/i);
  const hits=await photon(split?split[1]+', '+split[2]:query,signal);
  if(!split||signal.aborted)return {hits};
  const city=fold(split[2]).split(' ');
  const local=hits.filter(({properties:p})=>{
    const place=fold([p.city,p.locality,p.district,p.county,p.state,p.country].filter(Boolean).join(' '));
    return city.every(k=>place.includes(k));
  });
  if(local.length)return {hits:local};
  const centers=await photon(split[2],signal);
  const match=centers.find(({properties:p})=>['city','town','village','suburb','municipality'].includes(p.osm_value)&&
    fold(p.name||'')&&fold(split[2]).startsWith(fold(p.name)));
  if(!match||signal.aborted)return {hits};
  const [lon,lat]=match.geometry.coordinates;
  if(Math.abs(lat)>84||Math.abs(lon)>179)return {hits};
  const nearby=await photon(split[1],signal,{lon,lat});
  return nearby.length?{hits:nearby,area:match.properties.name}:{hits};
}
