import {taedongFrame} from './taedongBridge.js';
// Resolve bridge profiles over the nearby road graph. A tile boundary or a
// change of road class isn't an abutment. Only an open end meets the ground.
// The graph is temporary. A segment retains only its two fitted cross sections.
const key=(x,z)=>Math.round(x*50)+','+Math.round(z*50);
const railKey=(x,z)=>Math.floor(x/12)+','+Math.floor(z/12);
const ease=t=>t>=1?1:t*t*(3-2*t);
function add(map,id,value){
  if(!map.has(id))map.set(id,[]);
  map.get(id).push(value);
}

// Independently simplified tile buffers can intersect their common edge
// at slightly different points. Weld only reciprocal, aligned continuations.
// Both the lane graph and the rendered surface consume these same segments.
function joinClips(parts){
  const bins=new Map(),tips=[];
  function tip(s,p,k){
    const l=Math.hypot(s[2],s[3]);
    if(l<.01)return;
    const x=s[0]+k*s[2]/2,z=s[1]+k*s[3]/2;
    const a={x,z,s,p,k,l,u:k*s[2]/l,v:k*s[3]/l,d:Infinity};
    tips.push(a);
    for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++)
    for(let j=Math.floor(z)-1;j<=Math.floor(z)+1;j++){
      const row=bins.get(i+','+j);
      if(!row)continue;
      for(const b of row){
        const r=b.s,d=Math.hypot(x-b.x,z-b.z);
        if(s===r||d>.95||a.u*b.u+a.v*b.v>-.94||
          s[7]?.layer!==r[7]?.layer||s.road.kind!==r.road.kind||
          !!s.road.ramp!==!!r.road.ramp||Math.abs(s[4]-r[4])>1.5||
          (s.road.oneway&&r.road.oneway&&
            (k===b.k)===(!!s.road.reverse===!!r.road.reverse)))continue;
        if(d<a.d){a.d=d;a.other=b}
        if(d<b.d){b.d=d;b.other=a}
      }
    }
    add(bins,Math.floor(x)+','+Math.floor(z),a);
  }
  for(const p of parts)for(const s of p.tunnelRoads?p.roads.concat(p.tunnelRoads):p.roads){
    if(s.clipStart)tip(s,p,-1);
    if(s.clipEnd)tip(s,p,1);
  }
  for(const a of tips){
    const b=a.other;
    if(!b||b.other!==a||a.d<1e-6)continue;
    const {p,s,k}=a,dx=(b.x-a.x)/2,dz=(b.z-a.z)/2;
    // Don't invert a short sliver at a grazing intersection.
    if(Math.min(a.l,b.l)<=a.d*.6)continue;
    s[0]+=dx/2;s[1]+=dz/2;s[2]+=k*dx;s[3]+=k*dz;
    p.deckVersion=(p.deckVersion||0)+1;
  }
}

export function fitDecks(parts,ground,clearTrack){
  joinClips(parts);
  fitStructures(parts,ground);
  const nodes=[],groups=new Map(),ends=new Map(),track=new Map(),links=[];
  function node(x,z,layer,tip){
    const id=key(x,z),list=groups.get(id);
    // Paths on distinct levels can cross in projection. Only attach
    // different layers at a mapped endpoint, never a midspan crossing.
    let n=list?.find(q=>q.layer===layer)||list?.find(q=>tip&&q.tip);
    if(!n){
      n={x,z,id,layer,tip,joins:[],base:ground(x,z),clear:-Infinity,merge:Infinity};
      nodes.push(n);add(groups,id,n);
    }
    n.layer=Math.max(n.layer,layer);
    n.tip||=tip;
    return n;
  }
  function link(s,layer,approach=false){
    const [x,z,dx,dz,w,,,route,t]=s,l=Math.hypot(dx,dz);
    const a=node(x-dx/2,z-dz/2,layer,approach||t-l/2<.02);
    const b=node(x+dx/2,z+dz/2,layer,approach||route.length-t-l/2<.02);
    if(a===b)return;
    if(route?.taedong)a.taedong=b.taedong=true;
    if(route?.okryu)a.okryu=b.okryu=true;
    a.joins.push({to:b,l,w});b.joins.push({to:a,l,w});
    // Only locally annotated overhead approaches constrain shared nodes.
    if(s.deckFloor)for(const n of [a,b])n.deckFloor=n.base+s.deckFloor(n.x,n.z);
    links.push({a,b,s,l,approach});
    return [a,b];
  }
  for(const p of parts)for(const s of p.roads){
    if(s[7])link(s,s[7].layer);
  }
  if(links.length){
    // Only the last 50 m of a road can be an approach. Avoid indexing
    // thousands of unrelated street segments on dense urban tiles.
    const approaches=new Set();
    const bucket=(x,z)=>Math.floor(x/64)*262144+Math.floor(z/64);
    for(const n of nodes)if(n.joins.length===1)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)approaches.add(bucket(n.x+64*i,n.z+64*j));
    for(const p of parts){
      for(const r of p.rails)add(track,railKey(r[0],r[1]),r);
      for(const s of p.roads){
        const [x,z,dx,dz,w,,,route]=s;
        if(route||w<5||!approaches.has(bucket(x,z)))continue;
        add(ends,key(x-dx/2,z-dz/2),s);
        add(ends,key(x+dx/2,z+dz/2),s);
      }
    }
  }
  // Continue an approach along its mapped centreline when the bridge tag
  // ends at the physical span. Stop at the first junction or sharp turn.
  const used=new Set();
  for(const start of nodes.slice()){
    if(start.taedong||start.joins.length!==1)continue;
    let here=start,from=start.joins[0].to;
    const width=start.joins[0].w,run=width>=12?50:width>=7?33:14;
    for(let reach=0;reach<run;){
      const choices=ends.get(here.id)?.filter(s=>!used.has(s));
      if(choices?.length!==1)break;
      const s=choices[0],[x,z,dx,dz,w]=s;
      const ux=x-here.x,uz=z-here.z,vx=here.x-from.x,vz=here.z-from.z;
      if(w<width*.5||ux*vx+uz*vz<.72*Math.hypot(ux,uz)*Math.hypot(vx,vz))break;
      const pair=link(s,start.layer,true);
      if(!pair)break;
      if(start.okryu)pair[0].okryu=pair[1].okryu=true;
      used.add(s);
      reach+=Math.hypot(dx,dz);
      from=here;here=pair[0]===here?pair[1]:pair[0];
      if(here.joins.length!==1)break;
    }
  }
  // Inspect neighbouring cells as well. Piers clear the full train, and a
  // road passing over a train needs room for the car, slab and safety margin.
  for(const n of nodes){
    const width=Math.max(...n.joins.map(j=>j.w),0)*.5+3.6;
    for(let i=Math.floor(n.x/12)-1;i<=Math.floor(n.x/12)+1;i++)
    for(let j=Math.floor(n.z/12)-1;j<=Math.floor(n.z/12)+1;j++){
      const rows=track.get(i+','+j);
      if(!rows)continue;
      for(const [x,z,,,,,,route,t] of rows){
        const d=Math.hypot(x-n.x,z-n.z);
        if(d<6)n.noPier=true;
        if(d>width||route.bridge&&route.layer>=n.layer)continue;
        const rail=route.bridge?Math.max(0,Math.min(4.6,t*.095,(route.length-t)*.095)):0;
        n.clear=Math.max(n.clear,ground(x,z)+rail+6.46);
      }
    }
    // GTFS running lines may be offset from the tiled rail, or absent
    // entirely on tunnel tiles. Keep the slab and piers clear of both.
    if(clearTrack&&!n.taedong&&!n.okryu&&!clearTrack(n.x,n.z,4.5,true)){
      n.noPier=true;
      n.clear=Math.max(n.clear,n.base+7.4);
    }
    n.dist=n.joins.length===1?0:Infinity;
    if(n.joins.length>2)n.merge=0;
  }
  // Propagate the distance to real approaches and merges through the
  // original network. Do not lower the deck at every tagged sub-path.
  function spread(field,slope,limit,sign=1){
    const queue=nodes.filter(q=>q[field]*sign<limit);
    for(const q of queue)q.queued=true;
    for(let i=0;i<queue.length;i++){
      const q=queue[i];q.queued=false;
      for(const {to,l} of q.joins){
        const v=sign*q[field]+slope*l;
        if(v>=limit||v>=sign*to[field]-.0001)continue;
        to[field]=sign*v;
        if(!to.queued){queue.push(to);to.queued=true}
      }
    }
  }
  spread('dist',1,160);spread('merge',1,12);
  for(const n of nodes)n.y=n.base+6.6*n.layer*ease(n.dist/(53*Math.sqrt(n.layer)));
  spread('y',.145,Infinity);
  // Carry high terrain and rail clearance through the adjoining spans.
  // A downhill grade limit alone still permits a sudden dip at a hill cut.
  for(const n of nodes)n.clear=Math.max(n.clear,n.base);
  spread('clear',.11,Infinity,-1);
  for(const n of nodes){
    // A short bridge with no mapped continuation still has to start flush.
    n.y=Math.max(n.base,n.y,Math.min(n.clear,n.base+n.dist*.32));
  }
  // Fair the vertical curves on either side of a join. All incident
  // surfaces read the same final value, regardless of traversal direction.
  for(let pass=0;pass<4;pass++){
    for(const n of nodes){
      if(!n.dist)continue;
      let sum=0,weight=0;
      for(const {to,l} of n.joins){sum+=to.y/l;weight+=1/l}
      if(weight)n.smoothed=Math.max(n.base,Math.min(n.y,n.clear),.5*(n.y+sum/weight));
    }
    for(const n of nodes){
      if(n.smoothed!==undefined)n.y=n.smoothed;
      if(pass===3&&n.deckFloor!=null)n.y=Math.max(n.y,n.deckFloor);
    }
  }
  // Okryu spans a steep bank. Following the riverbed produced a dip
  // and left the pavement below the crown of the riverside trees.
  // Estimate a 21 m ASL span, blending from each street over its ramp.
  for(const n of nodes)if(n.okryu){
    n.y=Math.max(n.base,n.clear,n.deckFloor??-Infinity,
      n.base+(21-96-n.base)*ease(n.dist/43));
  }
  // Both Taedong abutments are levelled to the same 17.8 m datum.
  // A partially streamed span must keep its full height at a cell seam.
  for(const n of nodes)if(n.taedong)n.y=17.8-96;
  function cross(n,other,w){
    let miter=0,scale=1,outer=0;
    if(n.joins.length===2){
      const next=n.joins.find(j=>j.to!==other);
      if(next){
        const ax=other.x-n.x,az=other.z-n.z,bx=next.to.x-n.x,bz=next.to.z-n.z;
        const denom=Math.hypot(ax,az)*next.l-ax*bx-az*bz;
        const cap=Math.min(.65,.88*Math.min(Math.hypot(ax,az),next.l)/(w+2.5));
        // Only the inside of a bend can fold over a short segment.
        // The outside edges have to reach their shared intersection.
        outer=Math.max(-1.25,Math.min(1.25,(az*bx-ax*bz)/Math.max(.001,denom)));
        miter=Math.max(-cap,Math.min(cap,outer));
        scale=(w+next.w)/(2*w);
      }
    }
    return [n.y,miter,scale,n.taedong?0:1-ease((n.y-n.base)/1.1),outer];
  }
  const fitted=new Map();
  for(const {a,b,s,approach} of links){
    const w=s[4],near=Math.min(a.merge,b.merge);
    const roadside=!a.noPier&&!b.noPier&&!approach&&near>7&&(a.y+b.y-a.base-b.base)>7;
    fitted.set(s,{start:cross(a,b,w),end:cross(b,a,w),barrier:near>9,piers:roadside});
  }
  for(const p of parts){
    let changed=false;
    for(const s of p.roads){
      const old=s.deck,next=fitted.get(s);
      if(!old&&!next)continue;
      if(!old||!next||old.piers!==next.piers||old.barrier!==next.barrier||
        old.start.some((v,i)=>Math.abs(v-next.start[i])>.0001)||
        old.end.some((v,i)=>Math.abs(v-next.end[i])>.0001)){
        s.deck=next;changed=true;
      }
    }
    if(changed)p.deckVersion=(p.deckVersion||0)+1;
  }
}

// A rectangle leaves gaps outside a bend and flattens the bank at a ramp.
// Compile only the walkable triangles, in the same order as district.quad.
// One bounded solid per segment keeps lane markings out of the contact grid.
function deckFloor(faces,solid){
  let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity,low=Infinity,high=-Infinity;
  const planes=[];
  for(let i=0;i<faces.length;i+=3){
    const [x,y,z]=faces[i],[u,h,v]=faces[i+1],[p,k,q]=faces[i+2];
    const det=(u-x)*(q-z)-(v-z)*(p-x);
    if(Math.abs(det)<1e-9)continue;
    left=Math.min(left,x,u,p);right=Math.max(right,x,u,p);
    front=Math.min(front,z,v,q);back=Math.max(back,z,v,q);
    low=Math.min(low,y,h,k);high=Math.max(high,y,h,k);
    planes.push(x,z,(q-z)/det,(x-p)/det,(z-v)/det,(u-x)/det,y,h-y,k-y);
  }
  if(!planes.length)return;
  function height(x,z){
    for(let i=0;i<planes.length;i+=9){
      const dx=x-planes[i],dz=z-planes[i+1];
      const a=dx*planes[i+2]+dz*planes[i+3];
      if(a<-.000001||a>1.000001)continue;
      const b=dx*planes[i+4]+dz*planes[i+5];
      if(b>=-.000001&&a+b<=1.000001)return planes[i+6]+a*planes[i+7]+b*planes[i+8];
    }
    return null;
  }
  solid((left+right)/2,(front+back)/2,(right-left)/2,(back-front)/2,0,low-.56,high,0,height);
}

// Each end of the ribbon shares its height and miter with the next. Paint
// and pavement use adjacent faces, so lane stripes never fight the asphalt.
export function renderDeck(s,ground,quad,box,solid){
  const [x,z,dx,dz,width]=s;
  const {start:a,end:b,barrier,piers}=s.deck;
  const okryu=s[7]?.okryu;
  const endDistance=okryu?Math.min(s[8],s[7].length-s[8]):0;
  const spread=okryu?ease(endDistance/30):0;
  const taedong=s[7]?.taedong;
  const w=taedong?7.2:width+spread*(17.4-width);
  const l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,h=w/2,side=taedong?6.03:h+(w>=7?1.22:.26)+4.33*spread;
  const grade=.082;
  function point(t,d){
    const scale=a[2]+t*(b[2]-a[2]);
    const start=d*a[1]<0?(a[4]??a[1]):a[1],end=d*b[1]>0?(b[4]??b[1]):b[1];
    // Sample the taper at shared section boundaries, including at
    // the abutments. A midpoint width leaves gaps between railing runs.
    if(okryu&&endDistance<32){
      const distance=s[8]+(t-.5)*l;
      const fraction=ease(Math.max(0,Math.min(distance,s[7].length-distance))/30);
      const half=(width+fraction*(17.4-width))*.5;
      const magnitude=Math.abs(d);
      d=Math.sign(d)*(magnitude<=h?magnitude*half/h:
        half+(magnitude-h)*(1.22+4.33*fraction)/(side-h));
    }
    const v=d*scale,u=(t-.5)*l+d*((1-t)*start*a[2]+t*end*b[2]);
    const px=x+ux*u+uz*v,pz=z+uz*u-ux*v;
    const bank=a[3]+t*(b[3]-a[3]);
    const y=a[0]+t*(b[0]-a[0]);
    return [px,y+grade+(bank?bank*(ground(px,pz)-ground(x+ux*u,z+uz*u)):0),pz];
  }
  const faces=solid&&((okryu&&endDistance<32)||a[1]||b[1]||a[2]!==b[2]||a[3]||b[3])?[]:null;
  function band(left,right,color,from=0,to=1){
    const p=point(from,left),q=point(from,right),r=point(to,right),s=point(to,left);
    quad(p,q,r,s,color);
    if(faces)faces.push(p,q,r,p,r,s);
  }
  const meta=s.road||{},road=w>=9?'#555b68':w>=5?'#676d77':'#bdbcb7';
  const division=taedong?'yellow':okryu?'double':barrier&&!meta.ramp?meta.division:'none';
  const motorway=meta.kind==='motorway'||meta.kind==='trunk'||meta.ramp;
  const yellow='#ffc53d',white='#f1f1e6';
  // Paint into the deck rather than layering a second face over it. A sample is
  // at most 3 m long, so it can meet only one 3 m lane dash in a 9 m cycle.
  const from=(s[8]??s.distance??(x*ux+z*uz))-l/2;
  const phase=from-9*Math.floor(from/9);
  function dashed(d){
    const start=phase<3?0:9-phase,end=phase<3?3-phase:start+3;
    const a=Math.min(1,start/l),b=Math.min(1,end/l);
    if(a>0)band(d-.075,d+.075,road,0,a);
    if(b>a)band(d-.075,d+.075,white,a,b);
    if(b<1)band(d-.075,d+.075,road,b,1);
  }
  const marked=barrier&&w>=7,edge=h-(marked?.27:0);
  const lanes=okryu?4:Math.min(Math.floor(w/2.65),Math.max(2,Math.round(meta.lanes||2)));
  if(division==='white'){
    let left=-edge;
    for(let i=1;i<lanes;i++){
      const d=w*(i/lanes-.5);
      band(left,d-.075,road);dashed(d);left=d+.075;
    }
    band(left,edge,road);
  }else{
    const twin=division==='double',margin=twin?.24:division==='yellow'?.10:0;
    if(twin){
      band(-margin,-.07,yellow);band(-.07,.07,road);band(.07,margin,yellow);
    }else if(margin)band(-margin,margin,yellow);
    for(const sign of [-1,1]){
      let left=margin;
      const count=twin?Math.floor(lanes/2):1;
      for(let i=1;i<count;i++){
        const d=h*i/count;
        band(sign*left,sign*(d-.075),road);dashed(sign*d);left=d+.075;
      }
      band(sign*left,sign*edge,road);
    }
  }
  const shift=(p,d)=>[p[0],p[1]+d,p[2]];
  for(const sign of [-1,1]){
    const k=side*sign;
    if(w>=7){
      if(marked){
        band(sign*edge,sign*(h-.11),white);
        band(sign*(h-.11),sign*h,road);
      }
      band(sign*h,sign*(h+.22),'#97999e');
      const guide=!taedong&&!motorway&&barrier;
      if(guide)band(sign*(h+.22),sign*(h+.49),'#e2af46');
      band(sign*(h+(guide?.49:.22)),k,motorway?'#97999e':'#bdbcb7');
    }else band(sign*h,k,'#97999e');
    const start=point(0,k),end=point(1,k);
    if(taedong){
      const yaw=-Math.atan2(dz,dx);
      const strip=(lo,hi,col)=>quad(shift(start,lo),shift(end,lo),shift(end,hi),shift(start,hi),col);
      strip(-1.44,-.45,'#5a5654');strip(-.45,-.13,'#847d75');strip(-.13,0,'#bfb7a9');
      strip(.07,.16,'#575857');strip(.89,1.01,'#636362');
      const [u,y,v]=point(.5,k);
      box(u,y+.97,v,l+.01,.12,.103,yaw,'#6c7071');
      for(let j=0;j<6;j++){
        const [px,py,pz]=point((j+.5)/6,k);
        box(px,py+.47,pz,j===0?.105:.042,.94,.067,yaw,'#686861');
      }
      if(solid){
        solid(u,v,l*.507,.07,yaw,y-.06,y+1.01,0);
        const [ix,,iz]=point(.5,sign*3.97);
        solid(ix,iz,l*.507,.18,yaw,y-.06,y+.48,0);
      }
      continue;
    }
    if(okryu){
      // David Stanley (2010) Taedong Pyongyang.jpg and Nicor (2012)
      // Okryu Bridge, Taedong River, Pyongyang.JPG. Reuse the fitted
      // walking surface. Pier spacing and edge courses are estimates.
      const yaw=-Math.atan2(dz,dx);
      const strip=(bottom,top,col)=>quad(shift(start,bottom),shift(end,bottom),shift(end,top),shift(start,top),col);
      strip(-.23,0,'#d4c7ab');strip(-.64,-.23,'#998f7d');
      strip(-1.49,-.64,'#c1b8a8');strip(-1.64,-1.49,'#8b8075');
      if(endDistance>4){
        strip(0,.16,'#c0b49d');strip(.4,.46,'#a69b85');strip(.81,.94,'#ddd2bb');
        for(const t of [.25,.75]){
          const [u,y,v]=point(t,k);
          box(u,y+.51,v,.125,.78,.15,yaw,'#b4aa96');
        }
        const [u,y,v]=point(.5,k);
        if(solid){
          solid(u,v,l*.51,.105,yaw,y-.08,y+.49,0);
          solid(u,v,l*.51,.105,yaw,y+.39,y+.96,0);
        }
        if((from+30)%30<l){
          const [lx,ly,lz]=point(.5,k-sign*.28);
          box(lx,ly+3.63,lz,.145,7.26,.145,yaw,'#85888a');
          box(lx,ly+.36,lz,.35,.72,.35,yaw,'#aaa593');
          const [ex,,ez]=point(.5,k-sign*1.12);
          box(ex,ly+7.18,ez,.12,.12,1.75,yaw,'#959a9a');
          const [fx,,fz]=point(.5,k-sign*1.95);
          box(fx,ly+7.10,fz,.43,.17,.87,yaw,'#eceade');
        }
      }
      continue;
    }
    quad(start,end,shift(end,-.56),shift(start,-.56),'#756f74');
    if(barrier){
      quad(shift(start,.84),shift(end,.84),shift(end,.94),shift(start,.94),'#e0d3b0');
      const [u,y,v]=point(.5,k);
      box(u,y+.43,v,.09,.91,.09,0,'#5f6070');
    }
  }
  // Close both transitions to the thinner approach road underside.
  if(okryu&&endDistance<l*.51){
    const t=s[8]<s[7].length/2?0:1;
    const left=point(t,-side),right=point(t,side);
    quad(shift(left,-.56),shift(right,-.56),shift(right,-1.64),shift(left,-1.64),'#998f7d');
  }
  if(taedong)taedongFrame(s[7],from,l,quad,box);
  const lower=(t,d)=>shift(point(t,d),taedong?-1.44:okryu?-1.64:-.56);
  quad(lower(0,-side),lower(1,-side),lower(1,side),lower(0,side),'#706777');
  if(okryu&&piers&&endDistance>38){
    const spacing=s[7].length/12;
    if((from+spacing)%spacing<l){
      const bottom=ground(x,z)-1,top=(a[0]+b[0])/2-1.54;
      const yaw=-Math.atan2(dz,dx),depth=top-bottom;
      if(depth>1.8){
        box(x,bottom+(depth-1.1)/2,z,3.55,depth-1.1,21.4,yaw,'#a59c8b');
        box(x,top-.55,z,5.62,1.1,25.5,yaw,'#bdb09a');
        box(x,bottom+.84,z,5.4,1.68,23.5,yaw,'#79736a');
      }
    }
  }else if(!taedong&&!okryu&&w>=7&&piers&&s[8]%42<l){
    const bottom=ground(x,z)-1,depth=(a[0]+b[0])/2-bottom-.51;
    if(depth>0)box(x,bottom+depth*.5,z,1.7,depth,2,-Math.atan2(dz,dx),'#ad9f92');
  }
  if(faces)return deckFloor(faces,solid);
  // Straight, unbanked ramps keep the fast box. A downward OSM line must reverse
  // the local axis or its low end gets rejected before the floor query.
  if(solid){
    const low=Math.min(a[0],b[0])+grade,tilt=Math.abs(b[0]-a[0]);
    const yaw=Math.atan2(dx,dz)+(b[0]<a[0]?Math.PI:0);
    solid(x,z,side*(a[2]+b[2])/2,l*.505,yaw,low-.56,low,tilt);
  }
}

// Fit missing height data from mapped portals, connected levels and terrain.
// Keep the graph local. Unloaded neighbours aren't tunnel entrances.
export function fitStructures(parts,ground){
  const nodes=new Map(),edges=[],ends=new Map();
  function vertex(x,z,r,rail,tip){
    const prefix=rail?'r':'d',at=prefix+key(x,z);
    const id=at+':'+(r.tunnel?'t':'b')+r.layer;
    let n=nodes.get(id);
    if(!n){
      n={x,z,at,base:ground(x,z),level:Math.abs(r.layer),down:r.tunnel,links:[],dist:Infinity};
      nodes.set(id,n);
      add(ends,at,n);
    }
    n.tip||=tip;
    return n;
  }
  function edge(seg,p,rail){
    const [x,z,dx,dz,,,,r,t]=seg,l=Math.hypot(dx,dz);
    const a=vertex(x-dx/2,z-dz/2,r,rail,t-l/2<.02&&!seg.clipStart);
    const b=vertex(x+dx/2,z+dz/2,r,rail,r.length-t-l/2<.02&&!seg.clipEnd);
    a.links.push([b,l]);b.links.push([a,l]);
    edges.push({a,b,p,seg,rail,l});
  }
  for(const p of parts){
    if(p.tunnelRoads)for(const s of p.tunnelRoads)edge(s,p,false);
    if(p.tunnelRails)for(const s of p.tunnelRails)edge(s,p,true);
    for(const s of p.rails)if(s[7]?.bridge)edge(s,p,true);
  }
  if(!edges.length)return;
  function surface(s,prefix){
    const [x,z,dx,dz]=s;
    for(const sign of [-1,1]){
      const list=ends.get(prefix+key(x+sign*dx/2,z+sign*dz/2));
      if(list)for(const n of list)if(n.tip&&n.links.length===1)n.surface=true;
    }
  }
  for(const p of parts){
    for(const s of p.roads)if(!s[7])surface(s,'d');
    for(const s of p.rails)if(!s[7]?.bridge)surface(s,'r');
  }
  const queue=[];
  for(const n of nodes.values()){
    if(n.tip&&n.links.length===1){
      const continuation=ends.get(n.at).find(m=>m!==n&&m.tip&&m.down===n.down&&m.links.length===1);
      if(continuation&&!n.surface&&!continuation.surface){
        n.transfer=continuation.transfer=true;
        n.links.push([continuation,0]);continuation.links.push([n,0]);
      }
      else n.portal=true;
    }
    if(n.portal&&(!n.down||n.surface)){n.dist=0;queue.push(n)}
    else if(n.down)n.portal=false;
  }
  for(let i=0;i<queue.length;i++){
    const n=queue[i];
    for(const [m,l] of n.links){
      const d=n.dist+l;
      if(d<180&&d<m.dist-.001){m.dist=d;queue.push(m)}
    }
  }
  // Respect relative layer ordering, slope into each mouth, then fair
  // the grade across short terrain bumps. Never move a surface endpoint.
  for(const n of nodes.values()){
    const rise=Math.min(7.2*n.level,n.dist*.105);
    n.y=n.base+(n.down?-rise:rise);
  }
  // A hilltop is not a track or road elevation. Resolve unbranched
  // runs between surveyed entrances in distance along the actual path.
  // On flat ground allow a shallow descent for the necessary cover.
  const traced=new Set();
  for(const start of nodes.values()){
    if(!start.portal||!start.down||traced.has(start))continue;
    const run=[[start,0]];
    let prev,node=start,length=0;
    while(!traced.has(node)){
      traced.add(node);
      const step=node.links.find(([m])=>m!==prev);
      if(!step)break;
      length+=step[1];prev=node;node=step[0];
      run.push([node,length]);
      if(node.portal||node.links.length!==2)break;
    }
    if(node===start||!node.portal||length<5)continue;
    traced.add(node);
    let needed=0;
    for(const [n,d] of run){
      const f=d/length;
      if(f<.25||f>.75)continue;
      const datum=start.base+f*(node.base-start.base);
      needed=Math.max(needed,datum+Math.min(14,7*n.level)-n.base);
    }
    const depth=Math.min(needed,length*.033);
    for(const [n,d] of run){
      const f=d/length;
      n.y=start.base+f*(node.base-start.base)-depth*Math.sin(Math.PI*f);
    }
  }
  for(let pass=0;pass<12;pass++){
    for(const n of nodes.values()){
      if(n.portal)continue;
      let sum=0,w=0;
      for(const [m,l] of n.links){
        const k=1/Math.max(.25,l);
        sum+=k*m.y;w+=k;
      }
      n.next=(n.y+sum/w)/2;
    }
    for(const n of nodes.values())if(!n.portal)n.y=n.next;
  }
  // At an explicit change of mapped layer share one edge elevation.
  for(const n of nodes.values())if(n.transfer){
    const pair=n.links.find(([,l])=>l===0)?.[0];
    if(pair)pair.y=n.y=(n.y+pair.y)/2;
  }
  const profiles=new Map();
  for(const {seg,p,a,b,rail,l} of edges){
    const r=seg[7],old=seg.profile;
    if(!old||Math.abs(old[0]-a.y)>.001||Math.abs(old[1]-b.y)>.001)
      p.deckVersion=(p.deckVersion||0)+1;
    seg.profile=[a.y,b.y];
    seg.mouth=(a.surface?1:0)|(b.surface?2:0);
    seg.joinLevel=(a.transfer?1:0)|(b.transfer?2:0);
    seg.portalDistance=Math.min(a.dist,b.dist);
    if(rail){
      if(!profiles.has(r))profiles.set(r,[]);
      profiles.get(r).push([seg[8]-l/2,seg[8]+l/2,a.y,b.y]);
    }else{
      seg.deck={start:[a.y,0,1,a.portal?1:0],end:[b.y,0,1,b.portal?1:0]};
    }
  }
  for(const [r,spans] of profiles)r.profile=spans.sort((a,b)=>a[0]-b[0]);
}
