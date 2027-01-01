import {dailyName,questComplete} from '../questAlerts.js';
import {t} from '../i18n.js';
import {account} from '../account.js';
import {G,on,emit} from '../core.js';
import {isPremium} from './catalog.js';
import {balance,dayKey,emptyLedger,observe,price} from '../pet/agles.js';

const identity=()=>account.state==='in'?account.who:'';
export const signedIn=()=>!!identity();
const scope=()=> 'world.location.v1.'+(identity()?'account.'+identity():'guest');
let key='',state,queue=Promise.resolve();
function load(){
  const next=scope()+'.agles';
  if(key===next)return state;
  key=next;
  try{state=JSON.parse(localStorage.getItem(key))}catch{state=null}
  if(!state?.book||!Array.isArray(state.pending)||!Array.isArray(state.owned))
    state={book:emptyLedger(),pending:[],owned:[]};
  return state;
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
export const ownsPet=id=>isPremium(id)&&load().owned.includes(id);
export function wallet(){
  const {book}=load();
  return {balance:balance(book,!!identity()),lucas:book.lucas,counts:book.days[dayKey()]||{}};
}
function earn(event){
  const before=wallet().balance;
  if(!observe(state.book,event,dayKey()))return;
  if(identity())state.pending.push(event);
  persist();
  return wallet().balance-before;
}
// Keep observations that arrived while the request was in flight. The server
// merges independent devices and checks the spend in the same transaction.
async function sync(who,id){
  if(!who||who!==identity())return false;
  const events=load().pending.slice(0,400);
  try{
    const response=await fetch('/pet-shop/agles'+(id?'/'+id:''),{
      method:'POST',headers:{'X-Journey-Owner':who,'Content-Type':'application/json'},
      body:JSON.stringify(events),cache:'no-store',signal:AbortSignal.timeout(8000)
    });
    if(!response.ok)return false;
    const data=await response.json();
    if(who!==identity()||data.owner!==who||!data.book||!Array.isArray(data.owned))return false;
    const sent=new Set(events);
    const pending=load().pending.filter(e=>!sent.has(e));
    for(const event of pending)observe(data.book,event,dayKey());
    state={book:data.book,pending,owned:data.owned.filter(isPremium)};
    persist();
    return true;
  }catch{return false}
}
function enqueue(id){
  const who=identity();
  queue=queue.then(()=>sync(who,id),()=>sync(who,id));
  return queue;
}
export const refreshPets=()=>enqueue();
export async function checkout(id){
  if(!isPremium(id)||ownsPet(id))return {owned:ownsPet(id)};
  if(!identity()){
    if(wallet().balance<price)return {short:true};
    state.book.spent+=price;
    state.book.pets.push(id);
    state.owned.push(id);
    persist();
    return {owned:true};
  }
  const who=identity();
  if(!await enqueue(id)||identity()!==who)return {};
  return {owned:ownsPet(id),short:!ownsPet(id)};
}

// Stable compact fingerprints keep place names and journal text on the device.
function record(kind,value){
  if(!value||load().book.days[dayKey()]?.[kind]?.length===3)return;
  let a=2166136261,b=5381;
  for(const c of String(value).normalize('NFC').trim().toLowerCase()){
    a=Math.imul(a^c.codePointAt(0),16777619);
    b=Math.imul(b,33)^c.codePointAt(0);
  }
  const day=dayKey();
  const gain=earn(day+'/'+kind+'/'+[a,b].map(n=>(n>>>0).toString(16).padStart(8,'0')).join(''));
  if(kind==='pocket')return gain;
  if(gain)questComplete(dailyName(kind),'+'+gain+' Agles');
}
let lastCity='';
function visit(){
  const real=G.sys.real;
  if(G.mode!=='play'||!real||real.arrivalPending||G.sys.space)return;
  const city=real.mapCity||real.city;
  if(!city||!real.city)return;
  const here=city+'|'+(real.arrivalCountry||'');
  if(here===lastCity)record('city',here);
  lastCity=here;
}
// Record the loss in the same local ledger and offline queue as rewards.
// The receipt is stable across retries, including a reload while offline.
export function losePocketAgles(){
  const cost=Math.min(2,Math.max(0,wallet().balance));
  if(!cost)return 0;
  const receipt=(cost===1?'return1/':'return/')+crypto.randomUUID();
  if(earn(receipt)!==-cost)return 0;
  if(identity())refreshPets();
  return cost;
}
export const pocketAgles=id=>record('pocket',id);
export function startAgles(){
  G.sys.pocketAgles=pocketAgles;
  on('journal:recorded',({tab,record:item,id,name,message})=>{
    const kind={animals:'species',plants:'species',foods:'food',art:'art'}[tab];
    if(kind)record(kind,tab+':'+(item?.id??id??name));
    if(item)emit('toast',{text:message||t('field.discovered','Discovered {name}!',{name:item.name}),kind:'reward',record:item});
  });
  on('lucas:met',()=>{
    const gain=earn('lucas');
    if(gain)questComplete(t('questList.lucas','Visit Lucas, the Creator'),'+'+gain+' Agles');
  });
  on('game:start',()=>{
    lastCity='';
    try{if(Number(localStorage.getItem(scope()+'.questProgress'))&4)earn('lucas')}catch{}
    refreshPets();
  });
  setInterval(visit,2000);
  const flush=()=>{if(identity()&&load().pending.length)refreshPets()};
  setInterval(flush,60000);
  window.addEventListener('online',flush);
  window.addEventListener('storage',event=>{if(event.key===key)key=''});
}
