import {htmlText as msg} from './i18n.js';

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

export function mapBrowse(preview=false,address=msg('map.address','Address or place'),placeholder=msg('map.searchWorld','Search worldwide'),earth=false){
  return `<form><input type="search" aria-label="${address}" placeholder="${placeholder}" maxlength="180"><button type="submit" class="btn gold">${msg('map.search','Search')}</button></form>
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
        ${earth?`<button type="button" class="atlas-random" disabled>${msg('map.travelForMe',"I'm feeling lucky")}</button>`:''}
        <div class="atlas-pages" hidden>
          <button type="button" aria-label="${msg('map.previous','Previous page')}">‹</button>
          <span role="status" aria-live="polite" aria-atomic="true"></span>
          <button type="button" aria-label="${msg('map.next','Next page')}">›</button>
        </div>
      </div>`;
}

