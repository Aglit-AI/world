// Journal coverage is a read-only projection of published area pages.
// Do not load the global name catalogue, change discovery flags or place pins.
import {locale,t,number} from './i18n.js';
import {guideLabel} from './fieldLabels.js';
import {menuIcon} from './worldMenu.js';
import {speciesPager} from './speciesPager.js';
import {readPage,listPage} from './speciesReader.js';
import {surveyRows,cellRows} from './wildlife/grid.js';
import {regionalBirds} from './wildlife/birdRanges.js';
import {sightingsFor} from './sightingMap.js';
import {globe,areaName,gridPoint,legendItem,colors} from './journalGlobe.js';

const pageSize=10,spanish=locale.startsWith('es');
const groupOf=cl=>cl==='Aves'?'bird':cl==='Plantae'?'plant':'animal';
function element(tag,cls='',text=''){
  const el=document.createElement(tag);
  el.className=cls;
  if(text)el.textContent=text;
  if(tag==='button')el.type='button';
  return el;
}
function countLabel(p,sea){
  return sea?t('geo.taxa',{one:'{count} aquatic taxon',other:'{count} aquatic taxa'},p):
    t('geo.species',{one:'{count} species',other:'{count} species'},p);
}
function surveySpots(data,key){
  function count(values){
    if(key==='all')return values.reduce((a,n)=>a+n,0);
    return values[['bird','plant','animal'].indexOf(key)];
  }
  return [
    ...data.zones.map(([code,name,...n])=>({...gridPoint(code,360),name,count:count(n)})),
    ...data.surveys.map(([key,name,lat,lon,radius,...n])=>({key,name,lat,lon,radius,circle:true,count:count(n)}))
  ].filter(p=>p.count);
}
function nearest(data,origin){
  let best,score=Infinity;
  const {lat,lon}=Number.isFinite(origin?.lat)&&Number.isFinite(origin?.lon)?origin:{lat:0,lon:0};
  const cos=Math.cos(lat*Math.PI/180);
  function visit(p){
    const dx=((p.lon-lon+540)%360-180)*cos;
    const distance=Math.hypot(p.lat-lat,dx)-(p.radius||0)/111.2;
    if(distance<score){best=p;score=distance}
  }
  data.spots?.forEach(visit);
  data.counts?.forEach((count,i)=>{if(count)visit({...gridPoint(i,data.columns),count})});
  return best;
}
function credits(){
  const info=element('details','geo-credits');
  info.append(element('summary','',t('map.credits','Credits')));
  function source(label,url){
    const a=element('a','',label);
    a.href=url;a.rel='noopener noreferrer';a.target='_blank';info.append(a);
  }
  source('Natural Earth · 1:110m','https://www.naturalearthdata.com/');
  source('iNaturalist','https://www.inaturalist.org/');
  source('GBIF · CC0','https://www.gbif.org/occurrence/search');
  source('GeoNames · CC BY 4.0','https://www.geonames.org/');
  source('Imani et al. (2026) · eBird · Cornell Lab of Ornithology · GBIF','https://doi.org/10.15468/aomfnb');
  source('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
  source('eBird + GBIF',new URL('../assets/species/bird-credits.json',import.meta.url));
  source('OBIS · UNESCO',new URL('../assets/species/obis-credits.json',import.meta.url));
  source('OBIS · speciesgrids',new URL('../assets/species/sea-credits.json',import.meta.url));
  return info;
}
async function localRows(p,key,signal){
  if(key==='common'){
    const birds=await regionalBirds(p.lat,p.lon,signal);
    return birds.map(b=>[b.num,b.name,b.cl,b.family,b.en,b.es]);
  }
  const labels=new Map();
  // City pages have vetted common names. Keep the exact scientific name
  // where the wider survey has no translated entry.
  if(p.key){
    const book=await readPage('index.json',signal);
    const pages=await Promise.all(book.pages[p.key].map((_,i)=>listPage(p.key,i,spanish?'es':'en',signal)))
      .catch(()=>{signal.throwIfAborted();return []});
    for(const page of pages)for(const r of page)if(r[2])labels.set(r[1],r[2]);
  }
  const rows=p.key?await surveyRows(p.key,signal):await cellRows(p.code,signal);
  const unique=new Map();
  for(const [id,name,cl,family] of rows){
    if(!unique.has(name))unique.set(name,[id,name,cl,family,labels.get(name)]);
  }
  return [...unique.values()].filter(r=>key==='all'||groupOf(r[2])===key);
}
async function marineRows(p,offset,signal){
  const {seaSearch}=await import('./wildlife/seaCatalog.js');
  signal.throwIfAborted();
  const stream=await seaSearch('',signal,p,offset),rows=[];
  while(!stream.done&&rows.length<pageSize){
    for(const [id,name,en,es,,cl,family] of await stream.next()){
      rows.push([id,name,cl,family,en,es]);
      if(rows.length===pageSize)break;
    }
  }
  return rows;
}
const label=r=>(spanish&&guideLabel(r[5]))||guideLabel(r[4])||r[1];
export function speciesMap(host,state,here,openRegion){
  const panel=element('section','geo-panel'),tools=element('div','geo-tools nature-controls');
  const layer=element('select'),summary=element('strong'),legend=element('div','geo-key');
  const map=element('div','geo-map'),note=element('p','geo-note'),mapCol=element('div','geo-main');
  const side=element('section','geo-side'),heading=element('h2'),detail=element('p','geo-detail');
  const index=element('div','geo-list scroll'),pager=speciesPager(delta=>showPage(state.page+delta,true));
  const layers={
    common:t('geo.common','Common birds'),
    all:t('geo.all','All local surveys'),
    bird:t('geo.birds','Bird surveys'),
    plant:t('geo.plants','Plant surveys'),
    animal:t('geo.other','Other animal surveys'),
    sea:t('geo.sea','Aquatic records')
  };
  for(const [value,name] of Object.entries(layers))layer.add(new Option(name,value));
  layer.setAttribute('aria-label',t('geo.layer','Map layer'));
  layer.value=state.key||'common';
  summary.setAttribute('role','status');detail.setAttribute('role','status');
  tools.append(layer,summary);
  mapCol.append(tools,map,legend,note);
  side.append(heading,detail,index,pager.root,credits());
  panel.append(mapCol,side);
  host.replaceChildren(panel);
  let load,listing,paging,pool;
  const busy=()=>element('p','',t('nature.loading','Loading species…'));
  function retry(target,fn){
    const b=element('button','btn',t('discovery.retry','Try again'));
    b.onclick=fn;
    target.replaceChildren(element('p','',t('geo.error','These records could not load.')),b);
  }
  function choice(row){
    const [id,scientific,group,family]=row,name=label(row);
    const b=element('button','geo-choice'),text=element('span');
    text.append(element('b','',name),element('small','',name===scientific?family:scientific));
    b.append(text);b.insertAdjacentHTML('beforeend',menuIcon('Map'));
    b.title=t('discovery.locate','Show possible locations for {species}',{species:name});
    b.onclick=()=>{
      const range=sightingsFor(name,{scientific,group,preferredArea:state.area},'catalog_'+id);
      if(!range)return;
      state.scroll=index.scrollTop;state.focus=id;
      openRegion(range);
    };
    if(id===state.focus)b.setAttribute('aria-current','true');
    return b;
  }
  async function showPage(page,turn=false){
    paging?.abort();paging=new AbortController();
    const {signal}=paging;
    const p=state.area,sea=state.key==='sea';
    state.page=page;
    const offset=page*pageSize;
    if(turn){state.scroll=0;state.focus=null}
    pager.root.hidden=true;
    index.replaceChildren(busy());
    try{
      const rows=sea?await marineRows(p,offset,signal):pool.slice(offset,offset+pageSize);
      if(signal.aborted)return;
      const n=sea?p.count:pool.length;
      pager.update(page,Math.ceil(n/pageSize));
      index.replaceChildren(...rows.map(choice));
      index.scrollTop=state.scroll||0;
      const selected=index.querySelector('[aria-current]');
      if(selected||turn)(selected||index.firstElementChild)?.focus({preventScroll:true});
    }catch{if(!signal.aborted)retry(index,()=>showPage(page))}
  }
  async function showArea(p,restore=false){
    listing?.abort();paging?.abort();
    listing=new AbortController();
    const {signal}=listing,key=state.key;
    if(!restore)Object.assign(state,{page:0,focus:null,scroll:0});
    state.area=p;
    heading.textContent=areaName(p,key==='common'?256:360);
    const kind=p.circle?t('geo.survey','Local survey'):key==='common'?
      t('geo.birdCell','1.4° area'):t('geo.cell','1° area');
    detail.textContent=kind+' · '+countLabel(p,key==='sea');
    side.scrollTop=0;index.replaceChildren(busy());pager.root.hidden=true;
    try{
      if(key!=='sea'){
        const rows=await localRows(p,key,signal);
        if(signal.aborted)return;
        const sort=new Intl.Collator(locale,{sensitivity:'base'});
        pool=rows.sort((a,b)=>sort.compare(label(a),label(b)));
      }
      await showPage(state.page||0);
    }catch{if(!signal.aborted)retry(index,()=>showArea(p))}
  }
  async function change(restore=false){
    load?.abort();listing?.abort();paging?.abort();
    load=new AbortController();
    const {signal}=load,key=state.key=layer.value,sea=key==='sea',birds=key==='common';
    const stops=birds?[5,15]:sea?[50,500]:[25,150];
    if(!restore){state.focus=null;state.page=0;state.view={}}
    index.replaceChildren();map.replaceChildren(busy());pager.root.hidden=true;
    summary.textContent=heading.textContent=detail.textContent='';
    legend.replaceChildren();
    legend.append(element('b','',sea?t('geo.taxaKey','Taxa per area'):t('geo.speciesKey','Species per area')));
    legendItem(legend,colors[0],'1–'+number(stops[0]-1));
    legendItem(legend,colors[1],number(stops[0])+'–'+number(stops[1]-1));
    legendItem(legend,colors[2],number(stops[1])+'+');
    note.textContent=sea?t('geo.seaHint','Choose a 1° area to see aquatic records, including species only found in the guide.'):
      birds?t('geo.birdHint','Pick a 1.4° area to see common birds. Blank areas lack reports.'):
      t('geo.hint','Pick a circle for a local survey or a square for a 1° area. Each counts species separately.');
    try{
      const data=await readPage(sea?'journal-marine.bin':'journal-coverage.bin',signal);
      if(signal.aborted)return;
      const records=sea?{counts:data,columns:360}:birds?{counts:data.birds,columns:256}:{spots:surveySpots(data,key)};
      const count=records.spots?.length??records.counts.reduce((n,c)=>n+(c>0),0);
      summary.textContent=t('geo.areas',{one:'{count} mapped area',other:'{count} mapped areas'},{count});
      const active=restore&&state.area||nearest(records,state.area||here);
      map.replaceChildren();
      await globe(map,signal,{...records,stops,active,camera:state.view??={},title:layers[key],
        describe:p=>areaName(p,records.columns||360)+' · '+countLabel(p,sea),pick:p=>showArea(p)});
      if(!signal.aborted)showArea(active,restore);
    }catch{if(!signal.aborted)retry(map,()=>change())}
  }
  layer.onchange=()=>change();
  change(true);
  if(!state.focus)layer.focus({preventScroll:true});
  return ()=>{load?.abort();listing?.abort();paging?.abort();panel.remove()};
}
