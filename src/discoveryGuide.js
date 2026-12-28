// This list is a projection of the current journey. Viewing a range or
// travelling never sets a discovery flag or stores a copy of the catalogue.
import {locale,number,t} from './i18n.js';
import {fieldEntries} from './fieldJournal.js';
import {journalId} from './animalIdentity.js';
import {guideLabel,plantLabel} from './fieldLabels.js';
import {plantGuide} from './plantNotes.js';
import {plantId} from './berkeley/plantIdentity.js';
import {readPage,listPage} from './speciesReader.js';
import {cellAt,cellRows,surveyRows} from './wildlife/grid.js';
import {regionalBirds} from './wildlife/birdRanges.js';
import {inArea} from './wildlife/distribution.js';
import {sightingsFor} from './sightingMap.js';
import {menuIcon} from './worldMenu.js';
import {speciesPager} from './speciesPager.js';

const size=12,spanish=locale.startsWith('es');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const kind=group=>group==='Plantae'?'plant':group==='Aves'?'bird':'animal';
function node(tag,style,text){
  const el=document.createElement(tag);
  if(style)el.className=style;
  if(text)el.textContent=text;
  if(tag==='button')el.type='button';
  return el;
}
function unseen(){
  const ids=new Set(),names=new Set();
  for(const row of fieldEntries('animals')){
    ids.add(row.id);
    if(row.taxon)names.add(row.taxon);
  }
  for(const row of fieldEntries('plants')){
    if(row.catalog)ids.add('catalog_'+row.catalog);
    names.add(row.id);
    const scientific=plantGuide(row.id).scientific;
    if(scientific)names.add(scientific);
  }
  const isUnseen=([id,sci,group])=>{
    if(names.has(sci)||ids.has('catalog_'+id))return false;
    if(group==='Plantae')return !names.has(plantId(sci));
    return !ids.has(journalId('catalog_'+id,{taxon:sci}));
  };
  // Records only accumulate during a journey. New journeys reset menu state.
  return {isUnseen,recorded:ids.size+names.size};
}

// A checkpoint is the start of one catalogue batch plus the offset of the
// first eligible species. Back from Maps can seek there without retaining
// the preceding rows or replaying their requests.
async function marinePage(query,mark,isUnseen,signal){
  const {seaSearch,seaSpec}=await import('./wildlife/seaCatalog.js');
  signal.throwIfAborted();
  const stream=await seaSearch(query,signal,null,mark?.position);
  const part=[];
  let skip=mark?.skip||0;
  while(!stream.done){
    const position=stream.position,batch=await stream.next();
    signal.throwIfAborted();
    for(let i=skip;i<batch.length;i++){
      const row=batch[i],[id,sci,en,es,group,cl,family]=row;
      if(!['plant','animal','bird'].includes(group)||seaSpec(row).guideOnly)continue;
      const info=[id,sci,group==='plant'?'Plantae':cl,family,en,es];
      if(!isUnseen(info))continue;
      if(part.length===size)return {part,next:{position,skip:i}};
      part.push(info);
    }
    skip=0;
  }
  return {part};
}

// These plantings are part of World’s fitted Durant garden, separate from
// the regional wildlife survey. The pin is the shared public approach.
const garden={name:'Durant Hall · Berkeley',lat:37.87093,lon:-122.25989,radius:.15,zoom:17};
function addGarden(rows){
  for(const key of ['Cork Oak','Saucer magnolia','Yellow fortnight lily']){
    const scientific=plantGuide(key).scientific;
    if(!scientific)continue;
    const other=rows.get(scientific);
    if(!other)rows.set(scientific,[key,scientific,'Plantae','',plantLabel(key),'',[garden]]);
    else rows.set(scientific,[...other.slice(0,6),[garden],true]);
  }
}

async function regional(book,area,point,group,signal){
  const rows=new Map();
  if(area==='world'){
    // Only the explicit worldwide view reads these compact name indexes.
    const sheets=await Promise.all((group?[group]:['bird','animal','plant']).map(key=>readPage('discover-'+key+'.bin',signal)));
    for(const sheet of sheets)for(const row of sheet)rows.set(row[1],row);
    if(!group||group==='plant')addGarden(rows);
  }else{
    const {lat,lon}=point,keys=book.keys.filter((k,i)=>inArea(book.cities[i],lat,lon));
    const labels=new Map();
    const reads=keys.map(async key=>{
      const parts=await Promise.all(book.pages[key].map((_,i)=>listPage(key,i,spanish?'es':'en',signal)));
      for(const page of parts)for(const r of page)if(r[2])labels.set(r[1],r[2]);
    });
    // Bind both request groups to this load before either can reject on
    // a fast filter change. Labels may fall back to the scientific name.
    const [sheets,,birds]=await Promise.all([
      Promise.all([...keys.map(k=>surveyRows(k,signal)),cellRows(cellAt(lat,lon),signal)]),
      Promise.all(reads).catch(()=>signal.throwIfAborted()),
      regionalBirds(lat,lon,signal).catch(()=>{signal.throwIfAborted();return []})
    ]);
    for(const sheet of sheets)for(const [id,sci,cl,family] of sheet){
      if(!rows.has(sci))rows.set(sci,[id,sci,cl,family,labels.get(sci)||'']);
    }
    for(const b of birds)if(!rows.has(b.name))rows.set(b.name,[b.num,b.name,b.cl,b.family,b.en,b.es]);
    if(keys.includes('berkeley'))addGarden(rows);
  }
  signal.throwIfAborted();
  return [...rows.values()];
}

export function discoveryGuide(host,state,here,openRegion){
  const root=node('section','animal-book discovery-book'),controls=node('div','nature-controls');
  const area=node('select'),group=node('select'),search=node('input');
  const results=node('div','discovery-grid scroll'),foot=node('div','discovery-foot');
  const total=node('span'),notice=node('p','discovery-note');
  const labels={bird:t('nature.birds','Birds'),plant:t('nature.plants','Plants'),animal:t('nature.other','Other animals')};
  const hasPoint=Number.isFinite(here?.lat)&&Number.isFinite(here?.lon);
  const lifetime=new AbortController();
  let task,timer,book,items=[],page=0,marineQuery=null,preferredArea,regionalKey='',pool;
  const {isUnseen,recorded}=unseen();
  const pager=speciesPager(delta=>displayPage(page+delta,true));
  total.setAttribute('role','status');
  area.setAttribute('aria-label',t('nature.area','Area'));
  group.setAttribute('aria-label',t('nature.group','Group'));
  search.type='search';
  search.value=state.query||'';
  results.setAttribute('aria-label',t('journal.undiscovered','Undiscovered'));
  results.setAttribute('role','group');
  controls.append(area,group,search);
  foot.append(total,pager.root);
  root.append(controls,notice,results,foot);
  host.append(root);
  function busy(){
    results.replaceChildren(node('p','',t('nature.loading','Loading species…')));
    total.textContent='';
    pager.root.hidden=true;
  }
  function fail(error){
    if(lifetime.signal.aborted||error.name==='AbortError')return;
    console.warn('Discovery list unavailable',error);
    const retry=node('button','',t('discovery.retry','Try again'));
    retry.onclick=()=>book?load():init();
    results.replaceChildren(node('p','',t('discovery.error','Could not load this species list.')),retry);
    pager.root.hidden=true;
  }
  function view(row){
    const [id,scientific,cl,,,,areas]=row;
    const guide={scientific,group:cl,areas:row[7]?undefined:areas,preferredArea};
    const region=sightingsFor(label(row),guide,typeof id==='number'?'catalog_'+id:'');
    if(region&&row[7])region.additionalAreas=areas;
    if(!region||!openRegion)return;
    state.selected=scientific;
    state.scroll=results.scrollTop;
    openRegion(region);
  }
  function label(row){
    return (spanish&&guideLabel(row[5]))||guideLabel(row[4])||row[1];
  }
  function choice(row){
    const name=label(row),cl=kind(row[2]);
    const button=node('button','discovery-choice');
    const heading=node('strong','',name),sub=node('small','',name===row[1]?row[3]||labels[cl]:row[1]);
    const text=node('span');
    text.append(heading,sub);
    button.title=t('discovery.locate','Show possible locations for {species}',{species:name});
    button.disabled=!openRegion;
    button.append(text);
    button.insertAdjacentHTML('beforeend',menuIcon('Map'));
    button.onclick=()=>view(row);
    if(state.selected===row[1])button.setAttribute('aria-pressed','true');
    return button;
  }
  async function displayPage(target,turn=false){
    const {signal}=task;
    try{
      let count=items.length,more=false,part;
      if(marineQuery!==null){
        busy();
        const marks=state.marineMarks;
        if(!marks[target])target=0;
        const result=await marinePage(marineQuery,marks[target],isUnseen,signal);
        if(signal.aborted)return;
        part=result.part;
        more=!!result.next;
        if(more)marks[target+1]=result.next;
        count=target*size+part.length;
      }
      if(signal.aborted)return;
      const pages=Math.ceil(count/size);
      page=state.page=Math.max(0,Math.min(target,pages-1));
      const start=page*size;
      part??=items.slice(start,start+size);
      if(!part.length){
        results.replaceChildren(node('p','',search.value.trim()?
          t('discovery.empty','No undiscovered species match this search.'):
          t('discovery.done','No undiscovered species in this list. Try another area or group.')));
      }else results.replaceChildren(...part.map(choice));
      total.textContent=more?t('discovery.range','{start}–{end} shown',{start:number(start+1),end:number(start+part.length)}):
        t('discovery.count',{one:'{count} species left',other:'{count} species left'},{count});
      pager.update(page,more?null:pages,more);
      results.scrollTop=turn?0:state.scroll||0;
      const selected=results.querySelector('[aria-pressed=true]');
      if(turn||selected){
        const current=turn?results.querySelector('button'):selected;
        current?.focus({preventScroll:true});
        current?.scrollIntoView({block:'nearest',inline:'nearest'});
      }
    }catch(error){if(!signal.aborted)fail(error)}
  }
  async function load(restore=false){
    clearTimeout(timer);
    task?.abort();task=new AbortController();
    const {signal}=task;
    const key=area.value,sea=key==='sea',type=sea?'':group.value,q=norm(search.value);
    const city=book.cities[book.keys.indexOf(key)];
    preferredArea=city?{lat:city[1],lon:city[2]}:here;
    if(!restore||sea&&recorded!==state.recorded){
      Object.assign(state,{page:0,scroll:0,selected:null,marineMarks:[]});
    }
    state.recorded=recorded;
    Object.assign(state,{area:key,group:type,query:search.value});
    group.disabled=sea;
    if(sea)group.value='';
    search.placeholder=sea?t('nature.latinPrefix','Genus or scientific name'):t('nature.search','Name or family');
    search.setAttribute('aria-label',search.placeholder);
    notice.textContent=openRegion?t('discovery.hint','Choose a species to see possible locations and plan your trip.'):
      t('discovery.real','Open this Journal in the real world to explore locations.');
    marineQuery=sea?q:null;items=[];
    busy();
    try{
      if(!sea){
        const cacheKey=key==='world'?key+type:key;
        if(regionalKey!==cacheKey){
          const next=await regional(book,key,preferredArea,type,signal);
          if(signal.aborted)return;
          pool=next.filter(isUnseen);regionalKey=cacheKey;
          const collator=new Intl.Collator(locale,{sensitivity:'base',numeric:true});
          pool.sort((a,b)=>Number(!a[6])-Number(!b[6])||collator.compare(label(a),label(b))||a[1].localeCompare(b[1]));
        }
        items=pool.filter(row=>(!type||kind(row[2])===type)&&(!q||norm(row.slice(1,6).join(' ')).includes(q)));
      }
      await displayPage(state.page||0);
    }catch(error){if(!signal.aborted)fail(error)}
  }
  async function init(){
    busy();
    try{
      book=await readPage('index.json',lifetime.signal);
      if(lifetime.signal.aborted)return;
      if(hasPoint)area.add(new Option(t('nature.here','Life near here'),'here'));
      if(globalThis.DecompressionStream){
        area.add(new Option(t('discovery.regions','All mapped regions'),'world'));
        area.add(new Option(t('nature.sea','Marine life · worldwide'),'sea'));
      }
      book.keys.forEach((key,i)=>area.add(new Option(book.cities[i][0],key)));
      if([...area.options].some(o=>o.value===state.area))area.value=state.area;
      group.add(new Option(t('nature.any','All groups'),''));
      for(const [key,title] of Object.entries(labels))group.add(new Option(title,key));
      group.value=state.group||'';
      area.onchange=group.onchange=()=>load();
      search.oninput=()=>{
        clearTimeout(timer);task?.abort();busy();
        timer=setTimeout(()=>load(),180);
      };
      await load(true);
    }catch(error){fail(error)}
  }
  init();
  return ()=>{lifetime.abort();task?.abort();clearTimeout(timer);root.remove()};
}
