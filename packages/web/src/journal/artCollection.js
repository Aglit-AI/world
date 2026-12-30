import {t, htmlText, locale, localize} from '../i18n.js';
import {artDirectory,browseArt,searchArt} from '../worlds/earth/districts/artLibrary.js';
import {artTerms} from '../worlds/earth/districts/artCredits.js';
import {locationKey} from '../worlds/earth/districts/atlas.js';
import {emit} from '../core.js';
import {artSketch} from '../worlds/earth/districts/artThumbnail.js';

// One stamp per catalog ID, even for series with several viewing points.
// Match Passport's account and guest boundaries without evicting place stamps.
const session=new Set();
const keyFor=id=>locationKey()+'.art.'+id;
function viewed(key){
  if(session.has(key))return true;
  try{return localStorage.getItem(key)==='1'}catch{return false}
}
export function artRecorded(id) {
  return viewed(keyFor(id));
}

// Keep old one-byte discoveries intact. The regional catalogue streams in
// pages, so remember just the display text needed for an offline Journal.
const descriptions = new Map();
function description(key) {
  let entry = descriptions.get(key);
  if (!entry) {
    try { entry = JSON.parse(localStorage.getItem(key+'.label')); } catch {}
  }
  return entry && typeof entry.name === 'string' ? entry : null;
}
// Small inputs for the offline miniature. Never save the streamed mesh,
// a whole catalog page, or a region's models in the player's journal.
function sizes(work) {
  const out={};
  for (const name of ['height','estimatedHeight','width','depth','radius']) {
    const n=work?.[name];
    if (Number.isFinite(n) && n>0) out[name]=n;
  }
  return out;
}
function rememberLabel(key, work) {
  const name = work.title || work.name;
  const detail = [work.artist,work.place].filter(Boolean).join(' · ') || work.type || 'Art';
  const row = {name,detail,type:work.type || '',fact:work.fact};
  if (work.view && work.center) Object.assign(row,{
    view:work.view,center:work.center,pitch:work.pitch,yaw:work.yaw
  });
  // A few regional sculptures use the original viewing pose to orient their
  // geometry. Keep only the small builder inputs for revisiting the work.
  if (work.gallery) Object.assign(row,{gallery:work.gallery,exhibit:work.id});
  if (work.model) Object.assign(row,{model:work.model,pose:work.pose,material:work.material,sizes:sizes(work)});
  descriptions.set(key,row);
  try { localStorage.setItem(key+'.label', JSON.stringify(row)); } catch {}
  return row;
}

// Thumbnails are a bounded, disposable cache. Never displace a discovery
// stamp or a journey save just to keep its picture.
let imageOwner, photos;
function pictures() {
  const owner = locationKey()+'.art-photos';
  if (owner !== imageOwner) {
    imageOwner = owner;
    photos = new Map();
    try {
      const saved = JSON.parse(localStorage.getItem(owner));
      if (Array.isArray(saved)) for (const row of saved.slice(-64)) {
        if (Array.isArray(row) && typeof row[0] === 'string' && typeof row[1] === 'string' &&
            /^data:image\/jpeg;base64,[\w+/=]+$/.test(row[1])) photos.set(row[0],row[1]);
      }
    } catch {}
  }
  return photos;
}
export function artThumbnail(id, work) {
  return pictures().get(id) || artSketch(id,work?.type || description(keyFor(id))?.type || '');
}

export function collectArt(id, work, takePhoto) {
  const key = keyFor(id), fresh = !viewed(key);
  if (fresh) {
    try { localStorage.setItem(key,'1'); } catch { session.add(key); }
  }
  rememberLabel(key,work);
  const label = localize('art',id,work,['title','name']);
  const name = label.title || label.name;
  if (!fresh && pictures().has(id)) return;
  takePhoto(image => {
    if (key !== keyFor(id)) return;
    if (image) {
      const cache = pictures();
      cache.set(id,image);
      if (cache.size > 64) cache.delete(cache.keys().next().value);
      try { localStorage.setItem(imageOwner,JSON.stringify([...cache])); } catch {}
    }
    if (!fresh) return;
    const record = {id,name,kind:'art',image:image || artThumbnail(id,work)};
    emit('journal:recorded',{tab:'art',...record});
    emit('toast',{text:t('art.recorded','{name} recorded in Art.',{name}),kind:'good',record});
  });
}

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
    Math.abs(point[0]) <= 85 && Math.abs(point[1]) <= 180;
}
export function recordedArt(catalog) {
  const prefix = keyFor(''), keys = new Set(session);
  try {
    for (let i=0; i<localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix) && !key.endsWith('.label')) keys.add(key);
    }
  } catch {}
  const entries = [];
  for (const key of keys) {
    if (!key.startsWith(prefix) || !viewed(key)) continue;
    const id = key.slice(prefix.length);
    const work = Object.hasOwn(catalog,id) ? catalog[id] : description(key);
    const label = localize('art',id,work || {},['title','name','fact']);
    const name = label.title || label.name || id.replace(/[-_]+/g,' ');
    const detail = work?.detail || [work?.artist,work?.place].filter(Boolean).join(' · ') || 'Art';
    const note = typeof label.fact === 'string' ? label.fact : '';
    const destination = work && validPoint(work.view) && validPoint(work.center)
      ? {name,view:work.view,center:work.center,gallery:work.gallery,exhibit:work.exhibit,pitch:Number.isFinite(work.pitch)?work.pitch:undefined} : null;
    entries.push({id,name,note,destination,model:work?.model,pose:work?.pose,yaw:work?.yaw,
      material:work?.material,sizes:work?.sizes?sizes(work.sizes):undefined,detail:note?'':detail==='Art'?t('menu.art','Art'):detail,kind:'art'});
  }
  return entries.sort((a,b) => a.name.localeCompare(b.name,locale));
}

export function artMapButton(button,name,show) {
  button.type='button';
  button.textContent=t('art.showMap','Show on map');
  button.setAttribute('aria-label',t('art.showOnMap','Show {name} on map',{name}));
  button.onclick=show;
}

// Only the small built-in catalog is resident. Regional rows are fetched as
// needed and discovery flags are read only for cards about to be displayed.
export function artCollection(host,catalog,showOnMap){
  const prefix=locationKey()+'.art.',size=20;
  const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const core=Object.entries(catalog);
  const terms=core.map(([id,work])=>fold(artTerms(work)+' '+artTerms(localize('art',id,work,['title','name','type','material','place']))));
  host.innerHTML=`<section class="passport">
    <div class="passport-head">
      <div><strong></strong><small></small></div>
      <input type="search" autocomplete="off" aria-label="${htmlText('art.search','Find art by title, artist or place')}" placeholder="${htmlText('art.placeholder','Title, artist or place')}">
    </div>
    <div class="passport-pages scroll" tabindex="0" aria-label="${htmlText('art.collection','Art collection')}">
      <div class="passport-stamps"></div>
    </div>
    <div class="passport-head" data-art-pages>
      <button type="button" class="btn sm">${htmlText('common.previous','Previous')}</button>
      <span role="status" aria-live="polite"></span>
      <button type="button" class="btn sm" data-art-retry hidden>${htmlText('common.retry','Retry')}</button>
      <button type="button" class="btn sm">${htmlText('common.next','Next')}</button>
    </div>
  </section>`;
  const input=host.querySelector('input'),grid=host.querySelector('.passport-stamps');
  const title=host.querySelector('strong'),note=host.querySelector('small');
  const pages=host.querySelector('[data-art-pages]'),status=pages.querySelector('span');
  const [prev,retry,next]=pages.querySelectorAll('button');
  const mounted=host.isConnected;
  const history=[];
  let query='',local=core,total=null,timer,request,observer;
  let page={first:0,cursor:0},following=null;

  function current(){
    return host.contains(grid)&&(!mounted||host.isConnected)&&locationKey()+'.art.'===prefix;
  }
  function cancel(){
    clearTimeout(timer);
    request?.abort();
    observer?.disconnect();
  }

  // A search cursor is opaque, unlike the displayed result number. Keep just
  // those two numbers per visited page so Back never searches from the start.
  async function read(signal){
    const {first,cursor}=page;
    const rows=local.slice(first,first+size);
    const room=size-rows.length;
    let more=null;
    if(!query){
      if(room&&cursor<total){
        const batch=await browseArt(cursor,room,signal);
        if(!batch.length)throw new Error('Empty regional art page');
        rows.push(...batch);
      }
      if(first+rows.length<local.length+total){
        more=Math.max(0,first+rows.length-local.length);
      }
    }else if(first+rows.length<local.length){
      more=cursor;
    }else if(total){
      // When the core fills the page exactly, probe for one remote match.
      // Keep the previous cursor so that match starts the following page.
      const result=await searchArt(query,cursor,room||1,signal);
      if(room)rows.push(...result.rows);
      more=!room&&result.rows.length?cursor:result.next;
    }
    return {rows,more};
  }

  function render(rows,more,failed){
    const first=page.first,last=first+rows.length;
    following=more===null?null:{first:last,cursor:more};
    const cards=document.createDocumentFragment();
    let count=0,temporary=false;
    for(const [id,work] of rows){
      const key=prefix+id,found=viewed(key);
      if(found){
        count++;
        if(!description(key))rememberLabel(key,work);
      }
      if(session.has(key))temporary=true;
      const card=document.createElement('article');
      card.className='passport-stamp';
      card.dataset.hue=found?'0':'2';
      card.innerHTML=`<div><small></small><h4></h4><p></p></div>`;
      const label=localize('art',id,work,['name','title','hint','fact']);
      const name=label.title||label.name;
      card.querySelector('small').textContent=found?t('art.found','✓ Discovered'):t('art.hidden','Undiscovered');
      card.querySelector('h4').textContent=name;
      card.querySelector('p').textContent=found?label.fact:label.hint;
      if(showOnMap&&work.view&&work.center){
        const btn=document.createElement('button');
        btn.className='btn sm';btn.style.marginTop='.5em';
        artMapButton(btn,name,()=>{if(current())showOnMap(id,work)});
        card.firstElementChild.append(btn);
      }
      cards.append(card);
    }
    grid.replaceChildren(cards);
    grid.parentElement.scrollTop=0;
    const heading=total===null?t('art.collection','Art collection'):
      t('art.total',{one:'{count} work',other:'{count} works'},{count:core.length+total});
    title.textContent=rows.length?t('art.progress','{heading} · {found} of {total} discovered on this page',
      {heading,found:count,total:rows.length}):heading;
    note.textContent=temporary?t('art.session','Some discoveries are saved for this session only.'):
      t('art.collect','Choose “Record” at a site to add its art to the Journal.');
    prev.disabled=!history.length;
    next.disabled=!following;
    retry.hidden=!failed;
    retry.style.display=failed?'':'none';
    const range={first:first+1,last,total:core.length+total};
    status.textContent=failed?t('art.error','Couldn’t load more art.'):rows.length?
      (query?t('art.matches','{first}–{last}',range):t('art.range','{first}–{last} of {total}',range)):
      following?t('art.pageEmpty','No matches on this page'):t('art.empty','No matching art');
    grid.removeAttribute('aria-busy');
  }

  function load(delay=0){
    cancel();
    const controller=new AbortController();
    request=controller;
    const {signal}=controller;
    // The collection can be replaced by a different passport tab while a
    // search is still in flight. Observe only direct removals while loading.
    observer=new MutationObserver(()=>{if(!current())cancel()});
    observer.observe(host,{childList:true});
    if(host.parentElement)observer.observe(host.parentElement,{childList:true});
    grid.setAttribute('aria-busy','true');
    prev.disabled=next.disabled=true;
    retry.hidden=true;
    retry.style.display='none';
    status.textContent=query?t('common.searching','Searching…'):t('common.loading','Loading…');
    timer=setTimeout(async()=>{
      try{
        if(signal.aborted||!current())return;
        if(total===null){
          const directory=await artDirectory();
          if(signal.aborted||!current())return;
          total=directory.total;
        }
        const {rows,more}=await read(signal);
        if(!signal.aborted&&current())render(rows,more,false);
      }catch{
        if(!signal.aborted&&current()){
          // Keep local map previews available when the regional index is offline.
          const rows=local.slice(page.first,page.first+size);
          render(rows,page.first+rows.length<local.length?0:null,true);
        }
      }finally{
        if(request===controller)observer.disconnect();
      }
    },delay);
  }
  prev.onclick=()=>{if(history.length){page=history.pop();load()}};
  next.onclick=()=>{if(following){history.push(page);page=following;load()}};
  retry.onclick=()=>load();
  input.onkeydown=e=>{
    if(e.key!=='Escape')e.stopPropagation();
    if(e.key==='Enter'&&!e.isComposing)load();
  };
  input.oninput=()=>{
    const value=fold(input.value);
    if(value===query)return;
    query=value;
    const words=query.split(' ');
    local=query?core.filter((_,i)=>words.every(w=>terms[i].includes(w))):core;
    grid.replaceChildren();
    title.textContent=t('art.collection','Art collection');
    history.length=0;
    page={first:0,cursor:0};
    load(query?200:0);
  };
  load();
}
