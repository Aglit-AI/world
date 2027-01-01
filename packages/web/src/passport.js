// World play pauses the adventure save. Keep stamps alongside Last visit,
// scoped to this browser and account. No coordinates or map search history.
import {t,htmlText,locale} from './i18n.js';
import {locationKey} from './worlds/earth/districts/atlas.js';
import {keepsakes,say} from './worlds/earth/districts/lanternBook.js';
import {visitLabel} from './maps/submaps/circulation.js';

const limit=500;
let owner, memory, temporary=false;
const label=value=>typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,180):'';
const fold=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
function stamps(key){
  if(key!==owner){owner=key;memory=[];temporary=false;}
  if(!temporary)try{
    const saved=JSON.parse(localStorage.getItem(key)||'[]');
    if(Array.isArray(saved))memory=saved.slice(0,limit).filter(s=>
      s&&label(s.name)&&typeof s.region==='string'&&Number.isSafeInteger(s.first)&&
      s.first>0&&Number.isSafeInteger(s.last)&&s.last>=s.first&&s.last<8640000000000000);
  }catch{temporary=true;}
  return memory;
}

// Called by the gameplay arrival banner only, never by map previews or searches.
export function stamp(location,name,region,update){
  name=label(name);region=label(region);
  if(!location||!name||/^[-+\d.]+\s*,\s*[-+\d.]+$/.test(name))return;
  const key=location+'.passport', rows=stamps(key), now=Date.now();
  const place=fold(name),area=fold(region);
  const same=s=>fold(s.name)===place;
  const existing=rows.find(s=>same(s)&&fold(s.region)===area);
  // Locality sometimes arrives later. Merge the provisional stamp into its
  // matching city without losing the original visit date.
  const provisional=region&&rows.find(s=>same(s)&&!s.region);
  if(update&&!provisional)return;
  if(existing&&!provisional&&existing===rows[0]&&now-existing.last<60000)return;
  const first=Math.min(now,existing?.first??now,provisional?.first??now);
  memory=[{name,region,first,last:now},...rows.filter(s=>s!==existing&&s!==provisional)].slice(0,limit);
  try{localStorage.setItem(key,JSON.stringify(memory));temporary=false;}
  catch{temporary=true;}
  return !existing && !provisional;
}

export function passport(host){
  const rows=stamps(locationKey()+'.passport');
  host.innerHTML=`<section class="passport">
    <div class="passport-head"><div><strong></strong><small></small></div>
      <input type="search" aria-label="${htmlText('passport.search','Search passport')}" placeholder="${htmlText('passport.placeholder','Search places or cities')}"></div>
    <div class="passport-pages scroll" tabindex="0" aria-label="${htmlText('passport.places','Visited places')}">
      <div class="passport-stamps"></div>
      <p role="status"></p>
    </div>
  </section>`;
  const find=s=>host.querySelector(s), input=find('input'),grid=find('.passport-stamps');
  find('strong').textContent=t('passport.visited',{one:'{count} place visited',other:'{count} places visited'},{count:rows.length});
  find('small').textContent=temporary?t('passport.session','Stored for this session only.'):
    t('passport.limit','Your {limit} most recent World stamps stay in this browser.',{limit});
  const date=new Intl.DateTimeFormat(locale,{year:'numeric',month:'short',day:'numeric'});
  const items=[...keepsakes(locationKey()),...rows].map(s=>{
    const card=document.createElement('article');
    card.className='passport-stamp';
    const hue=Array.from(s.region||s.name).reduce((n,c)=>n+c.codePointAt(0),0)%4;
    card.dataset.hue=hue;
    card.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor">
      <circle cx="32" cy="32" r="29" stroke-width="2" stroke-dasharray="2 2"/>
      <circle cx="32" cy="32" r="25"/><path d="M32 11l4 16 16 5-16 5-4 16-4-16-16-5 16-5Z"/>
      <path d="M32 11v21l-4-5Zm0 42V32l4 5ZM12 32h20l-4 5Zm40 0H32l4-5Z" fill="currentColor"/>
    </svg><div><h4></h4><p></p><small></small></div>`;
    card.querySelector('h4').textContent=visitLabel(s.name);
    card.querySelector('p').textContent=visitLabel(s.region,true)||'World';
    if(s.detail){
      card.querySelector('small').textContent=s.detail;
      if(s.toggle){
        const btn=document.createElement('button');btn.className='btn sm';
        const sync=()=>{btn.textContent=s.toggle.show?say('Hide light','Ocultar luz'):say('Show light','Mostrar luz')};
        btn.onclick=()=>{s.toggle.show=!s.toggle.show;s.toggle.save();sync()};
        sync();card.querySelector('div').append(btn);
      }
      return {card,search:fold(s.name+' '+s.region)};
    }
    const first=date.format(s.first),last=date.format(s.last);
    card.querySelector('small').textContent=first===last?first:t('passport.dates','First {first} · Last {last}',{first,last});
    return {card,search:fold(s.name+' '+s.region)};
  });
  function show(){
    const query=fold(input.value.trim());
    const matches=items.filter(item=>item.search.includes(query));
    grid.replaceChildren(...matches.map(item=>item.card));
    find('.passport-pages').scrollTop=0;
    find('[role=status]').textContent=!items.length?t('passport.first','Explore the World to collect your first stamp.'):
      !matches.length?t('passport.empty','No places match your search.'):'';
  }
  input.oninput=show;
  show();
}
