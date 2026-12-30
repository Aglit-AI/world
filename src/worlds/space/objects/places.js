import {t,number} from '../../../i18n.js';
import {survey} from '../astronomy/systems.js';
import {isNeutronStar,stellarName,starDetail} from '../astronomy/stellarCatalog.js';
import {account} from '../../../account.js';

const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const pageSize=8;
export function places(ui,bodies,label,distance,choose){
  const $=q=>ui.panel.querySelector(q),list=$('.atlas-list'),status=$('.atlas-status'),
    filter=$('.map-side .atlas-filter'),pages=$('.atlas-pages'),form=$('.map-side form'),input=form.querySelector('input'),
    trip=$('.atlas-trip'),save=$('.save-place'),side=$('.map-side');
  const tabs=['nearby','popular','favorites'].map(k=>$('.atlas-'+k));
  const [prev,next]=pages.querySelectorAll('button');
  let layer,mode,page,rows=[],selected,query,revision=0,version='',key,saved,available=[],locked=false;
  let planet=null,galaxies=[],patterns,catalog,loading;
  const compact=s=>fold(s).replace(/[\s·'’.-]/g,'').replace('proximacentauri','proximacen');
  function loadCatalog(){
    if(catalog)return Promise.resolve(catalog);
    return loading??=survey().then(db=>{
      catalog=db;version='';return db;
    }).catch(()=>{
      loading=null;
      if(layer==='1')status.textContent=t('space.failed','Download failed. Please try again.');
    });
  }
  const name=b=>planet?b.name:label(b);
  function category(b){
    if(planet)return label(planet.body);
    if(layer==='3'&&b.figure)return b.figure;
    if(b.craft)return t('space.vehicles','Spacecraft');
    if(b.parent||b.id==='Moon')return t('space.satellites','Moons');
    if(b.galaxy)return t('space.galaxies','Galaxies');
    if(b.catalogPlanet||b.exoplanet)return t('exo.planets','Exoplanets');
    if(isNeutronStar(b))return t('star.neutron','Neutron stars');
    if(b.type)return stellarName(b);
    if(b.star||b.id==='Sun')return t('space.stellar','Stars');
    return t('space.planets','Planets');
  }
  function favoriteState(){
    const active=!!selected&&saved.includes(selected.id);
    save.setAttribute('aria-pressed',String(active));
    save.textContent=active?'★':'☆';
    save.setAttribute('aria-label',active?t('space.unstar','Remove from favorites'):t('space.starPlace','Add to favorites'));
  }
  // Map selection only stages the destination. Keep this control separate
  // from the flight controls, which are also used outside the map.
  const travel=document.createElement('button');
  travel.type='button';travel.className='btn gold atlas-travel';
  travel.textContent=t('map.travel','Travel');travel.hidden=true;
  ui.actions.after(travel);
  function clear(){
    revision++;selected=null;trip.hidden=travel.hidden=true;travel.onclick=null;
  }
  function review(b,accept){
    clear();
    selected=b;
    const title=b.name||label(b);
    $('.atlas-destination').textContent=title;
    const guide=$('.atlas-guide');
    guide.textContent=planet?label(planet.body)+' · '+number(b.lat,{maximumFractionDigits:5})+'°, '+number(b.lon,{maximumFractionDigits:5})+'°':'';
    guide.hidden=!guide.textContent;
    ui.actions.hidden=ui.site.hidden=true;
    save.hidden=!b.id;favoriteState();
    travel.setAttribute('aria-label',t('map.to','Travel to {name}',{name:title}));
    travel.disabled=ui.target.disabled;
    trip.hidden=travel.hidden=false;
    travel.onclick=()=>{
      if(!trip.hidden&&!ui.target.disabled&&selected===b)accept();
    };
  }
  async function pick(b){
    if(!b||ui.target.disabled)return;
    if(b.catalogPlanet&&!catalog)return;
    clear();save.hidden=false;
    const selectionRevision=++revision;
    if(b.catalogPlanet){
      status.textContent=t('exo.loading','Loading planetary system…');
      try{
        const group=await catalog.load(b.system);
        if(selectionRevision!==revision||ui.target.disabled)return;
        b=group.planets.find(p=>p.id===b.id);
        status.textContent='';
        if(!b.center){
          selected=b;trip.hidden=false;
          $('.atlas-destination').textContent=b.id;
          favoriteState();updateTrip();return;
        }
      }catch{
        if(selectionRevision===revision)status.textContent=t('space.failed','Download failed. Please try again.');
        return;
      }
    }
    if(ui.visitPlace){
      const body=planet?.body||b,site=planet?{...b}:null;
      if(site&&!site.name)b={...site,name:t('space.coordinates','Space coordinates')};
      return review(b,()=>ui.visitPlace(body,site,true));
    }
    if(planet)return;
    choose(b);selected=b;trip.hidden=false;favoriteState();
    $('.atlas-destination').textContent=label(b);
    updateTrip();
  }
  function updateTrip(){
    if(!selected)return;
    if(!travel.hidden){travel.disabled=ui.target.disabled;return;}
    const km=rows.find(r=>r.body===selected)?.km;
    const guide=$('.atlas-guide');
    if(selected.exoplanet&&!selected.center){
      const record=selected.describe();
      const details=record.range+' · '+record.description;
      if(guide.textContent!==details)guide.textContent=details;
      guide.hidden=false;
      ui.site.hidden=ui.actions.hidden=ui.fly.hidden=true;
      return;
    }
    ui.fly.hidden=false;
    const caption=[ui.detail(selected)||(selected.parent?label({id:selected.parent}):''),km==null?'':distance(km)].filter(Boolean).join(' · ');
    if(guide.textContent!==caption)guide.textContent=caption;
    guide.hidden=!caption;
    ui.site.hidden=locked||selected.id!=='Mars';
    ui.actions.hidden=locked||ui.target.disabled||ui.fly.disabled;
  }
  $('.atlas-cancel').onclick=clear;
  save.onclick=()=>{if(selected)toggle(selected.id);};
  function toggle(id){
    const updated=saved.includes(id)?saved.filter(v=>v!==id):[id,...saved];
    try{localStorage.setItem(key,JSON.stringify(updated));saved=updated;favoriteState();render();}
    catch{status.textContent=t('map.read','Cannot read favorites in this browser.');}
  };
  function render(reset=false){
    if(reset){page=0;list.scrollTop=side.scrollTop=0;}
    for(const [i,tab] of tabs.entries())tab.setAttribute('aria-pressed',String(i===mode));
    filter.hidden=!!planet||mode!==1;
    const term=mode===3?compact(query):'';
    const items=mode===2?saved.map(id=>available.find(b=>b.id===id)||{id,name:id}):
      mode===0?rows.filter(r=>planet||r.km>0).map(r=>r.body):
      mode===3?available.filter(b=>b.catalogPlanet?
        (b.search??=[b.id,b.alias,category(b)].map(compact).join('|')).includes(term):
        fold(name(b)+' '+b.id+' '+category(b)+' '+(b.type||b.star?starDetail(b)+' ':'')+(b.alias||'')+(b.id==='Mars'?' '+ui.site.textContent:'')).includes(query)):
      available.filter(b=>!filter.value||category(b)===filter.value);
    const count=Math.max(1,Math.ceil(items.length/pageSize));
    page=Math.min(page,count-1);pages.hidden=count===1;
    prev.disabled=page===0;next.disabled=page>=count-1;
    pages.querySelector('span').textContent=number(page+1)+' / '+number(count);
    status.textContent=items.length?'':mode===2?t('space.emptySaved','Select a destination and tap ☆ to save it.'):t('space.missing','No match in this catalog');
    const fragment=document.createDocumentFragment();
    for(const item of items.slice(page*pageSize,(page+1)*pageSize)){
      const button=document.createElement('button');
      button.type='button';button.className='atlas-option';button.textContent=name(item);
      if(mode===0){
        const small=document.createElement('small');
        small.textContent=distance(rows.find(r=>r.body===item).km);button.append(small);
      }
      const kind=!planet&&(item.type||item.star||item.id==='Sun')?stellarName(item):'';
      if(mode!==0&&(kind||item.unplaced)){
        const small=document.createElement('small');
        small.textContent=item.type==='pulsar'&&item.id.endsWith(' Pulsar')?
          t('star.singleNeutron','Neutron star'):kind||t('exo.noDistance','Distance unknown');
        button.append(small);
      }
      button.disabled=ui.target.disabled;
      button.onclick=async()=>{
        const id=revision;
        const b=available.find(v=>v.id===item.id)||await lookup(item.id);
        if(id===revision&&b)pick(b);
      };
      const row=document.createElement('div'),star=document.createElement('button');
      row.className='place-row';star.className='save-place';star.type='button';
      const active=saved.includes(item.id);
      star.textContent=active?'★':'☆';
      star.setAttribute('aria-pressed',String(active));
      star.setAttribute('aria-label',(active?t('space.unstar','Remove from favorites'):t('space.starPlace','Add to favorites'))+' · '+name(item));
      star.onclick=()=>toggle(item.id);
      row.append(button,star);fragment.append(row);
    }
    list.replaceChildren(fragment);
  }
  function tab(i){revision++;clear();mode=i;input.value=query='';filter.value='';render(true);}
  tabs.forEach((el,i)=>el.onclick=()=>tab(i));
  filter.onchange=()=>render(true);
  prev.onclick=()=>{page--;render();list.scrollTop=side.scrollTop=0;};
  next.onclick=()=>{page++;render();list.scrollTop=side.scrollTop=0;};
  async function lookup(q){
    if(layer!=='1'&&layer!=='3')return;
    try{return await ui.lookupStar(q);}
    catch{status.textContent=t('space.failed','Download failed. Please try again.');}
  }
  input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation();};
  input.oninput=()=>{revision++;if(!input.value)tab(1);};
  form.onsubmit=async e=>{
    e.preventDefault();clear();const id=++revision;
    query=fold(input.value);
    if(!query)return tab(1);
    // The map redraws less frequently than the index resolves. Searching
    // during that interval still needs to see every row in the catalog.
    if(layer==='1'&&!available.some(b=>b.catalogPlanet)){
      status.textContent=t('exo.loading','Loading planetary system…');
      const db=catalog||await loadCatalog();
      if(id!==revision||!db)return;
      if(!available.some(b=>b.catalogPlanet))available=available.concat(db.rows);
    }
    mode=3;render(true);
    const term=compact(query);
    const exact=(layer==='1'&&catalog?.byName.get(input.value.trim()))||
      available.find(b=>b.catalogPlanet?(b.match??=compact(b.id))===term:
        fold(name(b))===query||fold(b.id)===query||b.alias&&compact(b.alias)===term);
    if(exact)return pick(exact);
    if(planet)return;
    const mars=available.find(b=>b.id==='Mars');
    const site=Array.from(ui.site.options).find(o=>fold(o.text).includes(query));
    if(mars&&site){
      ui.site.value=site.value;
      pick(mars);
      ui.site.onchange?.();
      return;
    }
    if(list.childElementCount||!['1','3'].includes(layer))return;
    status.textContent=t('space.waitSky','Waiting for the star catalog');
    const b=await lookup(query);
    if(id!==revision)return;
    if(b){query=fold(b.id);if(!available.includes(b))available.push(b);render(true);pick(b);}
    else render();
  };
  function open(id,surface){
    planet=surface;
    layer=id;clear();version='';available=[];rows=[];
    key='world.space.favorites.v1.'+(account.state==='in'?account.who:'guest')+'.'+layer;
    try{
      const ids=JSON.parse(localStorage.getItem(key)||'[]').filter(s=>typeof s==='string');
      saved=[...new Set(ids.map(id=>id==='HYG 118441'?'Sirius B':id))];
    }catch{saved=[];}
    if(layer==='1')loadCatalog();
    input.placeholder=layer==='1'?t('exo.search','Star, planet or black hole'):layer==='3'?t('space.lookup','Star name or HIP number'):t('space.search','Search destinations');
    input.setAttribute('aria-label',input.placeholder);
    tab(1);status.textContent='';
  }
  function update(entries,belongs,ground,sky){
    if(layer==='3'&&sky!==patterns){patterns=sky;version='';}
    locked=!!ground;
    rows=entries.filter(r=>belongs(r.body)).sort((a,b)=>a.km-b.km);
    const newVersion=[planet?.body.id==='Mars'?planet.sites.filter(s=>s.sol).map(s=>s.sol).join():null,bodies.length,ui.target.disabled,layer,layer==='1'&&catalog?.rows.length].join('/');
    if(version!==newVersion){
      version=newVersion;
      available=planet?planet.sites:bodies.filter(belongs);
      if(layer==='1'){
        // Keep the index out of the simulation, DOM select and sky renderer.
        const special=available.filter(b=>b.type),stars=available.filter(b=>!b.type&&!b.exoplanet);
        const holes=special.filter(b=>b.type==='hole'),rest=special.filter(b=>b.type!=='hole');
        const worlds=catalog?.rows||[];
        available=[...holes.slice(0,2),...worlds.slice(0,2),...rest,...holes.slice(2),...worlds.slice(2,12),...stars,...worlds.slice(12)];
      }
      if(layer==='0'){
        const order=['Sun','Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune'];
        const rank=b=>order.includes(b.id)?order.indexOf(b.id):b.craft?10:11;
        available.sort((a,b)=>rank(a)-rank(b));
      }
      if(layer==='3'&&patterns){
        // Keep constellation search separate from per-frame physics and
        // the target select. Only the chosen star joins the flight.
        available=[...patterns.stars].sort((a,b)=>a.mag-b.mag);
        for(const b of bodies)if(belongs(b)&&!patterns.byName.has(b.id))available.push(b);
      }
      if(layer==='2'){
        const known=new Set(available.map(b=>b.id));
        // Search, places and favourites use the same catalogue as the
        // visible point field. Keep it out of the orbital simulation.
        for(const b of galaxies)if(!known.has(b.id))available.push(b);
        available.sort((a,b)=>Number(b.type==='hole')-Number(a.type==='hole')||Number(!!b.galaxy)-Number(!!a.galaxy));
      }
      const old=filter.value;
      filter.replaceChildren(new Option(t('map.all','All places'),''));
      const categories=[...new Set(available.map(category))];
      if(layer==='3')categories.sort((a,b)=>a.localeCompare(b));
      for(const c of categories)filter.add(new Option(c,c));
      filter.value=old;if(filter.selectedIndex<0)filter.selectedIndex=0;
      render();
    }else if(mode===0){
      const near=rows.filter(r=>planet||r.km>0).slice(page*pageSize,(page+1)*pageSize);
      near.forEach((r,i)=>{const el=list.children[i]?.firstElementChild;if(el?.firstChild?.textContent===name(r.body))el.lastChild.textContent=distance(r.km);else version='';});
    }
    updateTrip();
  }
  return {open,update,pick,review,clear,catalog(rows){galaxies=rows;version='';},close(){revision++;available=[];rows=[];list.replaceChildren();clear();}};
}
