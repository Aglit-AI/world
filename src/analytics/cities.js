// Only locality fields from the game geocoder. The first location in a
// session (spawn or resume) never counts. Previewing a pin does nothing.
const key='world.shareGameCities.v1';
const crashKey='world.shareErrors.v1';
export const available=globalThis.location?.origin==='https://world.aglit.ai';
function allowed(k){
  try{return available&&localStorage.getItem(k)==='yes'}catch{return false}
}
function save(k,on){
  if(!available)return;
  try{if(on)localStorage.setItem(k,'yes');else localStorage.removeItem(k)}catch{}
}
let opted=allowed(key), first=true, current='', since=0, frame, ready=false;
const seen=new Set(), waiting=new Set(), faults=[];
export const sharing=()=>opted;
export const sharingErrors=()=>allowed(crashKey);
export function consent(on){
  save(key,on);opted=allowed(key);
  if(!opted){
    waiting.clear();seen.clear();current='';first=true;
    resetFrame();
  }
}
export function errorConsent(on){
  save(crashKey,on);
  if(!sharingErrors()){faults.length=0;resetFrame()}
}
function resetFrame(){
  frame?.remove();frame=null;ready=false;
  if(waiting.size||faults.length)send();
}
function send(){
  if(!frame){
    const target=frame=document.createElement('iframe');
    frame.hidden=true;frame.title='Optional game analytics';
    frame.referrerPolicy='no-referrer';
    frame.src='/src/analytics/visits.html';
    frame.onload=()=>{if(frame===target){ready=true;send()}};
    document.body.append(frame);
  }else if(ready){
    if(waiting.size&&allowed(key))frame.contentWindow.postMessage({cities:[...waiting]},location.origin);
    if(faults.length&&sharingErrors())frame.contentWindow.postMessage({faults:[...faults]},location.origin);
    faults.length=0;waiting.clear();
  }
}
function schedule(city){waiting.add(city);send()}
export function sendFault(row){
  if(!sharingErrors()||faults.length>=8||!document.body)return;
  faults.push(row);send();
}
if(available)window.addEventListener('storage',e=>{
  if(!e.key||e.key===key||e.key===crashKey){
    opted=allowed(key);
    if(!opted){waiting.clear();seen.clear();current='';first=true}
    if(!sharingErrors())faults.length=0;
    resetFrame();
  }
});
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
