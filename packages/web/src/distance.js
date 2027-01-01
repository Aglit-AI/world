import {G} from './core.js';
import {locale,number} from './i18n.js';

// Only convert at display time. The browser's measurement override takes
// priority over region, independent of the game's language and destination.
function browserMiles(){
  const tag=globalThis.navigator?.languages?.[0]||globalThis.navigator?.language||'';
  const system=tag.match(/-ms-(metric|ussystem|uksystem)\b/i)?.[1];
  if(system)return system.toLowerCase()!=='metric';
  let region=tag.match(/-rg-([a-z]{2})zzzz\b/i)?.[1];
  if(!region){
    try{region=new Intl.Locale(tag).maximize().region}
    catch{region=tag.match(/-([a-z]{2})\b/i)?.[1]}
  }
  return /^(US|GB|LR|MM|AS|GU|MP|VI)$/i.test(region);
}
const autoMiles=browserMiles();
export function miles(){
  const choice=G.settings?.distanceUnits;
  return choice==='miles'||(choice!=='kilometers'&&autoMiles);
}

export function roadSpeed(mps){
  const mi=miles();
  return number(Math.round(mps*(mi?1/.44704:3.6)))+(mi?' mph':' km/h');
}
export const launchLabel=()=>miles()?'0–60 mph':'0–100 km/h';

export function shortValue(meters,digits=0){
  const value=miles()?meters/.3048:meters,scale=10**digits;
  return Number.isFinite(meters)?number(Math.round(value*scale)/scale||0):'—';
}
export function shortDistance(meters,digits=0){
  return shortValue(meters,digits)+(miles()?' ft':' m');
}

export function distanceKm(km){
  const mi=miles(),value=mi?km/1.609344:km;
  if(Math.abs(value)<1)return shortDistance(km*1000);
  return number(Math.abs(value)<10?Math.round(value*10)/10:Math.round(value))+(mi?' mi':' km');
}

// Cache compact formatters for the flight HUD, which updates during motion.
const compact=[];
export function compactKm(km,digits=2){
  const mi=miles(),value=mi?km/1.609344:km;
  const format=compact[digits]??=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:digits});
  return format.format(value)+(mi?' mi':' km');
}
