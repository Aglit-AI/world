// Count resolved avatar cities on arrival, including spawn and resume.
// Previewing a pin does nothing.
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
let opted=allowed(key), current='', status='';
// Both permissions use one GA tag. City-only players keep the private relay.
const browserCities=[];
const physical={};
export function reportingStatus(){
  if(!opted&&!sharingErrors()&&!sharingVisits())return '';
  if(status)return status;
  if(sharingVisits()&&!opted&&!sharingErrors())return pageSent?'Visit sent to the analytics frame. Delivery is unconfirmed.':'Waiting to report this visit.';
  const city='City visits count as soon as the game identifies your city.';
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
  current='';
}
const waiting=new Set(), faults=[];
export const sharing=()=>opted;
export const sharingErrors=()=>allowed(crashKey);
export const sharingVisits=()=>allowed(pageKey);
let pageSent=false,reviewed=false;
// An earlier browser preference populates the controls. Wait until entry
// confirmation before sending a visit on a new tab.
// Entry now remembers acceptance in a versioned cookie. Reuse its validator.
// A valid receipt only resumes previously enabled categories.
if(available)import('../ui/entry.js').then(({confirmed})=>{
  if(!reviewed&&confirmed())beginSharing();
}).catch(()=>{});
export function beginSharing(){
  reviewed=true;countVisible();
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
  if(opted&&reviewed)countVisible();
  if(!opted){
    clearVisits();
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
  browserCities.length=0;
  closeChannel(physical);
  forgetCookies();updateStatus('');
  if(needsPage()||faults.length)send();
}
function unavailable(channel){
  browserCities.length=0;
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
  const pending=needsPage()||browserCities.length||(faults.length&&sharingErrors());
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
    if(browserCities.length){
      const cities=browserCities.splice(0);
      if(sharingVisits()&&allowed(key))target.postMessage({worldReportsV2:{cities}},location.origin);
    }
    if(faults.length&&sharingErrors())target.postMessage({worldReportsV2:{faults:[...faults]}},location.origin);
    if(channel.loaded)faults.length=0;
  }
}
// Unlike an ordinary game request, only this endpoint acknowledges the relay.
let session,flushTimer,visibleSince=0,elapsed=0;
function countVisible(){
  const now=performance.now();
  if(visibleSince)elapsed+=Math.max(0,now-visibleSince);
  visibleSince=reviewed&&opted&&!document.hidden?now:0;
}
if(available)document.addEventListener('visibilitychange',countVisible);
function clearVisits(){
  generation++;
  current='';clearTimeout(flushTimer);flushTimer=null;waiting.clear();
  session?.pending?.abort();session=null;visibleSince=elapsed=0;
}
function arm(delay){
  if(!flushTimer&&waiting.size)flushTimer=setTimeout(flushCities,delay);
}
async function flushCities(){
  clearTimeout(flushTimer);flushTimer=null;
  const owner=session;
  if(!owner||owner.pending||!reviewed||!opted||!allowed(key))return;
  const row=waiting.values().next().value;
  if(!row)return;
  if(Date.now()-row.at>300000){waiting.delete(row);arm(0);return}
  const abort=owner.pending=new AbortController();
  const timeout=setTimeout(()=>abort.abort(),7000);
  let retry=true;
  try{
    const response=await fetch('/reports/cities',{method:'POST',mode:'same-origin',redirect:'error',
      credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true,
      signal:abort.signal,headers:{'Content-Type':'application/json'},
      body:JSON.stringify([owner.id,owner.start,row])});
    retry=response.status!==204&&response.status!==400;
  }catch{/* A failed report must not interrupt play. */}
  finally{clearTimeout(timeout);owner.pending=null}
  if(owner!==session||!allowed(key))return;
  if(!retry||++owner.failures>=3){
    waiting.delete(row);owner.failures=0;
    if(retry)updateStatus('City reporting is unavailable. Gameplay is unaffected.');
  }
  arm(owner.failures*2000);
}
if(available)window.addEventListener('pagehide',flushCities);
// Only explicit map requests call this. Resolve an unnamed pin from that
// trip's own lookup, never the next unrelated location sample.
let generation=0;
export function chooseTeleport(parts){
  if(!reviewed||!opted||!allowed(key)||document.hidden)return;
  const epoch=generation;
  function record(destination){
    if(epoch!==generation||!opted||document.hidden)return;
    return schedule(destination,'teleport');
  }
  if(!record(parts))return record;
}
function schedule(parts,kind='visit'){
  if(!reviewed||!allowed(key)||sequence>=256||!parts?.gameLocation)return false;
  const {city,country,regionId}=parts.gameLocation;
  if(sharingVisits()&&window.top===window){
    // Never retry through a second identity if a browser blocks the tag.
    sequence++;
    browserCities.push({kind,city});
    send();
    return true;
  }
  const now=Date.now();
  session??={id:crypto.getRandomValues(new Uint32Array(1))[0],start:Math.floor(now/1000),failures:0};
  countVisible();
  const engagement=Math.floor(elapsed);elapsed=0;
  waiting.add({kind,at:now,engagement,city,country,regionId,label:parts.cityLabel,visit:++sequence});
  arm(0);
  return true;
}
// Older gameplay modules still ask for headers. Never drain the queue here.
export function cityHeaders(){return {}}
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
    if(!opted){clearVisits()}
    if(!sharingErrors())faults.length=0;
    resetFrame();
  }
});
// Count returning visitors at startup, before entering the game.
if(needsPage())send();
export function visit(parts){
  if(!opted||document.hidden||sequence>=256)return;
  // Missing geocoder data is not a departure. Count A → B → A three
  // times, but repeated frames and brief lookup gaps in A only once.
  const city=parts?.cityLabel;
  if(city&&city!==current&&schedule(parts))current=city;
}
export { region } from '../locality.js';
