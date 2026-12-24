import {buildingWays} from './footprints.js';
import {N} from './projection.js';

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
        }else row.ways=data;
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
  return {reset,follow,around,get busy(){return !!job},get revision(){return rev}};
}

// A reproducible local comparison, not a percentage of the physical city.
// One reference outline counts once even if its counterpart has many tiers.
export function coverage(x,z,blocks,details,other,inside,campus,loading){
  const local=h=>(h.x-x)**2+(h.z-z)**2<=180**2;
  const structures=[...blocks.values()].flatMap(b=>b.houses).concat(campus);
  const supports=structures.filter(h=>h.part==='post'&&local(h)).length;
  const cores=new Set();
  const all=structures.filter(h=>{
    if(h.lift)return false;
    if(!h.part)return true;
    if(h.part!=='core'||cores.has(h.anchor))return false;
    cores.add(h.anchor);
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
  compare('OpenStreetMap outlines',details.ways);
  compare('Overture outlines',other.around(x,z,180));
  count('Mapped footprints',mapped.length,visible.length);
  count('Mapped or surveyed heights',mapped.filter(h=>h.surveyHeight||h.measured||h.model||h.unknown===false||h.faces).length,mapped.length);
  count('Mapped architecture or roof shape',mapped.filter(h=>h.metadata?.architecture||h.shape&&!h.surveyHeight).length,mapped.length);
  count('Roof colour or material',mapped.filter(h=>h.tile&&!h.paletteTile).length,mapped.length);
  count('Wall colour or material',mapped.filter(h=>h.colour||h.model?.mapped).length,mapped.length);
  return {rows,supports,loading:loading||details.busy||other.busy,limited:details.limited,
    added:mapped.filter(h=>h.direct||h.source==='Overture').length};
}

export function coveragePanel(el,read){
  if(!read)return;
  let timer;
  function render(){
    if(!el.isConnected||!el.open)return;
    const {rows,supports,loading,limited,added}=read();
    const body=el.querySelector('div');body.replaceChildren();
    for(const {label,n,total} of rows){
      const line=document.createElement('p'),amount=document.createElement('b');
      line.textContent=label;amount.textContent=total?n+' / '+total:'No data';
      line.append(amount);body.append(line);
      if(total){
        const meter=document.createElement('progress');meter.max=total;meter.value=n;
        meter.setAttribute('aria-label',label);body.append(meter);
      }
    }
    const note=document.createElement('small');
    note.textContent=(loading?'Checking nearby sources… ':limited?'Partial source response. ':'')+
      added+' additional buildings. '+(supports?supports+' mapped pillars rendered separately. ':'')+
      'The first two rows show matches to downloaded outlines. Sources can overlap or miss buildings. Remaining details are estimated.';
    body.append(note);
    timer=setTimeout(render,loading?900:3500);
  }
  el.ontoggle=()=>{clearTimeout(timer);render()};
}
