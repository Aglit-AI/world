import {preserved} from './handmade.js';
import {bindings} from './previewParts.js';
import {fieldInputs} from './fieldInputs.js';
// Local developer preview only. The producer supplies wall lengths and
// opening coordinates in a different polygon order from the streamed tiles.
const limit=4*1024*1024,cell=32;
function bounds(ring){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,area=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
    area+=x*v-u*z;
  }
  return {x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,area:Math.abs(area)*.5};
}
function edges(rim){
  const out=[];
  for(const [r,ring] of rim.entries())for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    if(l>.05)out.push({r,i,x,z,dx:(u-x)/l,dz:(v-z)/l,l});
  }
  return out;
}
// Project a physical point to the nearest parallel segment, including
// reversed contours and cases where one long wall was split into pieces.
function match(side,d,target){
  const x=side.x+side.dx*d,z=side.z+side.dz*d;
  let best=null,error=2.1;
  for(const t of target){
    if(((side.r===0)!==(t.r===0))||Math.abs(t.dx*side.dx+t.dz*side.dz)<.95)continue;
    const u=x-t.x,v=z-t.z,s=u*t.dx+v*t.dz;
    if(s<-.35||s>t.l+.35)continue;
    const gap=Math.abs(u*t.dz-v*t.dx);
    if(gap<error){error=gap;best={t,s,gap}}
  }
  return best;
}
function agreement(source,target){
  let length=0,aligned=0;
  for(const edge of source){
    if(edge.r)continue;
    length+=edge.l;
    for(const k of [.22,.5,.78]){
      const m=match(edge,edge.l*k,target);
      if(m)aligned+=edge.l*(1-m.gap*.16)/3;
    }
  }
  return aligned/(length||1);
}
export function align(b,row,target,decode){
  const {payload:p,sides}=row;
  const learned=[],openings=[],surfaceRGB=[];
  const byIndex=new Map(sides.map(s=>[s.r+':'+s.i,s]));
  function project(r,i,d){
    const src=byIndex.get(r+':'+i);
    return src&&match(src,d*.1,target);
  }
  const height=b.height/p.height;
  let windows=0;
  for(const [r,i,panes] of p.learned){
    for(const [d,y,w,h] of panes){
      if(++windows>600)throw Error('Oversized wall fit');
      const m=project(r,i,d);
      if(!m||m.s<.2||m.s>m.t.l-.2)continue;
      learned.push([m.t.r,m.t.i,[[m.s*10,y*height,w,h*height]]]);
    }
  }
  if(!learned.length)return;
  for(const [r,i,d,w,h] of p.openings||[]){
    const m=project(r,i,d);
    if(m)openings.push([m.t.r,m.t.i,m.s*10,w,h]);
  }
  for(const [r,i,rgb] of p.surfaceRGB||[]){
    const e=byIndex.get(r+':'+i),m=e&&match(e,e.l/2,target);
    if(m)surfaceRGB.push([m.t.r,m.t.i,rgb]);
  }
  const result=decode(b,{...p,learned,openings,surfaceRGB,estimated:!!row.estimated},row.id);
  if(!result)return;
  result.field=row.id;result.estimated=!!row.estimated;
  return result;
}

function parse(rows){
  if(!Array.isArray(rows)||rows.length>12000)throw Error('Unsupported facade snapshot');
  const output=[];
  for(const row of rows){
    if(!Array.isArray(row))continue;
    const [lat,lon,p]=row;
    if(!Number.isFinite(lat)||Math.abs(lat)>85||!Number.isFinite(lon)||Math.abs(lon)>180||
       !Number.isFinite(p?.height)||p.height<2||p.height>600||!Array.isArray(p.learned)||
       !p.learned.length||p.learned.length>600||!Array.isArray(p.rim)||!p.rim.length||
       p.rim.length>16||p.openings?.length>120||p.surfaceRGB?.length>320)continue;
    let points=0;
    if(!p.rim.every(r=>Array.isArray(r)&&r.length>=3&&(points+=r.length)<=160&&
      r.every(v=>Array.isArray(v)&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&Math.max(Math.abs(v[0]),Math.abs(v[1]))<=500)))continue;
    output.push({lat,lon,payload:p,id:lat+','+lon});
  }
  if(rows.length&&!output.length)throw Error('No valid facade records');
  return output;
}
export function fieldRenderer(frame,city,roads,decode,campus){
  let rows=[],index=new Map(),origin='',etag='',next=0,request,stopped=false,problem='';
  const key=(i,j)=>i+','+j;
  // Keep only references owned by the currently rendered block. Unmounting
  // a block automatically retires its candidates, including on fast travel.
  const candidates=new WeakMap(),attempts=new Map(),estimates=new Map();
  let inference,after=0,anchor=null,budget=0,failures=0,notice='',batches=0;
  const idOf=(a,b)=>a.toFixed(6)+','+b.toFixed(6);
  // Keep mounted estimates in the weak candidate list. Their version gates
  // eligibility, so unchanged models do not create another inference pass.
  const preview=globalThis.worldPreview;
  // Only the opening projection is replaceable. Keep the active inference
  // queue, prediction index, model budgets and mounted diagnostics.
  const art=bindings(preview,{align});
  const currentVersion=()=>preview?preview.fieldModel:'local';
  let version=currentVersion();
  function offer(group,b,model){
    // Current private model supports low-rise footprints only.
    if(b.height<2.8||b.height>32||b.size<24||b.size>3800||b.rim.length>4||
       b.rim.reduce((n,r)=>n+r.length,0)>96)return;
    if(!candidates.has(group))candidates.set(group,[]);
    candidates.get(group).push({b,model});
  }
  function schedule(x,z,altitude,groups){
    const now=performance.now();
    if(!version||stopped||request||inference||now<after||document.hidden||altitude>180)return;
    // Limit work per neighbourhood even in a dense city. Flying past distant
    // tiles must not build a backlog. Only the closest mounted shells count.
    const here=frame.coords(x,z);
    const [ax,az]=anchor?frame.position(...anchor):[Infinity,Infinity];
    if(Math.hypot(ax-x,az-z)>90){
      anchor=here;budget=0;notice='';
    }
    const fast=altitude>55,capacity=Math.min(fast?12:32,(fast?24:96)-budget);
    if(capacity<=0)return;
    const nearby=[];
    // Native campus surveys have sampled roof heights in each rim point,
    // and use the opposite winding. Keep their wall indices intact.
    for(const b of campus.candidates(version)){
      const d=(b.x-x)**2+(b.z-z)**2;
      if(d>(fast?170:115)**2||b.height<2.8||b.height>32||b.rim.length>4||
         b.rim.reduce((n,r)=>n+r.length,0)>96)continue;
      const {area}=bounds(b.rim[0]);
      if(area>=24&&area<=3800)nearby.push({b,d,native:true});
    }
    for(const group of groups)for(const item of candidates.get(group)||[]){
      if(item.model===version)continue;
      const {b}=item;
      const d=(b.x-x)**2+(b.z-z)**2;
      if(d<=(fast?170:115)**2)nearby.push({b,d,item});
    }
    after=now+1500;
    if(!nearby.length)return;
    nearby.sort((a,b)=>a.d-b.d);
    const payload=[],selected=new Map(),nativeRows=new Map(),fieldRows=new Map();
    const encoder=new TextEncoder();
    let bytes=2;
    for(let i=0;i<Math.min(nearby.length,160)&&payload.length<capacity;i++){
      const {b,native}=nearby[i];
      const row=native?[...frame.coords(b.x,b.z),{
        rim:b.rim.map(r=>r.map(([x,z])=>[x-b.x,z-b.z])),height:b.height,kind:'campus'
      }]:fieldInputs([b],frame)[0];
      if(!row)continue;
      // Keep cache keys stable across minor changes of the local origin.
      row[0]=+row[0].toFixed(7);row[1]=+row[1].toFixed(7);
      const id=idOf(row[0],row[1]);
      if(selected.has(id))continue;
      const p=row[2];
      delete p.evidence;
      // Streamed shells have their roof budget deducted during the first draw.
      // Use the resulting wall height for window rows, keeping total height for matching.
      if(!native&&b.roofBudget>0){
        const rise=+(b.eave-b.base).toFixed(2);
        if(rise>=3&&rise<p.height)p.rise=rise;
      }
      if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/.test(p.kind))p.kind='building';
      p.height=+p.height.toFixed(2);
      if(Number.isInteger(b.levels)&&b.levels>0&&b.levels<=150)p.levels=b.levels;
      for(const [key,colour] of [['wall',b.colour],['glass',b.glass],['top',b.tile]]){
        if(typeof colour==='string'&&/^#[0-9a-f]{6}$/i.test(colour))
          p[key]=colour.slice(1).match(/../g).map(v=>parseInt(v,16));
      }
      for(const ring of p.rim)for(const point of ring){
        point[0]=+point[0].toFixed(2);point[1]=+point[1].toFixed(2);
      }
      if(native){
        p.levels=b.styleInfo.floors;
        // Floors end at the eave. Retain total height for shell registration.
        const rise=b.eave-b.base;
        if(Number.isFinite(rise)&&rise>=2&&rise<=p.height)p.rise=+rise.toFixed(2);
        const primary=b.outlets?.[0]?.front.i??b.front?.i;
        if(Number.isInteger(primary)&&primary>=0&&primary<p.rim[0].length)p.primary=primary;
      }
      const encoded=JSON.stringify(row);
      if(attempts.get(id)?.signature===encoded)continue;
      const n=encoder.encode(encoded).length+1;
      if(bytes+n>96*1024)continue;
      if(native)nativeRows.set(id,b);
      else fieldRows.set(id,nearby[i].item);
      selected.set(id,encoded);payload.push(row);bytes+=n;
    }
    after=now+3000;
    if(payload.length)void infer(payload,selected,nativeRows,fieldRows,version);
  }
  async function infer(payload,selected,nativeRows,fieldRows,model){
    const abort=inference=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
    try{
      const res=await fetch('/dev/field-inference',{method:'POST',credentials:'omit',cache:'no-store',
        signal:abort.signal,headers:{'Content-Type':'application/json','X-World-Map':'1'},body:JSON.stringify(payload)});
      if(!res.ok)throw Error('HTTP '+res.status);
      const raw=await res.text();
      if(stopped||abort!==inference||abort.signal.aborted||model!==currentVersion())return;
      if(raw.length>1024*1024)throw Error('Inference response too large');
      const data=JSON.parse(raw);
      if(!Array.isArray(data)||data.length>payload.length)throw Error('Invalid inference batch');
      const accepted=parse(data).filter(row=>selected.has(idOf(row.lat,row.lon)));
      if(data.length&&!accepted.length)throw Error('Unexpected inference coordinates');
      for(const [id,signature] of selected){
        attempts.delete(id);attempts.set(id,{signature,fitted:false});
        if(attempts.size>768)attempts.delete(attempts.keys().next().value);
      }
      const source=res.headers.get('X-World-Inference');
      const status=source==='fresh'?'Window fits':source==='cache'?'Cached windows':source==='mixed'?'Windows + cache':'Window response';
      notice=status+' · '+accepted.length+'/'+payload.length+' returned · batch '+(++batches);
      budget+=payload.length;failures=0;
      if(!accepted.length)return;
      const updates=[];
      for(const row of accepted){
        const id=idOf(row.lat,row.lon);
        if(nativeRows.has(id)){campus.apply(nativeRows.get(id),row.payload,model);continue}
        const item=fieldRows.get(id),prior=estimates.get(id);
        if(prior&&JSON.stringify(prior.payload)===JSON.stringify(row.payload)){
          attempts.get(id).fitted=true;
          item.model=prior.version=model;
          continue;
        }
        if(prior){
          // Validate against the selected footprint before evicting a working fit.
          const b=item.b;
          try{
            const sides=edges(row.payload.rim.map(r=>r.map(([x,z])=>[b.x+x,b.z+z])));
            if(!align(b,{...row,sides},edges(b.rim),decode))continue;
          }catch{continue}
        }
        attempts.get(id).fitted=true;
        item.model=model;
        estimates.delete(id);estimates.set(id,{...row,estimated:true,version:model});
        if(estimates.size>640){
          const oldest=estimates.keys().next().value;
          estimates.delete(oldest);
          // A returning shell can request its evicted fit again. A newer
          // miss at the same coordinates still owns its negative cache entry.
          if(attempts.get(oldest)?.fitted)attempts.delete(oldest);
        }
        const [u,v]=frame.position(row.lat,row.lon);
        const shape=bounds(row.payload.rim[0]);
        updates.push([u+shape.x,v+shape.z]);
      }
      if(!updates.length)return;
      origin='';
      roads().invalidateFieldFacades(houses=>houses.some(b=>{
        if(!b.rim?.[0]?.length)return false;
        const {x,z}=bounds(b.rim[0]);
        return updates.some(([u,v])=>(u-x)**2+(v-z)**2<=36);
      }));
    }catch(error){
      if(!stopped&&abort===inference&&model===currentVersion()){
        if(!failures)console.warn('[field] Inference unavailable',error);
        failures++;
        notice='NN estimate unavailable · '+error.message;
      }
    }finally{
      clearTimeout(timer);
      if(abort===inference){
        inference=null;
        after=performance.now()+(failures?Math.min(60000,5000*2**failures):3000);
      }
    }
  }
  function prepare(){
    const at=frame.ox+','+frame.oz+','+frame.span;
    if(origin===at)return;
    origin=at;index=new Map();
    for(const row of [...rows,...estimates.values()]){
      const [x,z]=frame.position(row.lat,row.lon);
      if(Math.abs(x)>16000||Math.abs(z)>16000)continue;
      const shape=bounds(row.payload.rim[0]);
      shape.x+=x;shape.z+=z;
      const k=key(Math.floor(shape.x/cell),Math.floor(shape.z/cell));
      if(!index.has(k))index.set(k,[]);
      index.get(k).push({...row,...shape,east:x,south:z});
    }
  }
  function nearby(grid,x,z,r,visit){
    if(!grid.size)return;
    for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
    for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){
      const list=grid.get(key(i,j));
      if(list)for(const row of list)if((row.x-x)**2+(row.z-z)**2<=r*r)visit(row);
    }
  }
  function invalidate(old){
    prepare();
    if(!old.size&&!index.size)return;
    roads().invalidateFieldFacades(houses=>houses.some(h=>{
      if(!h.rim?.[0]?.length)return false;
      const {x,z}=bounds(h.rim[0]);
      // Compare only candidate records in a mounted block. An export that
      // adds a distant district should not trigger a local rebuild.
      const matching=grid=>{
        const group=[];
        nearby(grid,x,z,6,row=>group.push(row));
        return group;
      };
      const next=matching(index);
      const before=matching(old);
      return next.length!==before.length||next.some((row,i)=>row.id!==before[i].id||
        JSON.stringify(row.payload)!==JSON.stringify(before[i].payload));
    }));
  }
  async function poll(){
    if(stopped||document.hidden||request||inference||performance.now()<next)return;
    const abort=request=new AbortController(),timer=setTimeout(()=>abort.abort(),6000);
    try{
      const res=await fetch('/dev/field-facades',{cache:'no-store',credentials:'omit',signal:abort.signal,
        headers:{'X-World-Map':'1',...(etag?{'If-None-Match':etag}:{})}});
      if(res.status===304){problem='';return}
      if(!res.ok)throw Error('HTTP '+res.status);
      const tag=res.headers.get('ETag');
      if(tag&&etag===tag){problem='';return}
      if(Number(res.headers.get('Content-Length'))>limit)throw Error('Snapshot too large');
      const raw=await res.text();
      if(stopped)return;
      if(raw.length>limit)throw Error('Snapshot too large');
      const current=parse(JSON.parse(raw));
      prepare();
      const old=index;
      rows=current;origin='';etag=tag||'';problem='';
      invalidate(old);
    }catch(error){
      if(!stopped&&error.message!==problem){
        problem=error.message;
        console.warn('[field] Retaining previous facade snapshot',error);
      }
    }finally{clearTimeout(timer);request=null;next=performance.now()+6500}
  }
  function fit(b,group){
    if(!b.rim?.[0]?.length||b.rim[0].length>160||
       preserved(b)||b.model||b.profile||b.authored||b.campusArt||b.part||b.lift||b.tiered||b.east||b.residence||
       b.steps||b.colonnade||b.heritage?.wall||b.heritage?.roof||b.styleInfo?.spec||
       b.draw||b.entryId||b.stepped||b.styleInfo?.west||b.styleInfo?.north||
       b.kind==='place_of_worship'||frame.surveyCovers?.(b))return;
    // Shop fronts are built by the original street pass. Only ordinary
    // shells may receive the window layer around them.
    if(b.outlets?.length&&((b.design&&!['urban','compact','brick','rowhouse','glass','masonry'].includes(b.design))||
       b.outlets.some(o=>!o.front||!b.rim[0][o.front.i])))return;
    prepare();
    if(!index.size)return offer(group,b);
    const shell=bounds(b.rim[0]);
    let best,score=.63,target;
    nearby(index,shell.x,shell.z,5,row=>{
      const ratio=b.height/row.payload.height;
      if(ratio<(b.unknown ? .5 : .65)||ratio>(b.unknown?1.85:1.55)||
         Math.abs(shell.w-row.w)>Math.max(3,shell.w*.19)||
         Math.abs(shell.d-row.d)>Math.max(3,shell.d*.19)||
         Math.abs(shell.area-row.area)>Math.max(10,shell.area*.3))return;
      // Expand wall coordinates lazily after the cheap dimension gate.
      row.sides??=edges(row.payload.rim.map(r=>r.map(([dx,dz])=>[row.east+dx,row.south+dz])));
      target??=edges(b.rim);
      const quality=Math.min(agreement(row.sides,target),agreement(target,row.sides));
      if(quality>.63&&(!best||(best.estimated&&!row.estimated)||
         (!!best.estimated===!!row.estimated&&quality>score))){best=row;score=quality}
    });
    if(best){
      const hot=preview?.drawing?.hot&&preview.drawings?.has('align');
      try{
        const result=art.align(b,best,target,decode);
        if(result){
          if(best.estimated)offer(group,b,best.version);
          return result;
        }
      }
      catch(error){
        if(hot||error?.facadeUpdate)throw error;
        if(!best.invalid){best.invalid=true;console.warn('[field] Rejected wall data',best.id,error)}
      }
    }
    offer(group,b);
  }
  // Diagnostics borrow the existing street arrays. No retained travel history.
  // Campus batches append once, bounded by the finite native building list.
  const blocks=new WeakMap();
  let nativeGroup;
  function mounted(group,source,native){
    if(native){
      nativeGroup=group;
      if(!blocks.has(group))blocks.set(group,new Set());
      for(const b of source)blocks.get(group).add(b);
    }else blocks.set(group,source);
  }
  function reason(b,group,x,z){
    const native=group===nativeGroup;
    if(native&&campus.get(b))return 'fit not mounted';
    if(native&&!campus.allowed(b))return 'custom campus design';
    if(b.model)return '3D model';
    if(preserved(b)||b.authored||b.campusArt||b.profile||b.steps||b.draw||b.entryId)return 'custom design';
    const area=native?bounds(b.rim[0]).area:b.size;
    if(b.height<2.8||b.height>32)return 'height '+b.height.toFixed(1)+' m outside 2.8–32';
    if(area<24||area>3800)return 'area '+Math.round(area)+' m² outside 24–3800';
    if(b.rim.length>4)return 'over 4 rings';
    if(b.rim.reduce((n,r)=>n+r.length,0)>96)return 'over 96 vertices';
    const item=!native&&candidates.get(group)?.find(i=>i.b.rim===b.rim);
    if(!native&&!item)return 'protected or unsupported shell';
    const id=idOf(...frame.coords(b.x,b.z).map(n=>+n.toFixed(7)));
    if((version&&item?.model===version)||(!native&&estimates.has(id)))return 'fit not mounted';
    if((x-b.x)**2+(z-b.z)**2>115**2)return 'centre beyond 115 m';
    if(item&&!fieldInputs([item.b],frame).length)return 'unsupported input';
    if(attempts.has(id))return 'no mounted fit after attempt';
    if(budget>=96)return 'local budget used';
    return version?'eligible, waiting':'waiting for model';
  }
  const reported=new WeakSet();
  function localStatus(x,z){
    let nearest,owner,best=60*60,estimated=0,surveyed=0,fit,nearestEdge;
    let drawn=0,closestShape=Infinity,shapeName='';
    const counts=[];
    if(!city.visible||!city.parent?.visible)return 'Scene hidden';
    for(const group of city.children){
      const source=blocks.get(group);
      if(!source||!group.visible||group===nativeGroup&&!frame.home)continue;
      const marked=group.userData.fieldApplied,full=group.userData.originalFits;
      let inRange=0,blockCount=0,blockDistance=Infinity,blockIssue='';
      for(const b of source){
        if(b.part||(b.lift&&!group.userData.shapeEligible?.has(b.rim))||!b.rim?.[0]?.length)continue;
        const range=60+(b.radius??Infinity);
        if(Math.abs(b.x-x)>range||Math.abs(b.z-z)>range)continue;
        if(group!==nativeGroup&&frame.surveyCovers?.(b))continue;
        // Distance to the nearest wall, including courtyard edges.
        let d=Infinity,edge;
        for(const ring of b.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const a=ring[j],u=ring[i],dx=u[0]-a[0],dz=u[1]-a[1];
          const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
          const distance=(a[0]+t*dx-x)**2+(a[1]+t*dz-z)**2;
          if(distance<d){d=distance;edge=a}
        }
        if(d>3600)continue;
        const shape=full?.get(b.rim);
        if(group!==nativeGroup&&frame.original){
          inRange++;
          if(shape){
            drawn++;blockCount++;
            if(d<closestShape){
              closestShape=d;
              shapeName=(b.name||b.kind||'parcel')+' '+Math.round(Math.sqrt(d))+' m · '+shape.weights;
            }
            if(!reported.has(shape)){
              reported.add(shape);
              console.info('[Buildings] Mounted original',b.name||b.kind||'parcel',shape.weights,shape.digest,shape.wallEdges||0,'WTW wall edges',shape.url);
            }
          }
          if(d<blockDistance){
            blockDistance=d;
            blockIssue=shape?'':group.userData.shapeEligible?.has(b.rim)?frame.original.status(b):'protected or ineligible';
          }
        }
        let applied;
        if(group===nativeGroup)applied=campus.appliedFit(b);
        else if(marked)for(const [shell,meta] of marked)if(shell.rim===b.rim){applied=meta;break}
        if(applied){if(applied.estimated)estimated++;else surveyed++}
        if(d<=best){best=d;nearest=b;owner=group;fit=applied;nearestEdge=edge}
      }
      if(inRange)counts.push({d:blockDistance,text:blockCount+'/'+inRange+(blockIssue?' '+blockIssue:'')});
    }
    if(!nearest)return 'No mounted building within 60 m'+(frame.original?' · NN shapes '+frame.original.status({x,z}):'');
    const original=owner.userData.originalFits?.get(nearest.rim);
    const summary=counts.length?' · NN shapes '+drawn+(shapeName?' · '+shapeName:'')+
      ' · Blocks near→far '+counts.sort((a,b)=>a.d-b.d).slice(0,4).map(q=>q.text).join(' / '):'';
    const label=original?(original.partial?'WTW partial '+original.triangles+' tris ':original.span?'WTW span · '+original.span+' m clearance · ':'full shape ')+original.weights+(original.wallEdges?' · WTW walls '+original.wallEdges:''):fit?(fit.estimated?'window fit mounted':'survey mounted'):'ordinary · '+reason(nearest,owner,x,z);
    return (nearest.name||(nearest.lift?'Pierpoint skybridge':nearest.kind)||'Building')+' · '+Math.round(Math.sqrt(best))+' m · '+label+
      (fit?.renderedEdges?(fit.renderedEdges.has(nearestEdge)?' · nearest wall fitted':' · nearest wall fallback'):'')+
      (owner===nativeGroup?'':roads()?.wallTrace?.(owner,nearest,nearestEdge)??'')+
      ' · ≤60 m'+summary+' · Window fits '+estimated+' · Surveys '+surveyed;
  }
  function update(lat,lon,altitude,diagnostics){
    if(version!==currentVersion()){
      version=currentVersion();
      inference?.abort();inference=null;
      attempts.clear();after=budget=failures=batches=0;anchor=null;notice='';
      // Leave the current index and mounted geometry intact until a new fit wins.
    }
    void poll();
    const [x,z]=frame.position(lat,lon);
    // The inference POST writes to the developer's shared prediction cache.
    frame.original?.update(x,z);
    if(!preview?.guestQA)schedule(x,z,altitude,city.children);
    if(!diagnostics)return;
    const closest=altitude<=55?localStatus(x,z):'Nearest paused above 55 m';
    return {closest,problem,version,inference:preview?.guestQA?'QA · published fits only':inference?'Fitting windows…':notice};
  }
  return {fit,update,mounted,stop(){frame.original?.stop();stopped=true;request?.abort();inference?.abort();attempts.clear();estimates.clear()}};
}
