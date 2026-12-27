import {t} from '../i18n.js';
import {buildingWays} from './footprints.js';
import {N} from './projection.js';

// Both tile decoders emit clockwise exterior rings, without a closing point.
// Require every corner to agree after rotating the starting index. This
// bounds the entire outline, including recesses in attached houses. Skip
// simplified, multipart and courtyard buildings rather than guessing.
function sameOutline(h,q){
  const a=h.rim[0],b=q.rim[0];
  if(a.length!==b.length||Math.abs(q.size-h.size)>h.size*.12||
     (h.x-q.x)**2+(h.z-q.z)**2>1)return false;
  const tolerance=Math.min(1,h.size*.0064);
  outer: for(let start=0;start<b.length;start++){
    for(let i=0;i<a.length;i++){
      const p=a[i],v=b[(start+i)%b.length];
      if((p[0]-v[0])**2+(p[1]-v[1])**2>tolerance)continue outer;
    }
    return true;
  }
  return false;
}

const finishes=[['colour','building:material'],['tile','roofMaterial']];
function fillGaps(h,q){
  const changes={};
  const levels=h.levels||q.levels;
  const missingHeight=h.unknown&&!h.measured;
  // Even a perfect outline can represent two different years of a building.
  // Keep its existing vertical dimensions if either record contradicts them.
  if((!h.levels||!q.levels||h.levels===q.levels)&&
     (!levels||(missingHeight?q.height:h.height)>=levels*2.1)){
    if(missingHeight&&(!q.unknown||!h.levels&&q.levels)){
      changes.height=q.height;changes.unknown=q.unknown;changes.estimate=null;
    }
    if(!h.levels&&q.levels){changes.levels=q.levels;changes.estimate=null}
  }
  if(!h.shape&&q.shape&&!(q.shape==='flat'&&h.roofHeight>0))changes.shape=q.shape;
  const shape=h.shape||changes.shape,rise=changes.height??h.height;
  if(changes.shape||changes.height)changes.pitched=shape?shape!=='flat':rise<16;
  if(!Number.isFinite(h.roofHeight)&&q.roofHeight>0&&q.roofHeight<=rise-2.5&&
     shape!=='flat'&&(!q.shape||shape===q.shape))changes.roofHeight=q.roofHeight;
  for(const [field,key] of finishes){
    if(h.metadata?.[key])continue;
    if(!h[field]&&q[field])changes[field]=q[field];
    if(q.metadata?.[key]){
      changes.metadata??={...h.metadata};
      changes.metadata[key]=q.metadata[key];
    }
  }
  return Object.keys(changes).length?{...h,...changes,overtureDetail:true}:h;
}

// Keep only the tiles touching the player's neighbourhood. Load the closest
// one first, independently of the world renderer and of the Overpass query.
export function supplement(frame,refresh){
  const tiles=new Map();
  let job,next=0,px=Infinity,pz=Infinity,rev=0;
  function reset(){
    job?.controller.abort();tiles.clear();job=null;next=0;px=pz=Infinity;rev++;
  }
  function follow(x,z){
    const now=performance.now();
    if(now<next&&Math.hypot(x-px,z-pz)<160)return;
    next=now+550;px=x;pz=z;
    const {ox,oz,span}=frame;
    const i=Math.floor(ox+x/span),j=Math.floor(oz+z/span);
    const keep=new Set([i+','+j]);
    for(const a of [-240,240])for(const b of [-240,240]){
      const v=Math.floor(oz+(z+b)/span);
      if(v>=0&&v<N)keep.add(Math.floor(ox+(x+a)/span)+','+v);
    }
    for(const [k,v] of tiles)if(!keep.has(k)){
      if(job===v){v.controller.abort();job=null}
      tiles.delete(k);rev++;refresh();
    }
    if(job)return;
    for(const k of keep){
      const prev=tiles.get(k);
      if(prev&&(!prev.retry||now<prev.retry))continue;
      const [tx,tz]=k.split(',').map(Number);
      const row={controller:new AbortController(),ways:[]};
      tiles.set(k,row);job=row;
      buildingWays(tx,tz,frame,row.controller.signal).catch(()=>[]).then(data=>{
        if(job!==row)return;
        job=null;
        if(!data.length){
          // No reference coverage, or an unavailable archive. Back off on
          // repeated empty results so open water never polls continuously.
          if(!prev)row.retry=performance.now()+60000;
        }else{
          row.ways=data;
          // Index once per downloaded tile. Dropping the tile also frees its index.
          row.index=new Map();
          for(const h of data){
            if(h.rim.length!==1||h.rim[0].length>64||h.size<12||
               h.unknown&&!h.levels&&!h.shape&&!h.roofHeight&&!h.colour&&!h.tile&&!h.metadata)continue;
            const k=Math.floor(h.x/32)+','+Math.floor(h.z/32);
            if(!row.index.has(k))row.index.set(k,[]);
            row.index.get(k).push(h);
          }
        }
        rev++;refresh();
      });
      break;
    }
  }
  function around(x,z,r){
    const ways=[];
    for(const row of tiles.values())for(const h of row.ways){
      if(Math.abs(h.x-x)<=r&&Math.abs(h.z-z)<=r)ways.push(h);
    }
    return ways;
  }
  function enrich(h){
    if(h.detailTier===1||h.source==='Overture'||h.inferred||h.lift||h.part||h.tiered||h.campusArt||h.model||
       h.surveyHeight||h.size<12||h.rim.length!==1||h.rim[0].length>64)return h;
    let match;
    for(let i=Math.floor((h.x-1)/32);i<=Math.floor((h.x+1)/32);i++)
    for(let j=Math.floor((h.z-1)/32);j<=Math.floor((h.z+1)/32);j++){
      const k=i+','+j;
      for(const row of tiles.values()){
        const candidates=row.index?.get(k);
        if(!candidates)continue;
        for(const q of candidates){
          if(!sameOutline(h,q))continue;
          if(match)return h;
          match=q;
        }
      }
    }
    return match?fillGaps(h,match):h;
  }
  return {reset,follow,around,enrich,get busy(){return !!job},get revision(){return rev}};
}

// Record building evidence, independent of travel pins or the size of a city.
// A mapped footprint or height alone tells us little about its appearance.
const categories = [
  ['custom','Custom artwork'],
  ['source','Survey or material data'],
  ['inferred','Inferred style'],
  ['defaults','Default appearance']
];
function appearance(h, surveyed) {
  if (h.detailTier===1 || h.campusArt || h.styleInfo?.spec || surveyed && h.profile) return 'custom';
  if (!h.inferred && (surveyed || h.model || h.surveyHeight || h.metadata?.architecture ||
      h.metadata?.['building:material'] || h.metadata?.roofMaterial ||
      h.shape && !h.tiered || h.colour || h.tile && !h.paletteTile)) return 'source';
  if (h.inferred || h.kind || h.design || h.east || h.residential || h.tenants?.length) return 'inferred';
  return 'defaults';
}

function digest(x,z,blocks,campus,examples) {
  const counts={custom:0,source:0,inferred:0,defaults:0,total:0,estimatedWalls:0,estimatedRoofs:0};
  const named=[], cores=new Set();
  let nearest='',distance=Infinity;
  function inspect(h,surveyed) {
    const d=(h.x-x)**2+(h.z-z)**2;
    if (!(d<=180**2) || (h.lift && !h.campusArt)) return;
    if (h.part) {
      if (h.part!=='core' || cores.has(h.anchor || h)) return;
      cores.add(h.anchor || h);
    }
    const tier=appearance(h,surveyed);
    // Even a surveyed height or a custom profile can use palette colours.
    if (!(h.colour || h.model?.mapped || h.metadata?.['building:material'])) counts.estimatedWalls++;
    if (!(h.tile && !h.paletteTile || h.metadata?.roofMaterial)) counts.estimatedRoofs++;
    counts[tier]++;
    counts.total++;
    if (typeof h.name==='string' && h.name.trim()) {
      const name=h.name.trim().slice(0,80);
      if (d<distance) { distance=d; nearest=name; }
      if (examples) named.push({name,tier,d});
    }
  }
  for (const h of campus) inspect(h,true);
  for (const b of blocks.values()) for (const h of b.houses) inspect(h,false);
  named.sort((a,b)=>a.d-b.d);
  return {counts,nearest,named};
}

// Keep one compact snapshot per named area. No trips, exact positions,
// account identifiers or player names in the report. Never send it upstream.
const revision=import.meta.url.match(/\/r\/([a-f0-9]{24})\//)?.[1] || 'local';
const maxAreas=64;
export function detailHistory() {
  let key,entries=[],next=0,queued=false;
  function open(owner) {
    if (!owner || key===owner+'.details.v1') return;
    key=owner+'.details.v1';
    entries=[];next=0;
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if (Array.isArray(data)) entries=data.slice(0,maxAreas).filter(e=>
        typeof e?.name==='string' && e.name.length<=80 && typeof e.area==='string' &&
        Number.isInteger(e.total) && e.total>0 &&
        ['estimatedWalls','estimatedRoofs'].every(k=>Number.isInteger(e[k]) && e[k]>=0 && e[k]<=e.total) && categories.every(([k])=>Number.isInteger(e[k]) && e[k]>=0 && e[k]<=e.total));
    } catch {}
  }
  function save(report,lat,lon) {
    if (!key || report.loading || !report.counts.total || !report.nearest) return;
    const {counts,nearest:name,limited,pacing}=report;
    // About one city block. A different address on the same block replaces
    // the old sample. The report is a snapshot of a view, not a census.
    const area=Math.floor(lat*500)+','+Math.floor(lon*500);
    const old=entries.find(e=>e.area===area);
    if (old?.revision===revision && ((!old.limited && limited) ||
        (!pacing || old.pacing && old.pacing.p95Ms>=pacing.p95Ms) &&
        old.name===name && old.limited===limited && old.total===counts.total &&
        old.estimatedWalls===counts.estimatedWalls && old.estimatedRoofs===counts.estimatedRoofs &&
        categories.every(([k])=>old[k]===counts[k]))) return;
    const worst=old?.revision===revision && old.pacing && (!pacing || old.pacing.p95Ms>=pacing.p95Ms) ? old.pacing : pacing;
    entries=[{area,name,...counts,limited,revision,pacing:worst},...entries.filter(e=>e.area!==area)].slice(0,maxAreas);
    try { localStorage.setItem(key,JSON.stringify(entries)); } catch {}
  }
  function schedule(owner,read) {
    open(owner);
    if (!key || queued || performance.now()<next) return;
    const current=key;
    queued=true;
    const sample=()=>{
      queued=false;
      if (key!==current) return;
      next=performance.now()+10000;
      const point=read();
      if (point) save(point.report,point.lat,point.lon);
    };
    if (globalThis.requestIdleCallback) requestIdleCallback(sample);
    else setTimeout(sample,120);
  }
  return {open,schedule,save,rows:()=>entries};
}

// A reproducible local comparison, not a percentage of the physical city.
// One reference outline counts once even if its counterpart has many tiers.
export function coverage(x,z,blocks,details,other,inside,campus,loading,brief=false){
  const summary={...digest(x,z,blocks,campus,!brief),loading:!!(loading||details.busy||other.busy),limited:!!details.limited};
  if(brief)return summary;
  const local=h=>(h.x-x)**2+(h.z-z)**2<=180**2;
  const structures=[...blocks.values()].flatMap(b=>b.houses).concat(campus);
  const supports=structures.filter(h=>h.part==='post'&&local(h)).length;
  const cores=new Set();
  const all=structures.filter(h=>{
    if(h.lift&&!h.campusArt)return false;
    if(!h.part)return true;
    if(h.part!=='core'||cores.has(h.anchor||h))return false;
    cores.add(h.anchor||h);
    return true;
  });
  const visible=all.filter(local),mapped=visible.filter(h=>!h.inferred);
  const rows=[];
  function count(label,n,total){
    rows.push({label,n,total});
  }
  function compare(label,ways){
    const seen=new Set();let matched=0;
    for(const q of ways){
      if(!local(q)||seen.has(q.id))continue;
      seen.add(q.id);
      if(all.some(h=>!h.inferred&&(q.id===h.id||Math.hypot(h.x-q.x,h.z-q.z)<=1.25||
        Math.abs(h.x-q.x)<110&&Math.abs(h.z-q.z)<110&&
        (inside(q.x,q.z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(q.x,q.z,r))||
         inside(h.x,h.z,q.rim[0])&&!q.rim.slice(1).some(r=>inside(h.x,h.z,r))))))matched++;
    }
    count(label,matched,seen.size);
  }
  for(const [tier,label] of categories)count(label,summary.counts[tier],summary.counts.total);
  count('Walls without mapped finishes',summary.counts.estimatedWalls,summary.counts.total);
  count('Roofs without mapped finishes',summary.counts.estimatedRoofs,summary.counts.total);
  compare('OpenStreetMap outlines',details.ways);
  compare('Overture outlines',other.around(x,z,180));
  count('Mapped footprints',mapped.length,visible.length);
  count('Overture details on existing footprints',mapped.filter(h=>h.overtureDetail).length,mapped.length);
  count('Mapped or surveyed heights',mapped.filter(h=>h.surveyHeight||h.measured||h.model||h.unknown===false||campus.includes(h)).length,mapped.length);
  count('Mapped architecture or roof shape',mapped.filter(h=>h.metadata?.architecture||h.shape&&!h.surveyHeight).length,mapped.length);
  count('Roof colour or material',mapped.filter(h=>h.tile&&!h.paletteTile).length,mapped.length);
  count('Wall colour or material',mapped.filter(h=>h.colour||h.model?.mapped).length,mapped.length);
  return {...summary,rows,supports,
    added:mapped.filter(h=>h.direct||h.source==='Overture').length};
}

export function coveragePanel(el,read){
  if(!read)return;
  let timer;
  function render(){
    if(!el.isConnected||!el.open)return;
    if(location.hash!=='#dev'){stop();return}
    const {rows,supports,loading,limited,added,named,history,pacing,authoredArt}=read();
    const body=el.querySelector('div');body.replaceChildren();
    if(pacing){
      const line=document.createElement('small');
      line.textContent='Recent frames · '+pacing.medianMs+' ms median · '+pacing.p95Ms+' ms at 95% · '+pacing.stalls+' frames ≥ 80 ms';
      body.append(line);
      if(pacing.peakMs){
        const peaks=document.createElement('small');
        peaks.textContent=pacing.weather+' · rain effects '+pacing.rainEffects+' · quality step '+pacing.step+
          ' · '+pacing.draws+' draws · '+pacing.geometries+' geometries · '+pacing.textures+' textures · peak time per task · '+Object.entries(pacing.peakMs).sort((a,b)=>b[1]-a[1]).map(([key,ms])=>key+' '+ms+' ms').join(' · ');
        body.append(peaks);
      }
    }
    // Show mounted art beside the building summary. Do not count sculptures
    // as houses or increase building coverage for the surrounding block.
    if(authoredArt?.length){
      const line=document.createElement('p'),amount=document.createElement('b');
      line.textContent=t('map.authoredArt','Tier 1 · Handcrafted public art');
      amount.textContent=authoredArt.length;
      const examples=document.createElement('small');
      examples.textContent=authoredArt.slice(0,4).map(a=>a.name).join(' · ');
      line.append(amount);body.append(line,examples);
    }
    for(const {label,n,total} of rows){
      const tier=categories.find(c=>c[1]===label)?.[0];
      const line=document.createElement('p'),amount=document.createElement('b');
      line.textContent=label;amount.textContent=total?n+' / '+total:'No data';
      line.append(amount);body.append(line);
      if(total){
        const meter=document.createElement('progress');meter.max=total;meter.value=n;
        meter.setAttribute('aria-label',label);body.append(meter);
        if(tier && n){
          const examples=named.filter(b=>b.tier===tier).slice(0,4).map(b=>b.name);
          if(examples.length){
            const names=document.createElement('small');
            names.textContent=examples.join(' · ');body.append(names);
          }
        }
      }
    }
    const note=document.createElement('small');
    note.textContent=(loading?'Checking nearby sources… ':limited?'Partial source response. ':'')+
      added+' additional buildings. '+(supports?supports+' mapped pillars rendered separately. ':'')+
      'Each building counts once by its strongest appearance evidence. A survey may only supply a height. Unmapped finishes can be artist choices or estimates.';
    body.append(note);
    if(history?.length){
      const heading=document.createElement('strong');
      heading.textContent='Most in need of detail';
      body.append(heading);
      const byGap=history.slice().sort((a,b)=>b.defaults-a.defaults || b.inferred-a.inferred || b.estimatedWalls-a.estimatedWalls || b.estimatedRoofs-a.estimatedRoofs);
      for(const e of byGap.slice(0,5)){
        const item=document.createElement('p');
        item.textContent=e.name+(e.limited?' (partial)':'')+(e.revision!==revision?' (earlier version)':'');
        const gap=document.createElement('b');
        gap.textContent=e.defaults+' default · '+e.inferred+' inferred · '+e.estimatedWalls+' walls to check';
        item.append(gap);body.append(item);
      }
      const note=document.createElement('small');
      note.textContent='Up to 64 named areas on this device. Nearby samples can overlap.';
      body.append(note);
      if(!el.querySelector('button')){
        const button=document.createElement('button');
        button.type='button';button.className='btn';
        button.textContent='Download detail report';
        button.onclick=()=>{
          if(location.hash!=='#dev')return;
          const areas=read().history.map(({name,total,custom,source,inferred,defaults,estimatedWalls,estimatedRoofs,limited,revision,pacing})=>
            ({name,total,custom,source,inferred,defaults,estimatedWalls,estimatedRoofs,limited,revision,worstFrameWindow:pacing}));
          const url=URL.createObjectURL(new Blob([JSON.stringify({radiusMetres:180,areas},null,2)],{type:'application/json'}));
          const link=document.createElement('a');
          link.href=url;link.download='world-details.json';link.click();
          setTimeout(()=>URL.revokeObjectURL(url),10000);
        };
        el.append(button);
      }
    }
    timer=setTimeout(render,loading?900:3500);
  }
  function stop(){
    clearTimeout(timer);
    el.ontoggle=null;
    window.removeEventListener('hashchange',stop);
    el.remove();
  }
  el.ontoggle=()=>{clearTimeout(timer);render()};
  window.addEventListener('hashchange',stop);
  return stop;
}
