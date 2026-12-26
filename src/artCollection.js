import {locationKey} from './berkeley/atlas.js';
import {emit} from './core.js';

// One stamp per catalog ID, even for series with several viewing points.
// Match Passport's account and guest boundaries without evicting place stamps.
const session=new Set();
const keyFor=id=>locationKey()+'.art.'+id;
function viewed(key){
  if(session.has(key))return true;
  try{return localStorage.getItem(key)==='1'}catch{return false}
}
export function collectArt(id){
  const key=keyFor(id);
  if(viewed(key))return;
  try{localStorage.setItem(key,'1')}catch{session.add(key)}
  emit('toast',{text:'Added to Collections · Art',kind:'info'});
}

export function artCollection(host,catalog){
  const works=Object.entries(catalog).map(([id,work])=>({work,found:viewed(keyFor(id))}));
  const count=works.filter(row=>row.found).length;
  host.innerHTML=`<section class="passport">
    <div class="passport-head"><div><strong></strong><small></small></div></div>
    <div class="passport-pages scroll" tabindex="0" aria-label="Art collection">
      <div class="passport-stamps"></div>
    </div>
  </section>`;
  host.querySelector('strong').textContent=count+' of '+works.length+' works discovered';
  const temporary=Object.keys(catalog).some(id=>session.has(keyFor(id)));
  host.querySelector('small').textContent=(count<works.length?'Choose “View artwork” near a work to add it here. ':'')+
    (temporary?'Some discoveries are saved for this session only.':'Saved in this browser.');
  const grid=host.querySelector('.passport-stamps');
  for(const {work,found} of works.sort((a,b)=>b.found-a.found)){
    const card=document.createElement('article');
    card.className='passport-stamp';
    card.dataset.hue=found?'0':'2';
    card.innerHTML=`<div><small></small><h4></h4><p></p></div>`;
    card.querySelector('small').textContent=found?'✓ Discovered':'Undiscovered';
    card.querySelector('h4').textContent=found?work.name:work.type[0].toUpperCase()+work.type.slice(1);
    card.querySelector('p').textContent=[found&&work.artist,found&&work.year,found&&work.material,work.place].filter(Boolean).join(' · ');
    if(found){
      const fact=document.createElement('p');
      fact.textContent=work.fact;
      card.firstElementChild.append(fact);
      if(work.source){
        const source=document.createElement('small');
        source.textContent='Source · '+new URL(work.source).hostname.replace(/^www\./,'');
        card.firstElementChild.append(source);
      }
    }
    grid.append(card);
  }
}
