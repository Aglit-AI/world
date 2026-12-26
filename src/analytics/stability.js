// Only a code location from this release can leave the game. Never pass
// messages, stacks, query strings, save contents or player identity to GA.
import { sendFault, sharingErrors } from './cities.js';

const key='world.activeGame.v1';
const root=new URL('../',import.meta.url).href;
const build=new URL(import.meta.url).pathname.match(/^\/r\/([a-f0-9]{12})[a-f0-9]{12}\//)?.[1];
const sent=new Set();
let phase='boot', beforeLoss='boot', checkpoint=null, previous=null, lastAttempt=0, closing=false;
function client(){
  const ua=navigator.userAgent;
  if(/iPhone|iPod/.test(ua))return /CriOS/.test(ua)?'iphone_chrome':/Version\/.*Safari/.test(ua)?'iphone_safari':'iphone_other';
  if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return 'ipad';
  return /Android/.test(ua)?'android':'desktop';
}
function locationInGame(error,event){
  const code=String(error?.stack||'').slice(0,4096);
  const frames=code.split('\n').filter(s=>/^\s*at\s/.test(s)||s.includes('@'+root));
  const entries=[event?.filename&&event.filename.startsWith(root)&&event.filename+':'+event.lineno,...frames];
  for(const line of entries){
    if(!line)continue;
    const i=line.indexOf(root);
    if(i<0)continue;
    const match=line.slice(i+root.length).match(/^([a-zA-Z0-9_/-]{1,54}\.js:[0-9]{1,6})(?::\d+)?\)?\s*$/);
    if(match)return match[1];
  }
}
function category(error){
  if(/out of memory|allocation failed|array buffer allocation|canvas memory/i.test(error?.message||''))return 'OutOfMemory';
  const n=error?.name;
  return ['TypeError','ReferenceError','RangeError','SyntaxError','SecurityError','NetworkError','QuotaExceededError','InvalidStateError','AbortError','Error'].includes(n)?n:'Unknown';
}
function send(kind,reason,where,at=phase,release=build){
  if(!release||sent.size>=8||!sharingErrors())return;
  const signature=kind+reason+where;
  if(sent.has(signature))return;
  sent.add(signature);
  sendFault({kind,reason,where,phase:at,release,client:client()});
}
export function exception(error,fallback='runtime',event){
  try{
    if(!sharingErrors()||sent.size>=8)return;
    const where=locationInGame(error,event);
    if(event&&!where)return; // unrelated scripts and browser extensions
    send('exception',category(error),where||fallback);
  }catch{} // reporting must never interrupt a frame
}
export function graphicsLost(){
  if(phase!=='graphics')beforeLoss=phase;
  mark('graphics');
  try{send('graphics_lost','WebGL','renderer',beforeLoss)}catch{}
}
function mark(state){
  phase=state;
  if(checkpoint&&!closing){
    checkpoint.phase=document.hidden?'background':phase;
    checkpoint.at=Date.now();
    try{sessionStorage.setItem(key,JSON.stringify(checkpoint))}catch{}
  }
}
export function clearCheckpoint(){
  checkpoint=null;
  try{sessionStorage.removeItem(key)}catch{}
}
export function saved(savedAt,owner,real,solo){
  if(!savedAt||closing)return;
  checkpoint={savedAt,owner,real,solo,release:build,lastAttempt};
  mark(real?'earth':'dream');
}
export function startDiagnostics(){
  const canvas=document.getElementById('game-canvas');
  canvas?.addEventListener('webglcontextcreationerror',()=>{
    // Three may successfully retry with another context in this same
    // task. Report a failed startup only if the picker never opened.
    setTimeout(()=>{
      if(phase==='boot')try{send('exception','WebGL','renderer')}catch{}
    },0);
  },{once:true});
  canvas?.addEventListener('webglcontextrestored',()=>{
    if(phase==='graphics')mark(beforeLoss);
  });
  addEventListener('error',e=>exception(e.error,'runtime',e));
  addEventListener('unhandledrejection',e=>exception(e.reason,'promise'));
  addEventListener('pagehide',()=>{closing=true;clearCheckpoint()});
  addEventListener('pageshow',()=>{closing=false});
  document.addEventListener('visibilitychange',()=>mark(phase));
  try{
    const row=JSON.parse(sessionStorage.getItem(key));
    clearCheckpoint(); // Consume before loading. A second failure cannot loop.
    if(!row||!Number.isFinite(row.at)||Date.now()-row.at>600000||Date.now()<row.at)return;
    if(window.opener||window.top!==window||location.search||location.hash.startsWith('#secret='))return;
    const nav=performance.getEntriesByType('navigation')[0];
    if(nav?.type==='back_forward'&&!document.wasDiscarded)return;
    // Mobile browsers can drop the renderer without a final JS event.
    // An unclean exit is evidence of interruption, not proof of an OOM.
    if(row.release)send('play_interrupted',document.wasDiscarded?'Discarded':'UncleanExit','page',row.phase,row.release);
    lastAttempt=Number(row.lastAttempt)||0;
    if(Date.now()-lastAttempt>120000)previous=row;
  }catch{}
}
export function titleReady(){phase='title'}
export function pending(){return !!previous}
export function takeRecovery(savedAt,owner){
  const row=previous;
  previous=null;
  if(!row||!savedAt||savedAt!==row.savedAt||row.owner!==owner)return null;
  lastAttempt=Date.now();
  phase='loading';
  return {real:row.real===true,solo:row.solo===true};
}
