import {t,htmlText as msg} from '../i18n.js';

// Build a fresh URL so invites, account state and QA flags stay private.
export function addViewShare(actions,readView){
  const button=document.createElement('button');
  button.type='button';
  button.className='atlas-share';
  button.title=t('map.shareView','Copy link to current view');
  button.setAttribute('aria-label',button.title);
  button.innerHTML=`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <path d="M8.6 10.5l6.8-4m-6.8 7l6.8 4"/></svg>`;
  const feedback=document.createElement('span');
  feedback.className='atlas-share-status';
  feedback.setAttribute('role','status');
  actions.prepend(button,feedback);
  let timer;
  button.onclick=async()=>{
    const url=new URL('/',location.origin);
    url.search=new URLSearchParams(readView());
    clearTimeout(timer);
    feedback.replaceChildren();
    try{
      await navigator.clipboard.writeText(url.href);
    }catch{
      // Some WebViews suppress JavaScript prompts. Keep the URL selectable in Maps.
      const link=document.createElement('input');
      link.readOnly=true;
      link.value=url.href;
      link.setAttribute('aria-label',button.title);
      link.onclick=()=>link.select();
      link.onblur=()=>feedback.replaceChildren();
      feedback.replaceChildren(t('map.manualCopy','Select and copy the teleport link'),link);
      link.focus();
      link.select();
      return;
    }
    feedback.textContent=t('map.copiedView','Copied teleport link to clipboard');
    timer=setTimeout(()=>feedback.textContent='',3000);
  };
}

export function mapNav(){
  return `<div class="atlas-nav"><button aria-label="${msg('map.zoomIn','Zoom in')}">+</button><button aria-label="${msg('map.zoomOut','Zoom out')}">−</button><button aria-label="${msg('map.me','Center on player')}">◎</button></div>`;
}

export function mapTrip(){
  return `<div class="atlas-trip" hidden>
        <canvas class="atlas-preview" width="216" height="120" role="img" hidden></canvas>
        <div class="atlas-place" role="status">
          <div class="atlas-destination"></div>
          <div class="atlas-guide" hidden></div>
          <small class="atlas-context"></small>
        </div>
        <button class="btn gold atlas-travel" type="button">${msg('map.travel','Travel')}</button>
        <button class="atlas-cancel" type="button" aria-label="${msg('map.clear','Clear destination')}">×</button>
      </div>`;
}

export function mapBrowse(preview=false,address=msg('map.address','Address or place'),placeholder=msg('map.searchWorld','Search places worldwide'),earth=false){
  return `<form class="${earth?'atlas-search':''}"><input type="search" aria-label="${address}" placeholder="${placeholder}" maxlength="180"><button type="submit" class="btn gold">${msg('map.search','Search')}</button>
        ${earth?`<button type="button" class="atlas-random" disabled>${msg('map.travelForMe',"I'm feeling lucky")}</button>`:''}
      </form>
      <div class="atlas-browse" role="group" aria-label="${msg('map.browse','Browse destinations')}">
        ${earth?'':`<button type="button" class="atlas-nearby" aria-pressed="true">${msg('map.nearby','Nearby')}</button>`}
        <button type="button" class="atlas-popular" aria-label="${msg('map.popularPlaces','Popular places')}" aria-pressed="false">${msg('map.popular','Popular')}</button>
        <button type="button" class="atlas-favorites" aria-pressed="false" ${preview?'hidden':''}>${msg('map.favorites','Favorites')}</button>
        <select class="atlas-filter" aria-label="${msg('map.category','Popular place category')}" hidden>
          <option value="">${msg('map.all','All places')}</option><option value="Underwater">${msg('map.category.Underwater','Underwater')}</option><option value="Trails">${msg('map.category.Trails','Trails')}</option><option value="Gardens">${msg('map.category.Gardens','Gardens')}</option>
          <option value="Art">${msg('map.category.Art','Art')}</option><option value="Sights">${msg('map.category.Sights','Sights')}</option><option value="Cities">${msg('map.category.Cities','Cities')}</option><option value="Campuses">${msg('map.category.Campuses','Campuses')}</option><option value="Offices">${msg('map.category.Offices','Offices')}</option><option value="Transit">${msg('map.category.Transit','Transit')}</option><option value="Malls">${msg('map.category.Malls','Malls')}</option>
        </select>

      </div>
      <div class="atlas-status" role="status"></div>
      <div class="atlas-list scroll"></div>
      <div class="atlas-footer">
        <div class="atlas-pages" hidden>
          <button type="button" aria-label="${msg('map.previous','Previous page')}">‹</button>
          <span role="status" aria-live="polite" aria-atomic="true"></span>
          <button type="button" aria-label="${msg('map.next','Next page')}">›</button>
        </div>
      </div>`;
}

