import {preserved} from './handmade.js';
import {roofTiles} from './roofTiles.js';
import {undergroundName} from '../regions/us/berkeley/campusMap.js';
import {t} from '../../../i18n.js';
import {buildingWays} from './footprints.js';
import {N} from '../geography/projection.js';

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
    // Match streets.follow's five 128 m cells per axis. A player near
    // a cell edge can see up to 384 m into the opposite side of the grid.
    // Keep the original polar budget where a grid spans >2 tiles per axis.
    const grid=span>=640;
    const cx=grid?(Math.floor(x/128)+.5)*128:x;
    const cz=grid?(Math.floor(z/128)+.5)*128:z;
    const radius=grid?320:240;
    for(const a of [-radius,radius])for(const b of [-radius,radius]){
      const v=Math.floor(oz+(cz+b)/span);
      if(v>=0&&v<N)keep.add(Math.floor(ox+(cx+a)/span)+','+v);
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
    if(preserved(h)||h.authored||h.reviewedShell||h.edited||h.profile||h.styleInfo||h.coverageTier===2||
       h.source==='Overture'||h.inferred||h.lift||h.part||h.tiered||h.campusArt||h.model||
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


// The renderer works on fitted copies. Join by identical ring collection
// on the successful mount, never a nearby centroid, name or atlas pin.
export const captureCoverage=typeof location!=='undefined'&&
  new URLSearchParams(location.search).get('dev')==='1';
const drawnScopes=captureCoverage?new WeakMap():null,mappedScopes=captureCoverage?new WeakMap():null;
function roomDoor(d){
  return d&&Number.isFinite(d.normal)&&Number.isFinite(d.y)&&
    (typeof d.campusRoom?.create==='function'||d.officeLobby&&typeof d.createLobby==='function'||
     d.id==='cal-south-main'&&d.southRoom||d.id==='cal-mclaughlin-main'&&d.gladePair||
     d.id==='cal-durant-west'&&d.durantLeaf);
}
function roomBinding(b){
  const art=b.campusArt;
  return typeof art?.mapAt==='function'&&(typeof art.interior==='function'||art.entryId||art.tickEntry)||
    b.interiorDoors?.some?.(roomDoor)||b.doors?.some?.(roomDoor);
}
export function recordFootprint(group,b,wall,roof,fittings){
  // Three component grades and a binding flag. Never retain fitted shells.
  const code=wall+10*roof+100*fittings+(roomBinding(b)?1000:0);
  if(!code)return;
  let scopes=drawnScopes.get(group);
  if(!scopes)drawnScopes.set(group,scopes=new Map());
  scopes.set(b.rim,code);
}
export function bindFootprint(group,b){
  const code=drawnScopes.get(group)?.get(b.rim);
  if(code)mappedScopes.set(b,code);
  else mappedScopes.delete(b);
}
function campusBinding(b){
  if(b.entry?.id==='cal-doe-main'&&Number.isFinite(b.landing))return true;
  if(b.campusArt?.id===61&&b.name==='Zellerbach Playhouse')return true;
  return b.doors?.some?.(d=>d&&Number.isFinite(d.normal)&&(
    d.id==='cal-sather-north'||d.id==='cal-vlsb-north'||d.id==='cal-hmmb-south'||
    d.primary&&(b.name==='Moffitt Undergraduate Library'||b.name==='Bancroft Library'||
      b.name==='Wheeler Hall'||d.id==='campus-slot-11'&&b.name==='C V Starr East Asian Library')));
}
export function footprintCoverage(b){
  const code=mappedScopes?.get(b)||0;
  const wallTier=code%10||null,roofTier=Math.floor(code/10)%10||null,
    fittingsTier=Math.floor(code/100)%10||null;
  const interiorStatus=code>=1000||roomBinding(b)||campusBinding(b)?'modeled':null;
  let coverageTier=null,coverageScope=null;
  if(wallTier){coverageTier=wallTier;coverageScope='wall finish'}
  if(roofTier&&(coverageTier==null||roofTier<coverageTier)){
    coverageTier=roofTier;coverageScope='roof colour';
  }
  if(fittingsTier&&(coverageTier==null||fittingsTier<coverageTier)){
    coverageTier=fittingsTier;coverageScope='roof fittings';
  }
  // Davis west only. ODAC west and Engineering south photographs.
  // Require the fitted threshold and its registered room, not the name alone.
  if(b.campusArt?.entryId==='cal-davis-west'&&b.name==='Davis Hall'&&
     b.doors?.some?.(d=>d?.id==='cal-davis-west'&&d.primary&&d.floorId==='3'&&
        d.glazedEntry&&typeof d.campusRoom?.create==='function'&&roomDoor(d))){
    coverageTier=1;coverageScope='west entrance';
  }
  // No implicit promotion for artwork, map callbacks or completed assignments.
  // No revision-bound whole-building approval is available on these models.
  return {coverageTier,coverageScope,interiorStatus,wallTier,roofTier,fittingsTier};
}

// Dev only. Fractions of projected map area under observed outlines by
// strongest component. The last slot is ungraded. Empty space is unassessed.
export function areaCoverage(cx,cy,scale,w,h,sources){
  const blank=()=>[0,0,0,0,0,0],shares=blank(),cells=[],roofSamples=[];
  const result={cells,shares,roofSamples,incomplete:false};
  if(!captureCoverage||!(w>0&&h>0&&scale>0)||!Number.isFinite(cx+cy+w+h+scale))return result;
  const wrap=x=>x-Math.round(x);
  // Archive availability alone contributes no graded area.
  for(const key of roofTiles){
    const size=scale/N,x=w/2+wrap((Math.floor(key/N)+.5)/N-cx)*scale-size/2,
      y=h/2+((key%N)/N-cy)*scale;
    if(x<w&&x+size>0&&y<h&&y+size>0)roofSamples.push({x,y,w:size,h:size});
  }
  const frame=sources.get('street')?.[1]??sources.get('campus')?.[1];
  if(!frame?.span)return result;
  const px=scale/(N*frame.span),edge=128*px,pitch=2*px;
  const ox=w/2+wrap(frame.ox/N-cx)*scale,oy=h/2+(frame.oz/N-cy)*scale;
  if(!Number.isFinite(ox+oy+edge)||edge<=0)return result;
  // Integrate horizontal intervals at the midpoint of each 2 m strip.
  // Parity preserves holes. Sweep only occupied rows, even at global zoom.
  const rows=new Map(),bins=new Map();
  let vertices=0,work=0,events=0,records=0;
  // Only explicit fitted surface polygons on an accepted live model.
  // A path cannot lend its evidence to its host or any adjacent parcel.
  const areaGrade=Symbol();
  function* shapes(houses){
    for(const b of houses){
      yield b;
      const art=b?.campusArt;
      if(typeof art?.coverageAreas!=='function')continue;
      for(const patch of art.coverageAreas()){
        if(!patch?.rim?.[0]?.length||!patch.scope||!patch.revision||!patch.rule)continue;
        yield {rim:patch.rim,[areaGrade]:patch.coverageTier===3?3:5};
      }
    }
  }
  outer:for(const [houses,f] of sources.values()){
    if(!houses?.length||!f?.span)continue;
    const unit=scale/(N*f.span);
    for(const b of shapes(houses)){
      if(++records>24000){result.incomplete=true;break outer}
      if(!b?.rim?.[0]?.length||undergroundName(b.name))continue;
      const u=b.rim[0][0][0],anchor=w/2+wrap(f.ox/N+u/(N*f.span)-cx)*scale-u*unit;
      const top=h/2+(f.oz/N-cy)*scale;
      let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity,n=0;
      for(const ring of b.rim){
        n+=ring.length;
        if(vertices+n>280000){result.incomplete=true;break outer}
        for(const [x,z] of ring){
          if(x<l)l=x;if(x>r)r=x;if(z<t)t=z;if(z>d)d=z;
        }
      }
      vertices+=n;
      if(anchor+l*unit>=w||anchor+r*unit<=0||top+t*unit>=h||top+d*unit<=0)continue;
      const start=Math.floor((Math.max(0,top+t*unit)-oy)/pitch);
      const end=Math.ceil((Math.min(h,top+d*unit)-oy)/pitch);
      if(!Number.isFinite(start+end)||end<=start)continue;
      work+=n*(end-start);
      if(work>2500000){result.incomplete=true;break outer}
      const grade=b[areaGrade]??footprintCoverage(b).coverageTier??5,cuts=[];
      for(let j=start;j<end;j++){
        const y0=Math.max(0,oy+j*pitch),y1=Math.min(h,oy+(j+1)*pitch);
        const z=((y0+y1)/2-top)/unit;
        cuts.length=0;
        for(const ring of b.rim){
          let a=ring[ring.length-1];
          for(const q of ring){
            if((a[1]>z)!==(q[1]>z))cuts.push(anchor+(a[0]+(z-a[1])*(q[0]-a[0])/(q[1]-a[1]))*unit);
            a=q;
          }
        }
        cuts.sort((a,b)=>a-b);
        for(let i=1;i<cuts.length;i+=2){
          const x0=Math.max(0,cuts[i-1]),x1=Math.min(w,cuts[i]);
          if(!(x1>x0))continue;
          if(++events>80000){result.incomplete=true;break outer}
          let row=rows.get(j);
          if(!row)rows.set(j,row=[]);
          row.push([x0,grade,1],[x1,grade,-1]);
        }
      }
    }
  }
  let pieces=0;
  for(const [j,row] of rows){
    const band=Math.floor(j/64),y=Math.max(0,oy+band*edge),bottom=Math.min(h,oy+(band+1)*edge);
    const dy=Math.min(h,oy+(j+1)*pitch)-Math.max(0,oy+j*pitch);
    const active=blank();
    let previous=0;
    row.sort((a,b)=>a[0]-b[0]);
    for(const [x,g,delta] of row){
      if(x>previous){
        const grade=active.findIndex(v=>v>0);
        if(grade>=0){
          const end=Math.ceil((x-ox)/edge);
          for(let col=Math.floor((previous-ox)/edge);col<end;col++){
            if(++pieces>160000){result.incomplete=true;return result}
            const left=Math.max(0,ox+col*edge),right=Math.min(w,ox+(col+1)*edge);
            const dx=Math.min(right,x)-Math.max(left,previous);
            if(!(dx>0&&dy>0&&right>left&&bottom>y))continue;
            const key=band+':'+col;
            let cell=bins.get(key);
            if(!cell){
              if(cells.length>=4096){result.incomplete=true;return result}
              cell={x:left,y,w:right-left,h:bottom-y,shares:blank()};
              bins.set(key,cell);cells.push(cell);
            }
            const area=dx*dy;
            shares[grade]+=area/(w*h);
            cell.shares[grade]+=area/(cell.w*cell.h);
          }
        }
      }
      active[g]+=delta;previous=x;
    }
  }
  return result;
}
