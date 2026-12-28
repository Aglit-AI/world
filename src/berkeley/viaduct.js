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

export function fitDecks(parts,ground){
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
    if(start.joins.length!==1)continue;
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
  spread('clear',.15,Infinity,-1);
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
  function cross(n,other,w){
    let miter=0,scale=1;
    if(n.joins.length===2){
      const next=n.joins.find(j=>j.to!==other);
      if(next){
        const ax=other.x-n.x,az=other.z-n.z,bx=next.to.x-n.x,bz=next.to.z-n.z;
        const denom=Math.hypot(ax,az)*next.l-ax*bx-az*bz;
        const cap=Math.min(.65,.88*Math.min(Math.hypot(ax,az),next.l)/(w+2.5));
        miter=Math.max(-cap,Math.min(cap,(az*bx-ax*bz)/Math.max(.001,denom)));
        scale=(w+next.w)/(2*w);
      }
    }
    return [n.y,miter,scale,1-ease((n.y-n.base)/1.1)];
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
  const [x,z,dx,dz,w]=s;
  const {start:a,end:b,barrier,piers}=s.deck;
  const l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,h=w/2,side=h+(w>=7?1.22:.26);
  const grade=.082;
  function point(t,d){
    const scale=a[2]+t*(b[2]-a[2]),miter=a[1]+t*(b[1]-a[1]);
    const v=d*scale,u=(t-.5)*l+miter*v;
    const px=x+ux*u+uz*v,pz=z+uz*u-ux*v;
    const bank=a[3]+t*(b[3]-a[3]);
    const y=a[0]+t*(b[0]-a[0]);
    return [px,y+grade+(bank?bank*(ground(px,pz)-ground(x+ux*u,z+uz*u)):0),pz];
  }
  const faces=solid&&(a[1]||b[1]||a[2]!==b[2]||a[3]||b[3])?[]:null;
  function band(left,right,color,from=0,to=1){
    const p=point(from,left),q=point(from,right),r=point(to,right),s=point(to,left);
    quad(p,q,r,s,color);
    if(faces)faces.push(p,q,r,p,r,s);
  }
  const meta=s.road||{},road=w>=9?'#555b68':w>=5?'#676d77':'#bdbcb7';
  const division=barrier&&!meta.ramp?meta.division:'none';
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
  const lanes=Math.min(Math.floor(w/2.65),Math.max(2,Math.round(meta.lanes||2)));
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
      const guide=!motorway&&barrier;
      if(guide)band(sign*(h+.22),sign*(h+.49),'#e2af46');
      band(sign*(h+(guide?.49:.22)),k,motorway?'#97999e':'#bdbcb7');
    }else band(sign*h,k,'#97999e');
    const start=point(0,k),end=point(1,k);
    quad(start,end,shift(end,-.56),shift(start,-.56),'#756f74');
    if(barrier){
      quad(shift(start,.84),shift(end,.84),shift(end,.94),shift(start,.94),'#e0d3b0');
      const [u,y,v]=point(.5,k);
      box(u,y+.43,v,.09,.91,.09,0,'#5f6070');
    }
  }
  const lower=(t,d)=>shift(point(t,d),-.56);
  quad(lower(0,-side),lower(1,-side),lower(1,side),lower(0,side),'#706777');
  if(w>=7&&piers&&s[8]%42<l){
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
