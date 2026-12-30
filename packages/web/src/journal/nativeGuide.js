// A read-only reference. Opening a page never awards a discovery.
// Data layout and attribution in skills/world-menu-design/references/plants.md.
import {plantFacts} from './plantFacts.js';
import {fishPages} from '../wildlife/fishPages.js';
import {t,number,locale} from '../i18n.js';
import {readPage,listPage,detail} from './speciesReader.js';
import {taxonName,synonyms,cellAt} from '../wildlife/grid.js';
import {nearbySpecies} from './localSpecies.js';
import {prefixSearch,colStart} from '../worlds/dwamptopia/creatures/wildlife/life.js';
import {guideLabel} from './fieldLabels.js';
import {menuIcon} from '../ui/worldMenu.js';
import {speciesPager} from './speciesPager.js';
const spanish=locale.startsWith('es');
const norm=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const display=r=>(spanish&&guideLabel(r[3]))||guideLabel(r[2])||r[1];
function element(tag,cls,text) {
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  if(tag==='button')e.type='button';
  return e;
}
function source(title,url){
  const a=element('a','',title);
  a.href=url;a.target='_blank';a.rel='noreferrer noopener';
  return a;
}
function nearby(cities,point){
  if(!point)return -1;
  let best=-1,dist=Infinity;
  cities.forEach(([,lat,lon,r],i)=>{
    const d=111.2*Math.hypot(lat-point.lat,(lon-point.lon)*Math.cos(lat*Math.PI/180));
    if(d<=r&&d<dist){dist=d;best=i}
  });
  return best;
}
const labels={
  plant:t('nature.plants','Plants'), bird:t('nature.birds','Birds'), animal:t('nature.other','Other animals'),
  Reptilia:t('nature.reptiles','Reptiles'), Mammalia:t('nature.mammals','Mammals'), Insecta:t('nature.insects','Insects'),
  Mollusca:t('nature.molluscs','Mollusks'), Arachnida:t('nature.arachnids','Arachnids'),
  Amphibia:t('nature.amphibians','Amphibians'), Actinopterygii:t('nature.fish','Ray-finned fish')
};
const termsEs=spanish?await import('../locales/natureTerms-es.js').then(m=>m.default).catch(()=>({})):{};
const term=value=>Object.hasOwn(termsEs,value)?termsEs[value]:t('nature.term.'+value,value==='forbherb'?'broadleaf herb':value);
const terms=a=>a?.map(term).join(', ');
function credits(date){
  const details=element('details','nature-credits');
  details.append(element('summary','',t('nature.sources','Sources and coverage')));
  details.append(element('p','',t('nature.method','Snapshot from {date}. Research-grade observations within each radius are filtered by the named checklist. Ranges can be broader than the city. Counts reflect reporting effort and nearby searches can overlap.',{date})));
  details.append(element('p','',t('nature.odds','Timing hints describe the game. Seasonal peaks use local reports from 2016–2025. Weather, daylight and habitat affect encounters. Sparse data can leave a season unknown.')));
  details.append(element('p','',t('nature.grid','One-degree cells show recorded presence, including introduced populations. They do not establish native status or a sighting at an exact spot. Scientific names include accepted names and synonyms from Catalogue of Life.')));
  const refs=[
    ['Bánki et al. · Catalogue of Life 2026 Base · CC BY 4.0','https://doi.org/10.48580/dgzzv'],
    ['Imani et al. (2026) · eBird · Cornell Lab of Ornithology · GBIF','https://doi.org/10.15468/aomfnb'],
    ['eBird · CC BY 4.0 + GBIF · CC0',new URL('../../assets/species/bird-credits.json',import.meta.url)],
    ['GeoNames · CC BY 4.0','https://www.geonames.org/'],
    ['Tiputini · Yasuní · iNaturalist','https://www.inaturalist.org/observations?lat=-0.625&lng=-76.161&radius=40&quality_grade=research'],
    ['Tiputini · Yasuní · GBIF · CC0 · 1990–2026','https://www.gbif.org/occurrence/search?country=EC&license=CC0_1_0'],
    ['GBIF · CC0 · 2016–2025','https://www.gbif.org/occurrence/search'],
    ['OBIS (2026) · IOC of UNESCO','https://obis.org/'],
    [t('guide.obis','OBIS · UNESCO · Dataset credits'),new URL('../../assets/species/obis-credits.json',import.meta.url)],
    ['iNaturalist','https://www.inaturalist.org/'],
    ['Govaerts (ed.) 2026 · Kew WCVP','https://doi.org/10.34885/egs6-cp24'],
    ['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],
    ['USDA PLANTS','https://zenodo.org/records/13318026'],
    ['Tobias et al. 2022 · AVONET v7','https://doi.org/10.6084/m9.figshare.16586228.v7'],
    ['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],
    ['Wilman et al. 2014 · EltonTraits','https://doi.org/10.6084/m9.figshare.3559887.v1'],
    ['Oskyrko et al. 2024 · ReptTraits · CC BY 4.0','https://doi.org/10.6084/m9.figshare.24572683.v4'],
    ['Global Diel Project · 2023','https://github.com/diel-project/global-diel-analysis'],
    ['NPSpecies','https://irma.nps.gov/NPSpecies/'],['Stanford HCP','https://hcp.stanford.edu/plant_species.pdf']
  ];
  details.append(element('p','',t('nature.adapt','Plant forms, climate, bird measurements, habitat, diet and mass are adapted from the following sources. Measurements are species estimates.')));
  for(const [title,url] of refs)details.append(source(title,url),document.createTextNode(' · '));
  details.lastChild.remove();
  return details;
}
function describe(page,row,data,area,chooseCity,signal) {
  const [id,scientific,,,kind,group,family,order,sites,traits]=row;
  const note=data.notes[scientific],name=display(row);
  const title=element('h2','',name);
  page.replaceChildren(element('small','nature-kind',labels[group]||labels[kind]||row.life?.kingdom),title);
  if(name!==scientific)page.append(element('i','animal-scientific',scientific));
  if(kind==='plant'||group==='Plantae'){
    const details=plantFacts(null,scientific,family);
    if(details.length){
      const list=element('ul');
      for(const line of details)list.append(element('li','',line));
      page.append(list);
    }
  }
  if(data.nearby?.regional)page.append(element('p','nature-count',t('nature.regionalBird','Reported in the surrounding 1.4° area. The reports do not establish an exact location or native range.')));
  if(data.nearby?.inat||data.nearby?.gbif){
    const [name,,,radius]=data.cities[area];
    page.append(element('p','nature-count',t('nature.amazonReports',
      'Reports within {radius} km of {name} · iNaturalist {inat} · GBIF {gbif}. The sources can overlap.',
      {radius,name,inat:number(data.nearby.inat),gbif:number(data.nearby.gbif)})));
  }
  const local=sites.find(s=>s[0]===area);
  const facts=element('dl');
  function fact(key,val){if(val)facts.append(element('dt','',key),element('dd','',val))}
  if(local?.[1]===null&&local[2]==='cairo-metro'){
    page.append(element('p','nature-count',t('nature.cairoSurvey','Listed in the Greater Cairo bird survey. No observation count is available.')),
      source(t('nature.cairoSource','Cairo Metro environmental assessment, p. 120'),'https://www.eib.org/attachments/registers/47052553.pdf#page=130'));
  }else if(local){
    const [city,count,where]=local,[place,,,km,flora]=data.cities[city];
    page.append(element('p','nature-count',t('nature.count','{reports} research-grade observations within {km} km of {city}',{reports:number(count),km,city:place})));
    // Compact local references carry a count but may omit native origin.
    if(typeof where==='string'&&where){
      fact(t('nature.native','Listed native in'),where);
      page.append(element('small','',t('nature.scope','The native listing covers a region. Local populations may be introduced.')));
      if(kind==='plant'&&flora&&where&&!where.startsWith(flora))fact(t('nature.kew','Kew native region'),flora);
    }
  }
  if(data.region){
    fact(t('nature.kew','Kew native region'),data.region);
    page.append(element('p','nature-count',t('nature.onlyRange','Kew lists this plant as native to the wider region. No local sighting is attached.')));
  }
  if(note){
    const [appearance,habitat]=note[spanish?'es':'en'];
    page.append(element('h3','',t('nature.localNote','San Francisco Bay field notes')),element('p','',appearance+' '+habitat));
  }
  fact(t('nature.family','Family'),family);
  fact(t('nature.order','Order'),order);
  fact(t('nature.habit','Growth form'),terms(traits.habit)||(traits.form&&traits.form.split(' or ').map(term).join(t('nature.or',' or '))));
  fact(t('nature.life','Life cycle'),terms(traits.life));
  fact(t('nature.biome','Climate'),traits.climate&&term(traits.climate));
  fact(t('nature.habitat','Habitat'),traits.habitat&&term(traits.habitat));
  fact(t('nature.diet','Typical diet'),terms(traits.diet));
  fact(t('nature.forage','Foraging'),terms(traits.forage));
  if(kind==='bird'||kind==='animal'){
    // Avoid contradicting a reviewed owl profile with a legacy binary flag.
    const selected=area>=0?area:(data.nearby?undefined:sites[0]?.[0]);
    if(selected!=null)import('../wildlife/timing.js').then(({timing})=>timing(data.keys[selected],scientific,signal)).then(hint=>{
      if(signal.aborted||!facts.isConnected||!hint)return;
      fact(t('nature.when','When to look'),hint.period);
      if(area>=0)fact(t('nature.peak','Seasonal peak'),hint.months);
    }).catch(()=>{});
  }
  if(traits.wing)fact(t('nature.wing','Folded wing length'),number(traits.wing)+' mm');
  if(traits.culmen)fact(t('nature.culmen','Bill length along the ridge'),number(traits.culmen)+' mm');
  if(traits.tail)fact(t('nature.tail','Tail length'),number(traits.tail)+' mm');
  if(traits.mass)fact(t('nature.mass','Approx. mass'),number(traits.mass,{maximumSignificantDigits:3})+' g');
  if(traits.stanford)fact('Stanford',t('nature.stanford','Listed in the campus native plant survey'));
  if(traits.goldenGate)fact('Golden Gate NRA',t('nature.nps','Native · NPSpecies'));
  page.append(facts);
  if(row.life){
    const {cid,kingdom,cl,local}=row.life;
    fact(t('nature.kingdom','Kingdom'),kingdom);
    fact(t('nature.class','Class'),cl);
    page.append(element('p','nature-count',local?t('nature.evidence','This species has mapped reports. Check Locations for the covered areas.'):t('nature.referenceOnly','Taxonomic reference. A name alone does not establish local presence.')));
    if(row.life.aphia){
      fact(t('nature.phylum','Phylum'),row.life.phylum);
      fact(t('nature.reports','OBIS records'),number(row.life.reports));
      const depth=row.life.depth;
      if(depth?.[0]>=5){
        fact(t('nature.seaDepth','Reported depths · middle 90%'),number(depth[1])+'–'+number(depth[2])+' m');
        fact(t('nature.seaSamples','Depth samples'),number(depth[0]));
      }else fact(t('nature.seaSamples','Depth samples'),t('nature.seaSparse','Too few for a depth range'));
      page.append(source('OBIS · '+scientific,'https://obis.org/taxon/'+row.life.aphia),
        document.createTextNode(' · '),source(t('nature.seaSources','Depth sources'),new URL('../../assets/species/sea-credits.json',import.meta.url)),
        element('p','nature-count',t('nature.seaScope','Regional reports include historical records. Depths and numbers in World are simulated.')));
    }
    if(cid==='3XHB5'){
      page.append(element('p','',t('nature.southernMagnolia','Southern magnolia has glossy evergreen leaves and large fragrant flowers. It grows in moist woodland in the southeastern United States.')),
        source('North Carolina Extension','https://plants.ces.ncsu.edu/plants/magnolia-grandiflora/'),element('br'));
    }
    if(cid)page.append(source('Catalogue of Life · '+scientific,'https://www.catalogueoflife.org/data/taxon/'+encodeURIComponent(cid)));
    page.append(credits(data.date));
    page.scrollTop=0;return;
  }
  taxonName(id,signal).then(info=>{
    if(!info||signal.aborted||!facts.isConnected)return;
    const [col,accepted,en,es]=info;
    const vernacular=spanish?es:en;
    if(vernacular&&norm(vernacular)!==norm(name))fact(t('nature.also','Also known as'),vernacular);
    const entry=element('dd');
    entry.append(source(accepted||scientific,'https://www.catalogueoflife.org/data/taxon/'+encodeURIComponent(col)));
    facts.append(element('dt','','Catalogue of Life'),entry);
  }).catch(()=>{});
  if(data.fishReference){
    page.append(element('p','nature-count',t('nature.finScope','Marine and freshwater species. Inclusion here does not establish local presence.')),
      source('iNaturalist · '+scientific,'https://www.inaturalist.org/taxa/'+id));
    page.scrollTop=0;return;
  }
  if(data.region){
    if(row[10])page.append(source('Plants of the World Online · '+scientific,'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:'+encodeURIComponent(row[10])));
    page.append(credits(data.date));page.scrollTop=0;
    return;
  }
  page.append(element('h3','',t('nature.areas','Areas in this guide')));
  const places=element('div','animal-regions');
  for(const [i,n,where] of sites){
    const label=data.cities[i][0];
    const b=element('button','',label);
    b.title=n===null?label:[label,number(n),where].filter(Boolean).join(' · ');
    b.setAttribute('aria-pressed',String(i===area));b.onclick=()=>chooseCity(i);
    places.append(b);
  }
  page.append(places,source('iNaturalist · '+scientific,'https://www.inaturalist.org/taxa/'+id));
  if(note)page.append(element('br'),source(t('nature.fieldSource','Field note source'),note.source));
  page.append(credits(data.date));
  page.scrollTop=0;
}
export function nativeGuide(host,state,point,openRegion) {
  const book=element('section','animal-book nature-book');
  const controls=element('div','nature-controls'),index=element('nav','animal-index scroll');
  const page=element('article','animal-page animal-bio scroll');
  const search=element('input'),place=element('select'),group=element('select'),total=element('span');
  search.type='search';search.placeholder=t('nature.search','Name or family');
  search.setAttribute('aria-label',search.placeholder);
  search.value=state.query||'';
  place.setAttribute('aria-label',t('nature.area','Area'));
  group.setAttribute('aria-label',t('nature.group','Group'));
  index.setAttribute('aria-label',t('nature.list','Regional species'));
  total.setAttribute('role','status');
  controls.append(place,group,search,total);
  let turnPage;
  const list=element('div','nature-list'),pager=speciesPager(delta=>turnPage?.(delta));
  list.append(index,pager.root);
  book.append(controls,list,page);
  index.textContent=t('nature.loading','Loading species…');
  host.append(book);
  let timer,disposed=false,listing,entry,view;
  const language=spanish?'es':'en',session=new AbortController();
  function release(){
    entry?.abort();view?.dispose();view=null;
  }
  function message(error,target){
    if(disposed||error.name==='AbortError')return;
    console.warn('Regional species unavailable',error);
    target.textContent=t('nature.error','Could not load species. Reopen the guide to retry.');
  }
  async function model(stage,row,signal){
    const [{creatureView},{illustrate},{nativeSpecies}]=await Promise.all([
      import('./creatureView.js'),import('../wildlife/illustration.js'),import('../wildlife/nativeSpecies.js')
    ]);
    if(signal.aborted||!stage.isConnected)return;
    const key='native_'+row[1].toLowerCase().replaceAll(' ','_');
    const def=nativeSpecies.get(key);
    const subject={name:display(row),id:def?key:String(row[0]),kind:def?.kind||row[4]};
    const unavailable=()=>stage.replaceChildren(element('p','',t('guide.unavailable','Model unavailable')));
    view=creatureView(stage,subject,unavailable,def?undefined:()=>illustrate(row,signal));
    for(const side of [-1,1]){
      const turn=element('button',side<0?'turn-left':'turn-right');
      turn.innerHTML=menuIcon('Next');
      turn.setAttribute('aria-label',side<0?t('guide.left','Rotate left'):t('guide.right','Rotate right'));
      turn.onclick=()=>view?.rotate(side*Math.PI/6);
      stage.append(turn);
    }
  }
  readPage('index.json',session.signal).then(data=>{
    if(disposed||!book.isConnected)return;
    if(data.version!==1)throw Error('Unknown species edition');
    const {cities,keys,regions}=data;
    const pages={...data.pages,fin:fishPages};
    const add=(e,k,label)=>e.append(new Option(label,String(k)));
    if(globalThis.DecompressionStream){
      if(Number.isFinite(point?.lat)&&Number.isFinite(point?.lon))add(place,'here',t('nature.here','Life near here'));
      add(place,'sea',t('nature.sea','Marine life · worldwide'));
      if(Number.isFinite(point?.lat)&&Number.isFinite(point?.lon))add(place,'sea-local',t('nature.seaLocal','Marine life · nearby reports'));
      add(place,'life',t('nature.lifeBook','World catalogue · scientific name'));
    }
    add(place,'all',t('nature.surveyed','All surveyed areas'));
    add(place,'fin',t('nature.fin','Fish · worldwide reference'));
    const towns=element('optgroup'),ranges=element('optgroup');
    towns.label=t('nature.observed','Nearby observations');
    ranges.label=t('nature.regional','Additional plants by native range');
    const sorted=pairs=>pairs.sort((a,b)=>a[1].localeCompare(b[1],locale));
    for(const [key,label] of sorted(cities.map(([name],i)=>[keys[i],name])))add(towns,key,label);
    for(const [key,label] of sorted(Object.entries(regions)))add(ranges,'flora-'+key,label);
    place.append(towns,ranges);
    add(group,'',t('nature.any','All groups'));
    for(const [k,name] of Object.entries(labels))add(group,k,name);
    place.value=Array.from(place.options).some(o=>o.value===state.area)?state.area:keys[nearby(cities,point)]||'all';
    group.value=state.group||'';
    // Retain only requested lists for the open area. Subsequent keystrokes
    // can reuse a long search even after its first pages leave the shared LRU.
    let currentArea;
    const lists=new Map(),searchText=new WeakMap();
    async function readList(area,n,signal){
      if(lists.has(n))return lists.get(n);
      const rows=await listPage(area,n,language,signal,data.checklists?.[area]);
      signal.throwIfAborted();
      if(area==='fin'&&lists.size>=4)lists.delete(lists.keys().next().value);
      lists.set(n,rows);
      return rows;
    }
    function matches(r,q){
      if(!q)return true;
      if(!searchText.has(r))searchText.set(r,norm([r[1],r[2],r[3],r[6],r[7]].join(' ')));
      return searchText.get(r).includes(q);
    }
    async function choose(item){
      release();entry=new AbortController();
      const {signal}=entry;
      state.id=item[0];
      for(const b of index.children)if(b.dataset.taxon)b.setAttribute('aria-pressed',String(b.dataset.taxon===String(item[0])));
      page.textContent=t('nature.loading','Loading species…');
      try{
        let {row,notes}=await detail(item,language,signal);
        // Amazon survey pages include both label languages, appearance,
        // source counts and identity. Older rows can omit those fields.
        if(item.life?.local&&!item.life.aphia&&!item.nearby?.inat&&!item.nearby?.gbif){
          const {animalRow}=await import('../wildlife/distribution.js');
          const known=await animalRow('catalog_'+item.life.local,signal).catch(()=>null);
          if(known){
            row=known.slice();if(item.life.cid)row.life=item.life;
            if(!guideLabel(row[2]))row[2]=item[2];
            if(!guideLabel(row[3]))row[3]=item[3];
          }
        }
        if(signal.aborted)return;
        const site=keys.indexOf(item.nearby?.key||place.value);
        describe(page,row,{...data,notes,nearby:item.nearby,fishReference:place.value==='fin',region:regions[place.value.slice(6)]},site,i=>{
          place.value=keys[i];filter(true);
        },signal);
        const mappedOnly=row[4]!=='animal'&&row[4]!=='bird'&&row.life&&!row.life.shape&&(!row.life.local||row.life.aphia);
        const stage=element('div','animal-stage');
        const label=element('small','nature-caption',t('nature.approx','3D illustration · Size, shape and colors are estimates.'));
        if(row.life?.aphia)label.textContent=row.life.shape==='range'&&row[4]!=='animal'&&row[4]!=='bird'
          ?t('nature.seaGlobe','Reported locations · Anatomy unresolved')
          :t('nature.seaModel','Group illustration · Approximate shape and colors, shown to fit.');
        if(!mappedOnly)(page.querySelector('i')||page.querySelector('h2')).after(stage,label);
        // The atlas and spawner share a stable numeric ID. Reading a
        // distribution never adds a discovery or fetches another animal.
        // Survey plants carry their verified city rows in the detail page.
        // A wider native range without survey evidence has no travel pin.
        const plantSites=!row.life&&row[4]==='plant'&&row[8]?.length?row[8]:null;
        if(openRegion && (row.life||['plant','animal','bird'].includes(row[4]))){
          const locate=element('button','sighting-button',t('guide.real','Locations'));
          locate.insertAdjacentHTML('afterbegin',menuIcon('Map'));
          const status=element('small');
          status.setAttribute('role','status');
          locate.onclick=async()=>{
            status.textContent=t('guide.locationsLoading','Loading locations…');
            locate.disabled=true;
            try{
              const {sightingsFor}=await import('../maps/sightingMap.js');
              if(signal.aborted||!locate.isConnected)return;
              const site=cities[keys.indexOf(place.value)];
              const preferredArea=site?{key:place.value,lat:site[1],lon:site[2]}:point;
              const sites=plantSites?.map(([i])=>{
                const [name,lat,lon,radius]=cities[i];
                const zoom=Math.min(10,Math.max(5,Math.floor(Math.log2(12000*Math.cos(lat*Math.PI/180)/radius))));
                return {name,lat,lon,radius,zoom,key:keys[i]};
              });
              const group=row[4]==='plant'?'Plantae':row[5],scientific=row[1];
              const {journalRange}=await import('../wildlife/distribution.js');
              const {id,areas}=await journalRange({
                scientific,group,sites,family:row[6],kingdom:row.life?.kingdom,catalogId:row.life?.cid?row[0]:undefined,
                local:row.life?.local||(!row.life&&group!=='Plantae'?row[0]:undefined),
                surveyId:plantSites?row[0]:undefined
              },signal);
              if(signal.aborted||!locate.isConnected)return;
              const region=sightingsFor(display(row),{scientific,group,preferredArea,areas},id);
              if(region)openRegion(region);
              else status.textContent=t('guide.noLocations','No mapped areas are available for this species.');
            }catch(error){
              if(signal.aborted)return;
              console.warn('Location map unavailable',error);
              status.textContent=t('guide.locationError','Locations could not load. Reopen the map to try again.');
            }finally{locate.disabled=false}
          };
          if(mappedOnly)page.append(locate,status);else label.after(locate,status);
        }
        try{if(!mappedOnly)await model(stage,row,signal)}
        catch(error){
          if(signal.aborted)return;
          console.warn('Species model unavailable',error);
          view?.dispose();view=null;
          stage.textContent=t('guide.unavailable','Model unavailable');
        }
      }catch(error){if(!signal.aborted){release();message(error,page)}}
    }
    let hereRows;
    async function cellList(signal){
      if(hereRows)return hereRows;
      const {species}=await nearbySpecies(data,point,signal);
      signal.throwIfAborted();
      const sort=new Intl.Collator(locale,{sensitivity:'base'});
      hereRows=species.map(({num,name,cl,family,order,form,habitat,active,en,es,places,key,inat,gbif})=>{
        const kind=cl==='Plantae'?'plant':cl==='Aves'?'bird':'animal';
        const row=[num,name,en||'',es||'',kind,cl,family,order,[],{form,habitat,activity:active}];
        row.life={local:num,shape:cl};
        if(num>=colStart)row.life.cid=(num-colStart).toString(36).toUpperCase();
        // Source context is separate from the selected species' complete
        // record. A remote survey must not supply a local seasonal peak.
        row.nearby={key,inat,gbif,regional:places?.[0]?.city?.birdCell!=null};
        return row;
      });
      return hereRows.sort((a,b)=>sort.compare(display(a),display(b))||a[1].localeCompare(b[1]));
    }
    function filter(keep=false){
      listing?.abort();listing=new AbortController();
      release();
      const {signal}=listing,area=place.value,q=norm(search.value);
      const sea=area==='sea'||area==='sea-local',globalBook=sea||area==='life',nearHere=area==='here';
      search.placeholder=globalBook?t('nature.latinPrefix','Genus or scientific name'):t('nature.search','Name or family');
      search.setAttribute('aria-label',search.placeholder);
      group.disabled=globalBook||area==='fin'||area.startsWith('flora-');
      if(group.disabled)group.value='';
      const type=group.value;
      if(area!==currentArea){lists.clear();currentArea=area}
      const same=keep&&state.area===area&&state.group===type&&state.query===search.value&&
        (area!=='sea-local'||state.cell===cellAt(point.lat,point.lon));
      if(!same){state.page=0;state.positions=[]}
      Object.assign(state,{area,group:type,query:search.value,cell:area==='sea-local'?cellAt(point.lat,point.lon):null});
      const parts=pages[area]||[],size=40,unfiltered=!q&&!type;
      const positions=state.positions??=[];
      const found=[];
      let next=0,aliases;
      // Cursor checkpoints are tiny. Returning from the map or stepping back
      // does not replay every preceding catalogue page or retain its rows.
      async function batch(target,turn=false){
        if(signal.aborted)return;
        release();page.replaceChildren();
        index.textContent=t('nature.loading','Loading species…');
        total.textContent='';pager.root.hidden=true;
        try{
          let chunk,count,more=false,known=true;
          const offset=target*size;
          if(globalBook){
            const cursor=sea?
              await (await import('../worlds/ocean/life/seaCatalog.js')).seaSearch(q,signal,area==='sea-local'?point:null,positions[target]):
              await prefixSearch(q,signal,positions[target]);
            chunk=await cursor.next();
            if(signal.aborted)return;
            positions[target+1]=cursor.position;
            more=!cursor.done;
            // A prefix can end exactly at the page boundary.
            if(q&&more)more=(await cursor.next()).length>0;
            if(signal.aborted)return;
            known=unfiltered&&area!=='sea-local';
            count=unfiltered?cursor.count:offset+chunk.length;
          }else if(nearHere){
            const rows=await cellList(signal);
            const matchesHere=rows.filter(row=>(!type||row[4]===type||row[5]===type)&&matches(row,q));
            count=matchesHere.length;
            if(keep&&!turn){
              const saved=matchesHere.findIndex(row=>row[0]===state.id);
              if(saved>=0)target=Math.floor(saved/size);
            }
            target=Math.min(target,Math.max(0,Math.ceil(count/size)-1));
            chunk=matchesHere.slice(target*size,(target+1)*size);
          }else if(unfiltered){
            // Seek directly to the containing files, even in the fish index.
            count=parts.reduce((sum,n)=>sum+n,0);
            chunk=[];
            let start=0;
            for(let n=0;n<parts.length&&start<offset+size;n++){
              if(start+parts[n]>offset){
                const rows=await readList(area,n,signal);
                chunk.push(...rows.slice(Math.max(0,offset-start),offset+size-start));
              }
              start+=parts[n];
            }
          }else{
            if(!aliases)aliases=new Set(await synonyms(q,signal).catch(()=>[]));
            while(next<parts.length&&found.length<=offset+size){
              const rows=await readList(area,next++,signal);
              for(const r of rows)if((!type||r[4]===type||r[5]===type)&&(matches(r,q)||aliases.has(r[0])))found.push(r);
            }
            chunk=found.slice(offset,offset+size);
            count=found.length;known=next===parts.length;more=count>offset+size;
          }
          if(signal.aborted)return;
          if(!chunk.length&&target>0){positions.length=0;return batch(0)}
          state.page=target;
          index.replaceChildren();
          total.textContent=number(count)+(!known&&!unfiltered&&more?'+':'');
          pager.update(target,known?Math.ceil(count/size):null,more);
          if(!chunk.length){
            page.textContent=t('nature.empty','No matches. Try all areas or a different name.');return;
          }
          const active=keep&&!turn&&chunk.find(row=>row[0]===state.id)||chunk[0];
          for(const row of chunk){
            const b=element('button','animal-choice',display(row));
            b.dataset.taxon=String(row[0]);
            b.onclick=()=>choose(row);
            index.append(b);
          }
          index.scrollTop=index.scrollLeft=0;
          choose(active);
          const current=index.querySelector('[aria-pressed=true]');
          current?.scrollIntoView({block:'nearest',inline:'nearest'});
          if(turn)current?.focus({preventScroll:true});
        }catch(error){if(!signal.aborted)message(error,index)}
      }
      turnPage=delta=>batch(state.page+delta,true);
      batch(same?state.page||0:0);
    }
    place.onchange=group.onchange=()=>{clearTimeout(timer);filter()};
    search.oninput=()=>{clearTimeout(timer);listing?.abort();timer=setTimeout(()=>filter(),220)};
    filter(true);
  }).catch(error=>message(error,index));
  return ()=>{disposed=true;session.abort();listing?.abort();release();clearTimeout(timer);book.remove()};
}
