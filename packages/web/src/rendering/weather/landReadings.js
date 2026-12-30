import {shortDistance} from '../../distance.js';
import {number,t} from '../../i18n.js';

// Temperature follows the browser, independent of the in-game language
// and destination. Honor a Unicode unit override before CLDR weather defaults.
function prefersFahrenheit(){
  const tag=globalThis.navigator?.languages?.[0]||globalThis.navigator?.language||'';
  const unit=tag.match(/-mu-(fahrenhe|celsius)\b/i)?.[1];
  if(unit)return unit.toLowerCase()==='fahrenhe';
  let region=tag.match(/-rg-([a-z]{2})zzzz\b/i)?.[1];
  if(!region){
    try{region=new Intl.Locale(tag).maximize().region}
    catch{region=tag.match(/-([a-z]{2})\b/i)?.[1]}
  }
  return /^(BS|BZ|KY|PR|PW|US)$/i.test(region);
}
const fahrenheit=prefersFahrenheit();
export function formatTemperature(c){
  return (Number.isFinite(c)?number(Math.round(fahrenheit?c*1.8+32:c)||0):'—')+(fahrenheit?'°F':'°C');
}
export function landReadings(hud,real,elevation){
  if(!real){
    if(hud.land){hud.skyTime.before(hud.skyIc);hud.land.remove();hud.land=null}
    return;
  }
  if(!hud.land){
    hud.land=document.createElement('span');
    hud.land.className='sky-land';
    hud.land.innerHTML='<span></span><svg width="16" height="12" viewBox="0 0 20 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6"><path d="M1 13 8 1l4 7 3-4 4 9Z M5 6l3 1 2-2"/></svg><span></span>';
    hud.land.prepend(hud.skyIc);
    hud.skyWx.after(hud.land);
  }
  const c=real.climate?.temperatureC,meters=elevation??real.landElevation?.();
  const temp=formatTemperature(c);
  const height=shortDistance(meters);
  if(hud.land.children[1].textContent!==temp)hud.land.children[1].textContent=temp;
  if(hud.land.lastChild.textContent!==height)hud.land.lastChild.textContent=height;
  const desc=t('dive.elevation','Elevation')+' '+height;
  if(hud.land.lastChild.title!==desc){
    hud.land.lastChild.title=desc;
    hud.land.lastChild.setAttribute('aria-label',desc);
  }
}

// A narrow map can shorten the city, but keep the state in view.
export function showLocality(el,label){
  if(el._s===label)return;
  el._s=label;
  el.title=label;
  if(!/, [A-Z]{2}$/.test(label)){
    el.textContent=label;
    return;
  }
  const city=document.createElement('span');
  city.textContent=label.slice(0,-4);
  el.replaceChildren(city,label.slice(-4));
}
