import * as T from 'three';
import {carriage} from './carriage.js';

// Rail height is shared by the built track and each bogie. Blend the deck
// into its abutments, including short spans where a full viaduct won't fit.
// Fade each distinct material once, preserving the original glazing.
export function trainFade(train,opacity){
  const data=train.userData;
  if(data.fade===opacity||opacity===1&&data.fade==null)return;
  data.fade=opacity;
  if(!data.finish){
    data.finish=new Map();
    train.traverse(o=>{
      if(o.material)for(const m of [].concat(o.material))
        data.finish.set(m,{opacity:m.opacity,transparent:m.transparent});
    });
  }
  for(const [m,base] of data.finish){
    const transparent=opacity<1||base.transparent;
    if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true}
    m.opacity=base.opacity*opacity;
  }
}
function railTop(ground,route,x,z,s){
  const deck=route.bridge?Math.max(0,Math.min(4.6,s*.095,(route.length-s)*.095)):0;
  const top=ground(x,z)+deck+(route.kind==='tram'?.148:.355);
  return route.stationSpan?Math.max(top,route.stationSpan.railFloor(ground,x,z)):top;
}

export function track(segment,{ground,box,quad}){
  const [x,z,dx,dz,,,,route,s]=segment;
  const len=Math.hypot(dx,dz);
  if(len<.01)return;
  const ux=dx/len,uz=dz/len,yaw=-Math.atan2(dz,dx);
  const tram=route.kind==='tram',gauge=route.kind==='narrow_gauge'?.51:.718;
  const low=s-len/2,high=s+len/2;
  function end(t){
    const a=x+ux*t,b=z+uz*t,y=railTop(ground,route,a,b,s+t);
    return (d,h)=>[a+uz*d,y+h,b-ux*d];
  }
  const start=end(-len/2),finish=end(len/2);
  function strip(a,b,h,k,c){
    quad(start(a,h),finish(a,h),finish(b,k),start(b,k),c);
  }
  // Cross-ties share their stationing across straight pieces and tile cells.
  function repeat(step,fn){
    for(let n=Math.ceil((low-.0001)/step);n*step<high-.0001;n++){
      const t=n*step-s,a=x+ux*t,b=z+uz*t;
      fn(a,railTop(ground,route,a,b,n*step),b,n);
    }
  }
  if(!tram){
    strip(-1.34,1.34,-.16,-.16,'#817b80');
    repeat(.76,(a,y,b,i)=>box(a,y-.136,b,.226,.122,2.5,yaw,i%3?'#685458':'#766466'));
  }
  if(route.bridge){
    strip(-1.86,1.86,-.5,-.5,'#4b5260');
    repeat(17,(a,y,b)=>{
      const bottom=route.stationSpan?.bearing(ground,a,b)??(ground(a,b)-.5),h=y-.45-bottom;
      if(h<1)return;
      box(a,bottom+h*.5,b,1.15,h,2.08,yaw,'#acaa9e');
      box(a,y-.66,b,1.76,.47,3.65,yaw,'#817d80');
    });
  }
  for(const sign of [-1,1]){
    const r=sign*gauge;
    if(!tram)strip(sign*1.34,sign*1.84,-.16,route.bridge?-.29:-.36,'#70676b');
    if(route.bridge)strip(sign*1.83,sign*1.83,-.22,-.59,'#666877');
    // Dark flange and a slim sunlit edge, embedded flush in the tramway.
    strip(r-.095,r+.095,-.056,-.056,'#39373f');
    strip(r-.046,r-.046,-.066,0,'#72554e');
    strip(r+.046,r+.046,0,-.066,'#584d52');
    strip(r-.046,r+.046,0,0,'#c6c9c9');
  }
}

// The vector tile includes a buffer beyond its boundary. Join only the
// intervals actually drawn by track(), never the hidden, overlapping tails
// of the original features. A missing tunnel or siding stays a real break.
const through=new Set(['rail','light_rail','tram','subway','narrow_gauge','funicular','preserved','monorail','cable_car']);
function network(rows,ground,includeBore=false){
  const sources=new Map(),runs=[],ends=new Map();
  for(const rails of rows)for(const seg of rails){
    const r=seg[7];
    if(!r||r.service||(r.tunnel&&!includeBore)||!through.has(r.kind))continue;
    if(!sources.has(r))sources.set(r,[]);
    sources.get(r).push(seg);
  }
  function port(run,seg,sign){
    const [x,z,dx,dz]=seg,l=Math.hypot(dx,dz);
    const u=x-sign*dx*.5,v=z-sign*dz*.5;
    const y=railTop(ground,run.source,u,v,sign>0?run.low:run.high);
    const p={run,sign,x:u,z:v,y,ux:sign*dx/l,uz:sign*dz/l};
    const id=Math.floor(u)+','+Math.floor(v);
    if(!ends.has(id))ends.set(id,[]);
    ends.get(id).push(p);
    return p;
  }
  for(const [source,segments] of sources){
    let run;
    segments.sort((a,b)=>a[8]-b[8]);
    for(const s of segments){
      const half=Math.hypot(s[2],s[3])*.5,low=s[8]-half;
      if(!run||low>run.high+.025){
        run={source,segments:[],low};runs.push(run);
      }
      run.segments.push(s);run.high=s[8]+half;
    }
  }
  for(const run of runs){
    run.first=port(run,run.segments[0],1);
    run.last=port(run,run.segments.at(-1),-1);
  }
  function chain(seed,facing=1){
    const used=new Set([seed]);
    function extend(sign){
      const result=[];
      let current=seed;
      while(used.size<128){
        const p=sign>0?current.last:current.first;
        let next,score=Infinity;
        for(let i=Math.floor(p.x)-1;i<=Math.floor(p.x)+1;i++)
        for(let j=Math.floor(p.z)-1;j<=Math.floor(p.z)+1;j++){
          for(const q of ends.get(i+','+j)||[]){
            if(used.has(q.run)||q.run.source.kind!==seed.source.kind)continue;
            const gap=Math.hypot(q.x-p.x,q.z-p.z),dy=Math.abs(p.y-q.y);
            const alignment=-(p.ux*q.ux+p.uz*q.uz);
            if(gap>.38||dy>.23||alignment<.92)continue;
            const cost=gap+dy+(1-alignment)*4;
            if(cost<score){score=cost;next=q}
          }
        }
        if(!next)break;
        current=next.run;sign=next.sign;used.add(current);
        result.push({run:current,sign});
      }
      return result;
    }
    const ahead=extend(facing),behind=extend(-facing).reverse();
    for(const p of behind)p.sign*=-1;
    const parts=[...behind,{run:seed,sign:facing},...ahead],byRun=new Map(),stops=[];
    let length=0,previous;
    for(const p of parts){
      const {run,sign}=p;
      p.start=sign>0?run.low:run.high;p.at=length;
      // Adjacent tiles can quantize the same end slightly differently.
      // Meet at the midpoint and fade the discrepancy out over two metres.
      const head=sign>0?run.first:run.last;
      p.tail=sign>0?run.last:run.first;
      if(previous){
        const {x,y,z}=previous.tail;
        previous.exit=p.entry=new T.Vector3(head.x-x,head.y-y,head.z-z).multiplyScalar(.5);
      }
      previous=p;
      byRun.set(run,p);
      for(const stop of run.source.stops){
        if(stop.s<run.low||stop.s>run.high)continue;
        const s=length+sign*(stop.s-p.start);
        if(!stops.some(q=>Math.abs(s-q.s)<24))stops.push({...stop,s});
      }
      length+=run.high-run.low;
    }
    return {kind:seed.source.kind,parts,byRun,length,stops};
  }
  return {rows,runs,chain};
}

function section(route,s){
  let lo=0,hi=route.parts.length-1;
  while(lo<hi){
    const i=(lo+hi+1)>>1;
    if(route.parts[i].at>s)hi=i-1;else lo=i;
  }
  return route.parts[lo];
}

// Shuttle on the actual track and brake at station projections in between.
export function trains(scene,ground){
  let train,route,position=0,direction=1,check=0,last=0,depart=0,heavy=false;
  let pitch,pivot,margin,stop=null,clock=0,station=null,riding=false,paused=false;
  let lines=null;
  function dispose(){
    if(!train)return;
    train.removeFromParent();
    for(const geometry of new Set(train.children.map(c=>c.geometry)))geometry.dispose();
    const {paint,glass,seats}=train.userData;
    for(const row of seats)row.dispose();
    seats[0].geometry.dispose();seats[0].material.dispose();
    paint.dispose();glass.dispose();train=null;
  }
  function reset(){
    bodies.length=0;dispose();lines=route=station=stop=null;check=last=0;riding=paused=false;
  }
  function create(big){
    if(train&&heavy===big)return;
    dispose();
    heavy=big;pitch=heavy?26.18:13.8;pivot=heavy?9.4:4.6;margin=1.5*pitch+.6;
    const cab=carriage(true,heavy),coach=carriage(false,heavy);
    const paint=new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide});
    train=new T.Group();train.name='Local passenger train';
    const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
      transparent:true,opacity:.17,depthWrite:false,forceSinglePass:true});
    for(const geo of [cab,coach,cab]){
      const car=new T.Mesh(geo,[paint,glass]);car.receiveShadow=car.castShadow=true;
      train.add(car);
    }
    // Keep the roof intact while riding. Place seated eyes opposite
    // a clear pane, including on the shorter single-deck trams.
    const deck=heavy?2.66:.99,cushion=.46,seatZ=.84,seatX=.06;
    const parts=[],dummy=new T.Object3D();
    const piece=(x,y,z,w,h,d,t)=>parts.push([x,y,z,w,h,d,t]);
    piece(0,deck-.06,0,pitch-1.45,.12,2.69,'#92786a');
    for(const k of [-1,1]){
      const span=heavy?14.38:12.31;
      piece(0,deck+.22,k*1.33,span,.44,.09,'#193558');
      piece(0,deck+.47,k*1.33,span,.055,.13,'#e8b34b');
      const count=heavy?4:2;
      for(let i=-count;i<=count;i++){
        const a=i*(heavy?1.61:1.50),b=k*seatZ;
        piece(a,deck+.17,b,.23,.34,.6,'#283454');
        piece(a,deck+cushion-.06,b,.55,.12,.92,'#287783');
        piece(a-.27,deck+.76,b,.11,.68,.92,'#194762');
        piece(a-.27,deck+1.06,b,.12,.2,.62,'#e6d3ab');
      }
    }
    const seats=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshToonMaterial(),parts.length);
    parts.forEach(([x,y,z,w,h,d,color],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
      seats.setMatrixAt(i,dummy.matrix);seats.setColorAt(i,new T.Color(color));
    });
    const rows=train.children.map((car,i)=>{
      const row=i?seats.clone():seats;
      car.add(row);return row;
    });
    const places=[];
    for(const sign of [-1,1])for(let i=heavy?-4:-2;i<=(heavy?4:2);i++)
      places.push({row:i*(heavy?1.61:1.50),across:sign*seatZ,upper:false,dir:1});
    for(const car of train.children)car.userData.places=places;
    train.userData={paint,glass,seats:rows,deck,seatX,seatZ,cushion,
      half:heavy?12.58:6.64,w:heavy?1.47:1.39,door:heavy?6.45:4.43,pitch,count:3};
    scene.add(train);
  }
  let inside=false;
  function setRider(on){
    inside=riding=on;
    if(on&&train){depart=clock+2.25;stop=nextStop()}
  }
  // Cars use YXZ: undo yaw, then intersect the vertical descent with
  // the pitched roof. Keep the contact in carriage space through turns.
  function roof(x,z,from,to){
    if(!route||!train.visible||riding||to>=from)return;
    for(let i=0;i<3;i++){
      const car=train.children[i],dx=x-car.position.x,dz=z-car.position.z;
      if(dx*dx+dz*dz>225)continue;
      const {y:yaw,z:tilt}=car.rotation,c=Math.cos(yaw),s=Math.sin(yaw);
      const across=dx*s+dz*c,w=Math.abs(across);
      if(w>(heavy?1.3:1.21))continue;
      const along=dx*c-dz*s,ct=Math.cos(tilt),st=Math.sin(tilt);
      if(ct<.5)continue;
      // Match the two walkable facets of carriage.js up to the eave.
      let h=3.47;
      if(heavy)h=w<=1.07?4.72-.04*w/1.07:4.68-.11*(w-1.07)/.23;
      let u=(along+h*st)/ct;
      if(u<(heavy?-12.58:-6.65)||u>(heavy?(i===1?12.58:10.95):(i===1?6.64:6.23)))continue;
      // Cooling packs on either side of the centre of each carriage.
      if(heavy?w<=.84&&Math.abs(Math.abs(u)-8.97)<=1.265:
               w<=.785&&Math.abs(Math.abs(u)-2.346)<=1.34){
        h=heavy?4.84:3.72;
        u=(along+h*st)/ct;
      }
      const y=car.position.y+u*st+h*ct;
      if(from<y-.15||to>y)continue;
      inside=false;riding=true; // Roof riders remain outside the cabin.
      // The waiting shuttle's 85 m turnaround no longer applies. Keep
      // the current speed and dwell when landing on a moving carriage.
      stop=nextStop();
      return {car,local:new T.Vector3(u,h,across)};
    }
  }
  function nextStop(){
    let s=direction>0?route.length-margin:margin,name='';
    // Empty shuttles turn back within a short run of the waiting
    // platform. A passenger always gets the full connected route.
    const platform=route.platform;
    if(platform&&!riding){
      if(direction*(platform.s-position)>.001)return platform;
      return {s:direction>0?Math.min(s,platform.s+85):Math.max(s,platform.s-85),turn:true,name:''};
    }
    for(const p of route.stops){
      if((p.s-position)*direction<.5||(s-p.s)*direction<=0)continue;
      s=p.s;name=p.name;
    }
    return {s,name};
  }
  // Caltrain Tunnel 1 is 1,796 ft long (Figure 20, p.110,
  // https://www.caltrain.com/media/6786/download#page=110). The other
  // portal is outside the visible cells. Use the decoded tile only at a
  // seated terminus, never draw subsurface rails or push a rider below grade.
  function crossBore(){
    if(!riding||!heavy||!inside)return false;
    const end=direction>0?route.parts.at(-1):route.parts[0];
    const {source}=end.run,corridor=source.caltrain;
    if(!corridor?.bore.length)return false;
    const facing=end.sign*direction;
    // Refuse a gap in a streamed surface run before the actual portal.
    const atEnd=r=>r.source===source&&Math.abs(facing>0?
      r.high-end.run.high:r.low-end.run.low)<.025;
    const graph=network([corridor.surface,corridor.bore],ground,true);
    const anchor=graph.runs.find(atEnd);
    if(!anchor)return false;
    const {parts}=graph.chain(anchor,facing);
    let i=parts.findIndex(p=>p.run===anchor)+1,distance=0;
    while(parts[i]?.run.source.tunnel){
      const {low,high}=parts[i++].run;
      distance+=high-low;
    }
    // Require the actual continuous mapped bore in either direction,
    // excluding the much shorter Tunnel 2 south of 22nd Street.
    const exit=parts[i];
    if(!exit||Math.abs(distance-547.44)>35)return false;
    const surface=network([corridor.surface],ground);
    const first=surface.runs.find(r=>r.source===exit.run.source&&
      r.low===exit.run.low&&r.high===exit.run.high);
    if(!first)return false;
    const next=surface.chain(first,exit.sign);
    if(next.byRun.get(first).at!==0||next.length<2*margin+5)return false;
    // Resume with every axle on mapped surface track. This is an express
    // transition, not a tunnel interior. A roof rider cannot safely warp.
    route=next;position=margin;direction=1;station=null;
    stop=nextStop();depart=clock;
    return true;
  }
  function select(x,z,blocks){
    const rows=[];
    for(const block of blocks.values())if(block.rails?.length)rows.push(block.rails);
    if(!lines||rows.length!==lines.rows.length||rows.some((r,i)=>r!==lines.rows[i])){
      lines=network(rows,ground);
      if(route){
        // Rebase distances around the centre car when cells stream in or
        // out. Do not restart its dwell, flip the cab, or move the passenger.
        const old=section(route,position),s=old.start+old.sign*(position-old.at);
        const spans=r=>s>=r.low-.001&&s<=r.high+.001;
        let anchor=lines.runs.find(r=>r.source===old.run.source&&spans(r));
        if(!anchor){
          // Re-decoding a tile replaces route objects. Reattach only to
          // identical directed track geometry and stationing, never the
          // nearest parallel line or a different deck at an overpass.
          const a=old.run.source;
          anchor=lines.runs.find(r=>{
            const b=r.source;
            return spans(r)&&a.kind===b.kind&&a.bridge===b.bridge&&a.layer===b.layer&&
              a.length===b.length&&a.path.length===b.path.length&&
              a.path.every(([x,z],i)=>x===b.path[i][0]&&z===b.path[i][1]);
          });
        }
        if(anchor){
          const candidate=lines.chain(anchor,old.sign);
          const p=candidate.byRun.get(anchor),at=p.at+p.sign*(s-p.start);
          if(at>=margin-.001&&at<=candidate.length-margin+.001){
            if(route.platform){
              const s=route.platform.s+at-position;
              if(s>=margin-.001&&s<=candidate.length-margin+.001)candidate.platform={...route.platform,s};
            }
            position=at;route=candidate;stop=nextStop();
          }
        }
      }
    }
    if(riding)return;
    // Do not replace a train in sight just because a parallel track now
    // ranks closer after a tile refresh. Keep the current run through gaps.
    if(route&&train.visible&&train.children.some(c=>Math.hypot(c.position.x-x,c.position.z-z)<115)&&
       !(api.scheduledRail&&heavy))return;
    const platform=api.platformAt?.(x,z);
    if(!platform&&route?.platform){
      route.platform=null;
      stop=nextStop();
    }
    const ranked=[];
    for(const run of lines.runs){
      if(api.scheduledRail&&run.source.kind==='rail')continue;
      const nearby=platform&&(platform.muni?
        ['tram','funicular','cable_car','light_rail','preserved'].includes(run.source.kind):run.source.kind==='rail');
      const bias=!platform&&route?.byRun.has(run)?50:0;
      let distance=230,at;
      for(const seg of run.segments){
        const d=Math.hypot(seg[0]-(nearby?platform.x:x),seg[1]-(nearby?platform.z:z))-bias;
        if(d<distance){distance=d;at=seg[8]}
      }
      if(at!==undefined){
        const local=nearby&&distance<12;
        ranked.push({run,distance:local?distance-50:distance,at,local});
      }
    }
    ranked.sort((a,b)=>a.distance-b.distance);
    const tried=new Set();
    for(const {run,at,local} of ranked){
      if(route?.byRun.has(run)&&(!local||route.platform?.name===platform.name))return;
      if(tried.has(run))continue;
      const candidate=lines.chain(run);
      if(candidate.length<(local&&!platform.muni?81:candidate.kind==='rail'?92:60)){
        for(const r of candidate.byRun.keys())tried.add(r);
        continue;
      }
      route=candidate;create(route.kind==='rail');
      const s=route.byRun.get(run).at+at-run.low;
      // A station POI can be on another tile, or at the far end of a
      // long platform. Stop beside the viewpoint on the drawn rail.
      if(local)route.platform={...platform,s:T.MathUtils.clamp(s,margin,route.length-margin)};
      station=route.platform||route.stops.filter(p=>p.s>=margin&&p.s<=route.length-margin&&Math.abs(p.s-s)<55)
        .sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0];
      position=station?.s??Math.max(margin,Math.min(route.length-margin,s));
      direction=position<route.length*.5?1:-1;
      depart=clock+(local?30:station?18:7);stop=nextStop();
      train.visible=true;train.userData.appeared=clock;return;
    }
    route=null;if(train)train.visible=false;
  }
  function sample(s,out){
    const p=section(route,s),source=p.run.source;
    const {points,path}=source;
    const along=s-p.at,length=p.run.high-p.run.low,blend=Math.min(2,length/2);
    s=p.start+p.sign*along;
    let i=1,j=points.length-1;
    while(i<j){
      const k=(i+j)>>1;
      if(points[k]<s)i=k+1;else j=k;
    }
    const t=(s-points[i-1])/(points[i]-points[i-1]||1);
    const [x,z]=path[i-1],[a,b]=path[i];
    out.set(x+(a-x)*t,0,z+(b-z)*t);
    out.y=railTop(ground,source,out.x,out.z,s);
    if(p.entry&&along<blend)out.addScaledVector(p.entry,along/blend-1);
    if(p.exit&&length-along<blend)out.addScaledVector(p.exit,1-(length-along)/blend);
  }
  const front=new T.Vector3(),back=new T.Vector3();
  // Expose the same swept oriented bodies as road traffic. Use signed
  // travel, since the last cab faces backwards and trains reverse at stops.
  const bodies=[],heavyBox=[12.58,1.47],lightBox=[6.64,1.39];
  function update(x,z,blocks){
    const now=performance.now()/1000,dt=!paused&&last?Math.min(.15,now-last):0;
    last=now;clock+=dt;
    if(clock>=check){check=clock+.5;select(x,z,blocks)}
    if(!route){bodies.length=0;return}
    const centre=train.children[1].position;
    const distance=Math.hypot(centre.x-x,centre.z-z);
    trainFade(train,riding?1:Math.min(T.MathUtils.smoothstep(clock-train.userData.appeared,0,.72),
      1-T.MathUtils.smoothstep(distance,159,218)));
    const before=position;
    if(clock>=depart){
      station=null;
      const left=(stop.s-position)*direction;
      const speed=route.kind==='funicular'||route.kind==='cable_car'?4.2:route.kind==='tram'?7:heavy?14:11;
      const travel=dt*Math.min(speed,1.75*(clock-depart),Math.sqrt(4*Math.max(0,left)));
      if(left<=travel+.002){
        position=stop.s;station=stop;
        const terminal=position<=margin+.01||position>=route.length-margin-.01;
        if(!terminal||stop.turn||stop.name||!crossBore()){
          if(stop===route.platform)direction=position<route.length*.5?1:-1;
          else if(stop.turn||terminal)direction*=-1;
          depart=clock+(station===route.platform?25:station.turn?3:station.name?12:5);
          stop=nextStop();
        }
      }else position+=direction*travel;
    }
    for(let i=0;i<3;i++){
      const car=train.children[i],s=position+(1-i)*pitch;
      sample(s+pivot,front);sample(s-pivot,back);
      car.position.lerpVectors(front,back,.5);
      const a=front.x-back.x,b=front.z-back.z,flip=i===2?-1:1;
      car.rotation.set(0,Math.atan2(-b*flip,a*flip),Math.atan2((front.y-back.y)*flip,Math.hypot(a,b)),'YXZ');
      const body=bodies[i]??={};
      const travel=position-before,sign=Math.sign(travel)||body.sign||1;
      const len=Math.hypot(a,b)||1,ux=sign*a/len,uz=sign*b/len;
      const continuous=body.car===car&&Math.hypot(body.x-car.position.x,body.z-car.position.z)<3;
      const reverse=body.sign===sign?1:-1;
      body.prevX=continuous?body.x:car.position.x;
      body.prevZ=continuous?body.z:car.position.z;
      body.prevUX=continuous?body.ux*reverse:ux;
      body.prevUZ=continuous?body.uz*reverse:uz;
      body.car=car;body.sign=sign;body.ux=ux;body.uz=uz;
      body.x=car.position.x;body.y=car.position.y;body.z=car.position.z;
      body.bounds=heavy?heavyBox:lightBox;
      body.pace=continuous&&dt?Math.min(14,Math.abs(travel)/dt):0;
    }
  }
  const api={update,reset,setRider,roof,bodies,hold(){depart=clock+2.25},get platform(){return route?.platform},get train(){return route?train:null},get heavy(){return heavy},
    get stopped(){return clock<depart},get station(){return station?.name||''},
    get next(){return stop?.name||''},get line(){return route&&section(route,position).run.source.line},
    get mode(){return route?.kind},
    get paused(){return paused},set paused(v){paused=v}};
  return api;
}
