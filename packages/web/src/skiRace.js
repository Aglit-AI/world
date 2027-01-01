import {emit} from './core.js';
import {locationKey} from './worlds/earth/districts/atlas.js';
import {locale,t} from './i18n.js';
const say=(en,es)=>locale.startsWith('es')?es:en;
const key=()=>locationKey()+'.rubyHill';
const seconds=ms=>(ms/1000).toFixed(3)+' s';
let run,lastRace,target=0,owner='';
function best(){
  try{return Number(localStorage.getItem(key()))||0}catch{return 0}
}
export function raceControls(host){
  const row=document.createElement('div');
  row.className='quest-buttons';
  const field=document.createElement('input'),accept=document.createElement('button'),status=document.createElement('p');
  field.placeholder='RH-12345';
  field.maxLength=10;
  field.size=10;
  field.setAttribute('aria-label',say('Race code','Código de carrera'));
  accept.className='btn sm';
  accept.textContent=say('Accept challenge','Aceptar reto');
  status.role='status';
  const cancel=document.createElement('button');
  cancel.className='btn sm';
  cancel.textContent=t('quests.cancel','Cancel challenge');
  cancel.onclick=()=>{target=0;field.value='';display();field.focus()};
  function display(){
    cancel.hidden=owner!==key()||!target;
    status.textContent=owner===key()&&target?say('Time to beat · ','Tiempo a superar · ')+seconds(target):'';
  }
  accept.onclick=()=>{
    const ms=Number(/^RH-(\d{4,6})$/i.exec(field.value.trim())?.[1]);
    if(!(ms>=6900&&ms<600000)){
      status.textContent=say('Enter a Ruby Hill code like RH-12345.','Escribe un código como RH-12345.');
      return;
    }
    target=ms;owner=key();display();
  };
  display();
  row.append(field,accept,cancel);
  if(lastRace?.owner===key()){
    const last=document.createElement('p');
    last.textContent=say('Last run · ','Última bajada · ')+lastRace.text;
    host.append(last);
  }
  const time=best();
  if(time){
    const label=document.createElement('p');
    label.textContent=t('quests.best','Personal best')+' · '+seconds(time);
    host.append(label);
    const copy=document.createElement('button'),code='RH-'+time;
    copy.className='btn sm';
    copy.textContent=say('Copy challenge','Copiar reto')+' · '+code;
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(code);status.textContent=say('Copied','Copiado')+' · '+code}
      catch{status.textContent=code}
    };
    row.append(copy);
  }
  host.append(row,status);
}
export function cancelRace(){run=null}
export function skiGate(s){
  if(!run){
    if(s<=3)run={last:s,index:0,key:key(),goal:owner===key()?target:0};
    else return;
  }
  if(run.key!==key()||Math.abs(s-run.last)>5){cancelRace();return}
  const gate=[3,20,38,56,74,94][run.index];
  const previous=run.last;
  run.last=s;
  if(previous>gate||s<gate||s===previous)return;
  const now=performance.now();
  if(!run.index)run.start=now;
  if(++run.index!==6)return;
  const ms=Math.round(now-run.start),goal=run.goal,won=goal&&ms<goal;
  cancelRace();
  if(ms<6900||ms>=600000)return;
  const prior=best();
  if(!prior||ms<prior)try{localStorage.setItem(key(),String(ms))}catch{}
  emit('world:viewpoint',{id:'ruby_run'});
  if(won){target=0;emit('world:viewpoint',{id:'ruby_duel'})}
  const result=won?t('quests.beat','Challenge won!'):goal===ms?t('quests.tie','Tie'):
    goal?t('quests.behind','Behind by {time}',{time:seconds(ms-goal)}):
    prior&&ms<prior?t('quests.faster','Faster by {time}',{time:seconds(prior-ms)}):
    prior?'Ruby Hill':t('quests.best','Personal best');
  lastRace={owner:key(),text:result+' · '+seconds(ms)+' · RH-'+ms};
}
