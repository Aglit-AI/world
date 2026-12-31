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
// Only page views and faults use the browser tag. The Virtual stream
// receives a game city through the existing same-origin network calls.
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
let session,flushTimer;
function clearVisits(){current='';clearTimeout(flushTimer);flushTimer=null;waiting.clear();session=null}
// Let an ordinary game fetch take the report first. If the player stays
// still, use the same read-only channel lookup before the tab disappears.
function flushCities(){
  clearTimeout(flushTimer);flushTimer=null;
  if(!waiting.size)return;
  const batch=[...waiting],owner=session;
  const headers=cityHeaders();
  if(!headers['X-World-Cities'])return;
  if(waiting.size)flushTimer=setTimeout(flushCities,1000);
  fetch('/channels/earth',{headers,mode:'same-origin',redirect:'error',
    credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true})
    .catch(()=>{
      if(owner!==session||!allowed(key))return;
      const pending=[...waiting],now=Date.now();
      waiting.clear();
      for(const row of [...batch,...pending])if(now-row.at<=300000)waiting.add(row);
    });
}
if(available)window.addEventListener('pagehide',flushCities);
// Keep a short, tab-only queue. No analytics cookie,
// device location, account ID or persistent storage for the Virtual map.
function schedule(parts){
  if(!reviewed||!allowed(key)||!parts.gameLocation)return false;
  const {city,country,regionId}=parts.gameLocation;
  const now=Date.now();
  session??={id:crypto.getRandomValues(new Uint32Array(1))[0],start:Math.floor(now/1000)};
  waiting.add({at:now,city,country,regionId,label:parts.cityLabel,visit:++sequence});
  if(!flushTimer)flushTimer=setTimeout(flushCities,1000);
  return true;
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
    if(!opted){clearVisits()}
    if(!sharingErrors())faults.length=0;
    resetFrame();
  }
});
// Count returning visitors at startup, before entering the game.
if(needsPage())send();
export function visit(parts){
  if(!opted||document.hidden||sequence>=128)return;
  // Missing geocoder data is not a departure. Count A → B → A three
  // times, but repeated frames and brief lookup gaps in A only once.
  const city=parts?.cityLabel;
  if(city&&city!==current&&schedule(parts))current=city;
}
export { region } from '../locality.js';
