// Only locality fields from the game geocoder. The first location in a
// session (spawn or resume) never counts. Previewing a pin does nothing.
// Version 1 never asked for analytics cookies. A fresh choice is required.
const key='world.shareGameCities.v2';
const pageKey='world.sharePageViews.v1';
const crashKey='world.shareErrors.v2';
export const available=globalThis.location?.origin==='https://world.aglit.ai';
function allowed(k){
  try{return available&&localStorage.getItem(k)==='yes'}catch{return false}
}
function save(k,on){
  if(!available)return;
  try{if(on)localStorage.setItem(k,'yes');else localStorage.removeItem(k)}catch{}
}
let opted=allowed(key), first=true, current='', since=0, status='';
// Only page views and faults use the browser tag. The Virtual stream
// receives a game city through the existing same-origin network calls.
const physical={};
export function reportingStatus(){
  if(!opted&&!sharingErrors()&&!sharingVisits())return '';
  if(status)return status;
  if(sharingVisits()&&!opted&&!sharingErrors())return pageSent?'Visit sent to the analytics frame. Delivery is unconfirmed.':'Waiting to report this visit.';
  const city='Waiting for 10 seconds in a destination city.';
  return opted?city+(sharingErrors()?' Errors are reported separately.':''):'Waiting for a crash or error.';
}
function updateStatus(message){
  status=message;
  const label=document.getElementById('reporting-status');
  if(label)label.textContent=reportingStatus();
}
function forgetCookies(){
  if(!available)return;
  try{
    for(const item of document.cookie.split(';')){
      const name=item.trim().split('=')[0];
      if((!allowed(key)&&/^__Host-worldvirtual_ga(?:_[A-Z0-9]+)?$/.test(name))||
         (!sharingVisits()&&!allowed(crashKey)&&/^__Host-worldga_ga(?:_[A-Z0-9]+)?$/.test(name)))
        document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Strict';
    }
  }catch{}
}
// A journey starts only after the admitted trip actually moves the avatar.
let sequence=0;
export function teleported(){
  if(!opted)return;
  first=false;
  current='';
  seen.clear();
}
const seen=new Set(), waiting=new Set(), faults=[];
export const sharing=()=>opted;
export const sharingErrors=()=>allowed(crashKey);
export const sharingVisits=()=>allowed(pageKey);
let pageSent=false,reviewed=false;
// An earlier browser preference populates the controls. Wait until entry
// confirmation before sending a visit on a new tab.
try{reviewed=sessionStorage.getItem('world.playTerms.20261226.2')==='yes'}catch{}
export function beginSharing(){
  reviewed=true;
  if(needsPage()||faults.length)send();
}
function needsPage(){
  return !pageSent&&sharingVisits()&&window.top===window;
}
function rememberChoice(){
  try{localStorage.setItem('world.analyticsChoice.v1','chosen')}catch{}
}
export function visitConsent(on){
  rememberChoice();
  save(pageKey,on);
  if(!sharingVisits())resetFrame();
  else if(needsPage())send();
}
export function consent(on){
  rememberChoice();
  save(key,on);opted=allowed(key);
  if(!opted){
    clearVisits();seen.clear();current='';first=true;
    resetFrame();
  }
}
export function errorConsent(on){
  save(crashKey,on);
  if(!sharingErrors()){faults.length=0;resetFrame()}
}
function closeChannel(channel){
  clearTimeout(channel.timer);
  channel.frame?.remove();
  channel.frame=null;
  channel.ready=channel.loaded=false;
}
function resetFrame(){
  closeChannel(physical);
  forgetCookies();updateStatus('');
  if(needsPage()||faults.length)send();
}
function unavailable(channel){
  closeChannel(channel);
  updateStatus('Google Analytics could not load. Gameplay is unaffected.');
}
if(available)window.addEventListener('message',e=>{
  if(e.origin!==location.origin||!e.source)return;
  const channel=physical;
  if(channel.frame?.contentWindow!==e.source)return;
  switch(e.data?.worldReportsV2){
    case 'ready':
      if(!channel.ready){channel.ready=true;sendChannel(channel)}
      break;
    case 'loaded':
      clearTimeout(channel.timer);
      channel.loaded=true;
      faults.length=0;
      updateStatus('Google Analytics loaded. Delivery is unconfirmed.');
      break;
    case 'unavailable':unavailable(channel);break;
  }
});
function send(){
  if(!reviewed)return;
  sendChannel(physical);
}
function sendChannel(channel){
  const pending=needsPage()||(faults.length&&sharingErrors());
  if(!pending)return;
  if(!channel.frame){
    const frame=channel.frame=document.createElement('iframe');
    frame.hidden=true;frame.title='Optional game analytics';
    frame.referrerPolicy='no-referrer';
    frame.src='/src/analytics/visits.html';
    updateStatus('Loading Google Analytics…');
    channel.timer=setTimeout(()=>{if(channel.frame===frame)unavailable(channel)},20000);
    document.body.append(frame);
  }else if(channel.ready){
    const target=channel.frame.contentWindow;
    if(needsPage()){
      target.postMessage({worldReportsV2:{page:true}},location.origin);
      pageSent=true;
    }
    if(faults.length&&sharingErrors())target.postMessage({worldReportsV2:{faults:[...faults]}},location.origin);
    if(channel.loaded)faults.length=0;
  }
}
let session;
function clearVisits(){waiting.clear();session=null}
// Keep a short, tab-only queue. No separate request, analytics cookie,
// device location, account ID or persistent storage for the Virtual map.
function schedule(parts){
  if(!reviewed||!allowed(key)||!parts.gameLocation)return;
  const {city,country,regionId}=parts.gameLocation;
  const now=Date.now();
  session??={id:crypto.getRandomValues(new Uint32Array(1))[0],start:Math.floor(now/1000)};
  waiting.add({at:now,city,country,regionId,label:parts.cityLabel,visit:++sequence});
}
export function cityHeaders(){
  if(!session||!waiting.size||!reviewed||!opted||!allowed(key))return {};
  const now=Date.now(),rows=[];
  for(const row of waiting){
    if(now-row.at>300000){waiting.delete(row);continue}
    const value=encodeURIComponent(JSON.stringify([session.id,session.start,...rows,row]));
    if(value.length>3200)break;
    rows.push(row);waiting.delete(row);
  }
  return rows.length?{'X-World-Cities':encodeURIComponent(JSON.stringify([session.id,session.start,...rows]))}:{};
}
export function sendFault(row){
  if(!sharingErrors()||faults.length>=8||!document.body)return;
  faults.push(row);send();
}
// Retire older cookieless choices, including in still-open v1 tabs.
if(available)try{
  localStorage.removeItem('world.shareGameCities.v1');
  localStorage.removeItem('world.shareErrors.v1');
}catch{}
if(available)window.addEventListener('storage',e=>{
  if(!e.key||e.key===pageKey||e.key===key||e.key===crashKey){
    opted=allowed(key);
    if(!opted){clearVisits();seen.clear();current='';first=true}
    if(!sharingErrors())faults.length=0;
    resetFrame();
  }
});
// Count returning visitors at startup, before entering the game.
if(needsPage())send();
export function visit(parts, now){
  if(!opted || document.hidden || sequence>=128)return;
  const city=parts?.cityLabel||'';
  if(!city){current='';return}
  if(first){first=false;seen.add(city)}
  if(city!==current){current=city;since=now;return}
  if(now-since<10000||seen.has(city))return;
  seen.add(city);schedule(parts);
}
export { region } from '../locality.js';
