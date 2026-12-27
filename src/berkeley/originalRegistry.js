import {G,emit} from '../core.js';
// Private Dev only. The producer owns the index and immutable packed files.
// No visits, camera positions or player coordinates enter these requests.
import {appearance} from './observedWalls.js';
import {arrival,exterior,joinRoof,surfaceWriter} from './originalBlocks.js';
const base='/src/berkeley/originalTiles/';
const digest=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const site=t=>t.lat+','+t.lon;
const revision=t=>site(t)+'/'+t.sha+'/'+t.version+'/'+t.walls+'/'+t.plan;
function valid(t){
  return t&&Number.isFinite(t.lat)&&Number.isFinite(t.lon)&&Math.abs(t.lat)<85.06&&Math.abs(t.lon)<=180&&
    (t.state==='missing'||t.state==='pending'||t.state==='ready'&&digest(t.sha));
}
async function read(path,limit,signal,tag,expected,dir=base){
  const res=await fetch(dir+path,{signal,credentials:'omit',cache:'no-store',redirect:'error',
    headers:tag?{'If-None-Match':tag}:{}});
  if(res.status===304)return null;
  // Atomic index replacement and reconnects can briefly return 404.
  // Only a valid manifest may retire a working drawing.
  if(res.status===404&&path==='index.json')throw Error('Index unavailable');
  if(!res.ok||Number(res.headers.get('content-length'))>limit)throw Error('Tile unavailable');
  const reader=res.body.getReader(),buf=new Uint8Array(limit);
  let size=0;
  try{
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      if(size+value.length>limit)throw Error('Tile too large');
      buf.set(value,size);size+=value.length;
    }
  }finally{await reader.cancel()}
  if(expected){
    const hash=await crypto.subtle.digest('SHA-256',buf.subarray(0,size));
    if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==expected)
      throw Error('Unverified WTW appearance');
  }
  return {data:JSON.parse(new TextDecoder().decode(buf.subarray(0,size))),tag:res.headers.get('etag')};
}
function validate(t,row){
  // Only the local original WTW producer may register geometry.
  if(!t||t.source!=='google-wtw'||t.lat!==row.lat||t.lon!==row.lon||t.sha!==row.sha||!digest(t.weights)||!digest(t.crop)||
    !Number.isInteger(t.n)||!Number.isInteger(t.count)||!Number.isInteger(t.bytes)||t.bytes<1||t.bytes>32768||
    !Array.isArray(t.rotation)||t.rotation.length!==4||!t.rotation.every(Number.isFinite)||
    !Number.isFinite(t.ground)||Math.abs(t.ground)>10000||!Number.isFinite(t.base)||Math.abs(t.base)>15||
    typeof t.data!=='string'||t.data.length>43692)throw Error('Bad shape metadata');
}
export function registry(frame,offset,roads){
  let entries=[],next=0,scan=0,etag='',error='',job,anchor,loaded=false;
  const cache=new Map(),failed=new Map(),deferred=new Map();
  // Reproject a tile only when the local map origin or scale changes.
  // Weak keys release obsolete index generations automatically.
  const projected=new WeakMap();
  const distance=(t,x,z)=>{
    let point=projected.get(t);
    if(!point||point.ox!==frame.ox||point.oz!==frame.oz||point.span!==frame.span){
      const [a,b]=frame.position(t.lat,t.lon);
      point={a,b,ox:frame.ox,oz:frame.oz,span:frame.span};
      projected.set(t,point);
    }
    return Math.max(Math.abs(x-point.a),Math.abs(z-point.b));
  };
  function invalidate(t){
    const [x,z]=frame.position(t.lat,t.lon);
    roads().invalidateFieldFacades(rows=>rows.some(h=>Math.max(Math.abs(h.x-x),Math.abs(h.z-z))<70+(h.radius||0)));
  }
  async function index(signal){
    const packet=await read('index.json',131072,signal,etag);
    if(signal.aborted)return;
    if(packet){
      const {data,tag}=packet;
      if(data?.schema!==1||!Array.isArray(data.tiles)||data.tiles.length>512)throw Error('Index size');
      const map=new Map();
      for(const t of data.tiles){
        if(!valid(t)||map.has(site(t)))throw Error('Invalid index');
        map.set(site(t),{lat:t.lat,lon:t.lon,sha:t.sha,state:t.state,
          version:digest(t.version)?t.version:'',plan:digest(t.planV2)?t.planV2:digest(t.plan)?t.plan:'',walls:digest(t.walls)?t.walls:''});
      }
      entries=[...map.values()];etag=tag||'';
      const keep=new Set(entries.filter(t=>t.state==='ready').map(revision));
      for(const k of failed.keys())if(!keep.has(k))failed.delete(k);
      for(const [k,v] of cache)if(!keep.has(k)&&!entries.some(t=>site(t)===site(v.row)&&t.state!=='missing')){
        cache.delete(k);invalidate(v.row);
      }
    }
    error='';loaded=true;
  }
  async function fetchTile(row,signal){
    const t=(await read(row.sha+'.json',65536,signal)).data;
    validate(t,row);
    const fit=await arrival(t,frame,offset);
    // A missing sidecar is valid. A promised sidecar that timed out is
    // not a complete revision. Let update() back off and retry, leaving
    // the previous rendered block and its collision data untouched.
    const paint=await appearance(t,read,AbortSignal.any([signal,AbortSignal.timeout(1700)]),frame,row);
    if(signal.aborted)return;
    let gallery,planFailed=false;
    if(digest(row.plan))try{
      const packet=(await read(row.plan+'.plans.json',65536,signal,null,row.plan)).data;
      if(packet.shape!==t.sha||packet.crop!==t.crop||packet.weights!==t.weights||
        !Array.isArray(packet.plans)||packet.plans.length>8)throw Error('Mismatched gallery plan');
      const moduleUrl=base+'1f045a125b24f0d09546af67aab92893019912ac104c79195feb9ab483b5b275.js';
      const {sculpt}=await import(moduleUrl);
      // A packet can cover several buildings. Track the actual plan used by
      // each parcel, so updates next door don't announce an unchanged drawing.
      const ids=new Map(),encoder=new TextEncoder();
      await Promise.all(packet.plans.map(async p=>{
        const bytes=encoder.encode(JSON.stringify(p));
        const sum=await crypto.subtle.digest('SHA-256',bytes);
        ids.set(p,Array.from(new Uint8Array(sum,0,12),v=>v.toString(16).padStart(2,'0')).join(''));
      }));
      gallery={plans:packet.plans,sculpt,ids};
    }catch(e){planFailed=true;if(!signal.aborted)console.warn('[Buildings] Gallery unavailable, retaining shape',e)}
    if(signal.aborted)return;
    const key=revision(row);
    if(planFailed){
      // A failed plan fetch must not become a permanent positive cache hit.
      failed.set(key,performance.now()+45000);
      if([...cache.values()].some(v=>site(v.row)===site(row)&&v.gallery))return;
    }else failed.delete(key);
    for(const [k,v] of cache)if(site(row)===site(v.row))cache.delete(k);
    cache.set(planFailed?key+'/fallback':key,{row,fit,paint,gallery,weights:t.weights.slice(0,8)});
    if(cache.size>12)cache.delete(cache.keys().next().value);
    invalidate(row);
  }

  // Regional captures are independent of player-triggered acquisitions.
  // Load existing drawings only on private loopback, without sending coordinates.
  let regions,regionJob,regionNext=0;
  const regional=new Map();
  function streamRegion(x,z,now){
    if(location.origin!=='http://localhost:8801'||regionJob||now<regionNext)return;
    regionNext=now+750;
    const signal=AbortSignal.timeout(4500);
    if(!regions){
      regionJob=read('regions.json',65536,signal,null,null,'/dev/wtw-regions/').then(({data})=>{
        if(data?.schema!==1||!Array.isArray(data.tiles)||data.tiles.length>256)throw Error('Region index');
        regions=data.tiles.filter(q=>digest(q?.sha)&&q.n>0&&q.n<=20&&
          Array.isArray(q.bounds)&&q.bounds.length===4&&q.bounds.every(Number.isFinite));
      }).catch(()=>{regionNext=performance.now()+60000}).finally(()=>{regionJob=null});
      return;
    }
    let pick,nearest=210;
    for(const t of regions){
      const [s,w,n,e]=t.bounds;
      const [a,b]=frame.position(s,w),[c,d]=frame.position(n,e);
      const dist=Math.max(0,Math.min(a,c)-x,x-Math.max(a,c),Math.min(b,d)-z,z-Math.max(b,d));
      if(dist<nearest&&!regional.has(t.sha)&&!(t.retry>now)){nearest=dist;pick=t}
    }
    if(!pick)return;
    regionJob=read(pick.sha+'.plans.json',250000,signal,null,pick.sha,'/dev/wtw-regions/').then(async({data})=>{
      if(data?.source!=='google-wtw'||data.tier!==2||data.schema!==1||
        !Array.isArray(data.rows)||data.rows.length!==pick.n)throw Error('Region plans');
      const {sculpt}=await import(base+'1f045a125b24f0d09546af67aab92893019912ac104c79195feb9ab483b5b275.js');
      if(signal.aborted||!regions)return;
      const entries=data.rows.map(([lat,lon,p],j)=>{
        const [s,w,n,e]=pick.bounds;
        if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<s||lat>n||lon<w||lon>e||
          p?.kind!=='survey'||p.mode!=='mesh'||!Array.isArray(p.outline)||!p.support)throw Error('Region row');
        return {row:{lat,lon,sha:pick.sha,plan:pick.sha},weights:'field',gallery:{
          sculpt,plans:[p],ids:new Map([[p,pick.sha.slice(0,24)+'-'+j]])}};
      });
      if(regional.size>=8){
        const far=[...regional].map(([key,list])=>[key,Math.min(...list.map(v=>distance(v.row,x,z)))])
          .sort((a,b)=>b[1]-a[1])[0];
        if(far[1]<=nearest+20){pick.retry=now+5000;return}
        regional.delete(far[0]);
      }
      regional.set(pick.sha,entries);
      roads().invalidateFieldFacades(rows=>rows.some(h=>entries.some(v=>distance(v.row,h.x,h.z)<4+(h.radius||0))));
    }).catch(()=>{pick.retry=performance.now()+45000}).finally(()=>{regionJob=null});
  }
  function update(x,z){
    if(document.hidden)return;
    if(changes.size)confirm(x,z);
    if(job)return;
    const now=performance.now();
    streamRegion(x,z,now);
    if(!anchor||distance(anchor,x,z)>100){
      const [lat,lon]=frame.coords(x,z);
      anchor={lat,lon};next=Math.min(next,now+1500);scan=0;
    }
    for(const [rim,q] of deferred){
      const [a,b]=frame.position(q.row.lat,q.row.lon);
      if(Math.max(Math.abs(x-a),Math.abs(z-b))>180){deferred.delete(rim);continue}
      if(Math.hypot(x-q.x,z-q.z)>q.radius+2){
        deferred.delete(rim);invalidate(q.row);break;
      }
    }
    let row;
    if(now<next){
      if(now<scan)return;
      const nearby=[];
      for(const t of entries)if(t.state==='ready'){
        const d=distance(t,x,z);
        if(d<=150)nearby.push({t,d});
      }
      nearby.sort((a,b)=>a.d-b.d);
      for(const {t} of nearby.slice(0,9)){
        const k=revision(t);
        if(cache.has(k)){
          const hit=cache.get(k);cache.delete(k);cache.set(k,hit);
        }else if(!row&&!(failed.get(k)>now))row=t;
      }
      // When all neighbours are resident, skip sorting and LRU churn
      // on each frame. Still scan the next frame after a successful fetch.
      if(!row){scan=now+180;return}
    }else next=now+4500;
    const abort=job=new AbortController(),timer=setTimeout(()=>abort.abort(),5000);
    (row?fetchTile(row,abort.signal):index(abort.signal)).catch(()=>{
      if(job!==abort)return;
      if(row)failed.set(revision(row),performance.now()+30000);
      else error='index unavailable';
    }).finally(()=>{
      clearTimeout(timer);
      if(job===abort){
        // Do not starve a ready tile when a slow index request consumes
        // the entire poll period. Preserve the minimum interval between polls.
        if(!row){next=Math.max(next,performance.now()+350);scan=0}
        job=null;
      }
    });
  }
  // OpenFreeMap z14/2621/6333. Two narrow spans, not the adjacent offices.
  // Match mapped clearances, top elevations and centres before admitting a lift.
  function pierpoint(b){
    if(!b.lift||b.part||b.rim.length!==1||b.size<45||b.size>110)return false;
    const [x,z]=frame.position(37.76982,-122.3885);
    return (b.lift===13&&b.height===19&&Math.hypot(b.x-x+48.38,b.z-z-2.95)<2)||
      (b.lift===22&&b.height===27&&Math.hypot(b.x-x+34.22,b.z-z-1.89)<2);
  }
  // Only a successfully installed replacement of a previously visible
  // ordinary parcel counts. Never announce a download or a staged bake.
  const announced=new WeakMap(),changes=new Map();
  const drawing=s=>s.galleryId?'plan/'+s.galleryId:s.digest+(s.wallEdges?'/'+s.wallDigest:'');
  function mounted(group,previous,houses){
    const full=group.userData.originalFits,eligible=previous?.userData.shapeEligible;
    if(!full||!eligible||document.hidden||G.mode!=='play')return;
    for(const h of houses){
      const shape=full.get(h.rim);
      if(!shape||!eligible.has(h.rim))continue;
      const prior=previous.userData.originalFits?.get(h.rim);
      // A new index version alone is not a new drawing. A wall file
      // counts only after the exterior actually used it on this parcel.
      const stamp=drawing(shape);
      const pending=changes.get(h.rim);
      if(announced.get(h.rim)===stamp)continue;
      if(pending?.stamp!==stamp){
        if(changes.size>=64)continue;
        if(prior&&drawing(prior)===stamp)continue;
      }
      changes.set(h.rim,{h,group,stamp});
    }
  }
  function confirm(x,z){
    let count=0;
    for(const [rim,{h,group,stamp}] of changes){
      if(!group.parent?.visible||!group.visible||!group.children.length||frame.surveyCovers?.(h)||
         Math.hypot(x-h.x,z-h.z)>60+Math.min(40,h.radius||0))continue;
      let node=group.parent;
      while(node.visible&&node.parent)node=node.parent;
      if(!node.visible||!node.isScene)continue;
      announced.set(rim,stamp);count++;
    }
    changes.clear();
    if(count)emit('toast',{text:'WTW updated '+count+(count===1?' building':' buildings'),kind:'info'});
  }
  function matches(b){
    const nearby=[];
    for(const v of cache.values()){
      const d=distance(v.row,b.x,b.z);
      if(d<70+(b.radius||0))nearby.push({v,d});
    }
    // Never let LRU promotion decide a tie in an overlap.
    return nearby.sort((a,b)=>a.d-b.d||a.v.row.sha.localeCompare(b.v.row.sha));
  }
  // The study renderer works in metres about the capture centre. Only match
  // the actual mapped shell, regardless of first vertex and winding.
  function gallery(b){
    if(b.lift||b.rim.length!==1)return;
    const ring=b.rim[0];
    const options=matches(b);
    // Exact visit plans take priority. Keep regional packets out of the shape cache.
    for(const list of regional.values())for(const v of list)
      if(distance(v.row,b.x,b.z)<4+(b.radius||0))options.push({v});
    for(const {v} of options){
      if(!v.gallery)continue;
      const [ox,oz]=frame.position(v.row.lat,v.row.lon);
      const scale=frame.span*16384/(40075016.686*Math.cos(v.row.lat*Math.PI/180));
      if(!(Math.abs(scale-1)<.003))continue;
      for(const p of v.gallery.plans)try{
        const outline=p.outline,n=ring.length;
        if(p.kind!=='survey'||p.mode!=='mesh'||!p.support||n<3||n>64||outline.length!==n)continue;
        const match=(i,j)=>Math.hypot(ring[i][0]-ox-outline[j][0]*scale,ring[i][1]-oz-outline[j][1]*scale)<.6;
        const first=outline.findIndex((_,j)=>match(0,j));
        if(first<0||![1,-1].some(dir=>ring.every((_,i)=>match(i,(first+n+dir*i)%n))))continue;
        const root=v.gallery.sculpt(p);
        const geo=root.children[0].geometry;
        geo.computeBoundingBox();
        const height=geo.boundingBox.max.y;
        if(!(height>1&&height<600)||geo.attributes.position.count>120000){
          root.children[0].material.map?.dispose();root.children[0].material.dispose();geo.dispose();continue;
        }
        const [cx,cz,cos,sin]=p.localFrame||[0,0,1,0];
        if(![cx,cz,cos,sin].every(Number.isFinite)||Math.hypot(cx,cz)>108||Math.abs(cos*cos+sin*sin-1)>1e-5)throw Error('Invalid survey frame');
        root.position.set(ox+cx*scale,b.base,oz+cz*scale);
        root.rotation.y=-Math.atan2(sin,cos);
        root.scale.set(scale,1,scale);
        root.name='WTW gallery '+v.row.plan.slice(0,8);
        // Sample the actual upper surface, including gallery roof breaks.
        const pos=geo.attributes.position.array;
        const sample=(x,z)=>{
          const east=(x-ox)/scale-cx,south=(z-oz)/scale-cz;
          x=east*cos+south*sin;z=south*cos-east*sin;
          let top=0;
          for(let i=0;i<pos.length;i+=9){
            const dx=x-pos[i],dz=z-pos[i+2];
            const u=pos[i+3]-pos[i],w=pos[i+5]-pos[i+2],r=pos[i+6]-pos[i],s=pos[i+8]-pos[i+2];
            const det=u*s-r*w;
            if(Math.abs(det)<1e-6)continue;
            const a=(dx*s-dz*r)/det,c=(dz*u-dx*w)/det;
            if(a>=-1e-5&&c>=-1e-5&&a+c<=1.00001)
              top=Math.max(top,pos[i+1]*(1-a-c)+a*pos[i+4]+c*pos[i+7]);
          }
          return b.base+(top>1?top:height);
        };
        return {root,height,doorType:p.doorType,measured:{height:sample},triangles:pos,weights:v.weights,digest:v.row.sha.slice(0,8),wallDigest:v.row.plan.slice(0,8),galleryId:v.gallery.ids.get(p),partial:false};
      }catch(e){console.warn('[Buildings] Skipping invalid gallery parcel',e)}
    }
  }
  function describe(b,model){
    const format=(x,z)=>frame.coords(x,z).map(v=>v.toFixed(7)).join(',');
    const r=b.rim[0];
    let a=r[0],u=r[1],best=Infinity;
    for(let i=0;i<r.length;i++){
      const p=r[i],q=r[(i+1)%r.length];
      const len=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if(len<3)continue;
      const score=b.front?.i===i?-1:Math.hypot((p[0]+q[0])/2-b.x,(p[1]+q[1])/2-b.z)/len;
      if(score<best){best=score;a=p;u=q}
    }
    const x=(a[0]+u[0])/2,z=(a[1]+u[1])/2;
    const dx=x-b.x,dz=z-b.z,d=Math.max(.1,Math.hypot(dx,dz));
    // Motion metadata accompanies the WTW fit. A facade alone cannot
    // distinguish hinges from a track. Keep estimates out of measured data.
    const tag=b.doorType??model.doorType;
    const known=tag==='sliding'||tag==='hinged';
    model.doorType=known?tag:/^(supermarket|hospital|mall)$/.test(b.kind)?'sliding':'unknown';
    model.doorTypeSource=known?'metadata':model.doorType==='unknown'?'unknown':'estimated';
    return {doorType:model.doorType,doorTypeSource:model.doorTypeSource,triangles:model.triangles.length/9,partial:model.partial,galleryId:model.galleryId,wallDigest:model.wallDigest,weights:model.weights,digest:model.digest,span:b.lift||0,
      url:location.origin+'/?start='+format(x+dx*14/d,z+dz*14/d)+'&look='+format(b.x,b.z)+'#dev'};
  }
  function fit(b){
    // A closer capture can end mid-parcel or lack usable roof support.
    // Keep the nearest valid fit, including when its neighbour arrives late.
    let partial;
    for(const {v} of matches(b)){
      const model=v.fit(b);
      if(model===false){
        if(deferred.size<16)deferred.set(b.rim,{row:v.row,x:b.x,z:b.z,radius:b.radius});
        return;
      }
      if(!model)continue;
      deferred.delete(b.rim);
      model.weights=v.weights;model.digest=v.row.sha.slice(0,8);
      model.wallDigest=v.row.walls;
      if(model.partial){
        if(!partial||model.coverage>partial.model.coverage)partial={v,model};
        continue;
      }
      if(v.paint)return {...model,observed:v.paint(b,model.height)};
      return model;
    }
    deferred.delete(b.rim);
    if(partial){
      const {v,model}=partial;
      return v.paint?{...model,observed:v.paint(b,model.height)}:model;
    }
  }
  function status(b){
    if(deferred.has(b.rim))return 'occupied';
    const ready=matches(b)[0]?.v;
    if(ready){
      if(b.rim?.flat().length>258)return 'complex boundary';
      return b.lift?'no continuous WTW span':'incomplete geometry';
    }
    for(const row of entries)if(row.state!=='missing'&&distance(row,b.x,b.z)<=69)
      return failed.has(revision(row))?'tile rejected':'pending';
    return error||(loaded?'no input':'checking');
  }
  function materials(rim,index){
    for(const v of cache.values()){
      const bands=v.paint?.bands?.(rim,index);
      if(bands)return bands;
    }
  }
  return {update,mounted,status,fit,pierpoint,describe,exterior,joinRoof,surfaceWriter,materials,gallery,stop(){
    regional.clear();regions=null;regionNext=0;
    job?.abort();job=null;deferred.clear();changes.clear();next=scan=0;
  }};
}
