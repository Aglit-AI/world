// Same ownership and lifetime as the World passport. Never store peer identities.
import {locale} from '../../../i18n.js';
export const say=(en,es)=>locale.startsWith('es')?es:en;
const cache=new Map();
export function book(owner){
  const key=owner+'.northstar.v1';
  if(cache.has(key))return cache.get(key);
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const page={best480:Number.isFinite(saved.best480)&&saved.best480>0?saved.best480:0,lights:saved.lights&7,best:Number.isFinite(saved.best)&&saved.best>0?saved.best:0,
    medal:saved.medal===true,show:saved.show!==false,
    save(){
      try{localStorage.setItem(key,JSON.stringify(this))}catch{this.temporary=true}
    }};
  cache.set(key,page);
  return page;
}
export function keepsakes(owner){
  const p=book(owner),items=[];
  if(p.lights)items.push({name:say('Lantern fragments','Fragmentos del farol'),region:'Northstar',detail:[1,2,4].filter(i=>p.lights&i).length+' / 3'});
  if(p.best||p.best480)items.push({name:say('Nightfall skis','Esquís del ocaso'),region:'Northstar',detail:[[480,p.best480],[200,p.best]].filter(([,ms])=>ms).map(([m,ms])=>m+' m · '+(ms/1000).toFixed(2)+' s').join(' / ')});
  if(p.lights===7)items.push({name:say('Mira’s lantern','Farol de Mira'),region:'Northstar',detail:say('Companion light','Luz acompañante'),toggle:p});
  if(p.medal)items.push({name:say('Summit gold','Oro de la cumbre'),region:'Northstar',detail:say('Beat Sol · 23 s','Superaste a Sol · 23 s')});
  return items;
}
