// Only locality fields from the game geocoder. The first location in a
// session (spawn or resume) never counts. Previewing a pin does nothing.
const key='world.shareGameCities.v1';
let opted=false, first=true, current='', since=0, frame, ready=false;
const seen=new Set(), waiting=new Set();
export const available=globalThis.location?.origin==='https://world.aglit.ai';
try { opted=available && localStorage.getItem(key)==='yes'; } catch {}
export const sharing=()=>opted;
export function consent(on){
  opted=available&&on;
  try{ if(opted)localStorage.setItem(key,'yes');else localStorage.removeItem(key); }catch{}
  if(!opted){
    frame?.remove(); frame=null; ready=false;
    waiting.clear(); seen.clear(); current=''; first=true;
  }
}
function send(){
  if(!opted||!ready||!waiting.size)return;
  frame.contentWindow.postMessage({cities:[...waiting]},location.origin);
  waiting.clear();
}
function schedule(city){
  waiting.add(city);
  if(!frame){
    frame=document.createElement('iframe');
    frame.hidden=true; frame.title='Game city analytics';
    frame.referrerPolicy='no-referrer';
    frame.src='/src/analytics/visits.html';
    frame.onload=()=>{ready=true;send()};
    document.body.append(frame);
  }else send();
}
export function visit(parts, now){
  if(!opted || document.hidden || seen.size>=128)return;
  const city=parts?.cityLabel||'';
  if(!city){current='';return}
  if(first){first=false;seen.add(city)}
  if(city!==current){current=city;since=now;return}
  if(now-since<10000||seen.has(city))return;
  seen.add(city);schedule(city);
}
export function region(p){
  const city=p.city||p.town||p.village;
  const parts=[city||p.county,p.state||p.province,p.country].filter(Boolean);
  if(city&&p.country&&parts.every(v=>typeof v==='string'&&/^[\p{L}\p{M} .’'()-]{1,64}$/u.test(v))){
    const label=[...new Set(parts)].join(', ');
    if(label.length<=100)parts.cityLabel=label;
  }
  return parts;
}
