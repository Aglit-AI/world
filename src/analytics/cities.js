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
let opted=allowed(key), first=true, current='', since=0, frame, ready=false;
let timer, status='', loaded=false;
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
  if(needsPage()||waiting.size||faults.length)send();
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
    waiting.clear();seen.clear();current='';first=true;
    resetFrame();
  }
}
export function errorConsent(on){
  save(crashKey,on);
  if(!sharingErrors()){faults.length=0;resetFrame()}
}
function resetFrame(){
  clearTimeout(timer);
  frame?.remove();frame=null;ready=loaded=false;
  forgetCookies();updateStatus('');
  if(needsPage()||waiting.size||faults.length)send();
}
function unavailable(){
  clearTimeout(timer);
  frame?.remove();frame=null;ready=loaded=false;
  updateStatus('Google Analytics could not load. Gameplay is unaffected.');
}
// A loaded iframe may contain a stale release or an error page. Wait for
// the new frame's acknowledgment before handing it either report type.
if(available)window.addEventListener('message',e=>{
  if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return;
  switch(e.data?.worldReportsV2){
    case 'ready':
      if(!ready){ready=true;send()}
      break;
    case 'loaded':
      clearTimeout(timer);
      loaded=true;faults.length=0;waiting.clear();
      updateStatus('Google Analytics loaded. Delivery is unconfirmed.');
      break;
    case 'unavailable':unavailable();break;
  }
});
function send(){
  if(!reviewed)return;
  if(!needsPage()&&!(waiting.size&&allowed(key))&&!(faults.length&&sharingErrors()))return;
  if(!frame){
    const target=frame=document.createElement('iframe');
    frame.hidden=true;frame.title='Optional game analytics';
    frame.referrerPolicy='no-referrer';
    frame.src='/src/analytics/visits.html';
    updateStatus('Loading Google Analytics…');
    timer=setTimeout(()=>{if(frame===target)unavailable()},20000);
    document.body.append(frame);
  }else if(ready){
    if(needsPage()){
      frame.contentWindow.postMessage({worldReportsV2:{page:true}},location.origin);
      pageSent=true;
    }
    if(waiting.size&&allowed(key))frame.contentWindow.postMessage({worldReportsV2:{cities:[...waiting]}},location.origin);
    if(faults.length&&sharingErrors())frame.contentWindow.postMessage({worldReportsV2:{faults:[...faults]}},location.origin);
    // If loading fails, the next eligible report retries this bounded
    // queue. Repeated messages in one frame are deduplicated by visits.js.
    if(loaded){faults.length=0;waiting.clear()}
  }
}
function schedule(city){waiting.add({city,visit:++sequence});send()}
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
    if(!opted){waiting.clear();seen.clear();current='';first=true}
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
  seen.add(city);schedule(city);
}
export { region } from '../locality.js';
