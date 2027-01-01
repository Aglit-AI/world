import {trafficRegion} from './traffic/trafficRegions.js';
import {streetTags,regionalStreet} from './streetRegions.js';
import {nameSignalPosts} from '../../../berkeley/streetNames.js';

// Only consume attributed street features. The renderer gets small, metric
// records, never raw tags or map responses. Reuse the nearby building query.
export const roadQuery='(node[highway~"^(bus_stop|crossing|stop|traffic_signals|street_lamp)$"];'+
  'node[public_transport=platform][bus=yes];node[amenity~"^(parking|parking_entrance)$"];);out body 220;'+
  'way[amenity=parking_space];out geom 72;';
const cellKey=(x,z)=>Math.floor(x/128)+','+Math.floor(z/128);

export function roadPoint(t,x,z){
  if(t.access==='private'||t.access==='no'||t.indoor==='yes'||t.location==='underground'||
     t.tunnel==='yes'||t.bridge==='yes'||t.layer&&+t.layer!==0||t.level&&+t.level!==0)return;
  if(t.amenity==='parking'||t.amenity==='parking_entrance')return {type:'parking',x,z};
  if(t.highway==='bus_stop'||t.public_transport==='platform'&&t.bus==='yes'){
    const refs=String(t.route_ref||'').slice(0,320).split(/[;,]/).map(s=>s.trim()).filter(s=>s&&s.length<=24);
    return {type:'bus',x,z,routes:[...new Set(refs)].slice(0,24)};
  }
  if(t.highway==='street_lamp')return {type:'lamp',x,z,...streetTags(t)};
  if(t.highway==='stop'){
    const d=t.direction||t['traffic_sign:direction'];
    return {type:'stop',x,z,...streetTags(t),all:t.stop==='all',both:d==='both',dir:d==='forward'?1:d==='backward'?-1:0};
  }
  const crossing=t.crossing!=='no'&&(t.highway==='crossing'||t.highway==='traffic_signals'&&(!!t.crossing||t['crossing:signals']==='yes'));
  if(t.highway==='crossing'&&!crossing)return {type:'walk',x,z,noCrossing:true,...streetTags(t)};
  const signal=t.highway==='traffic_signals'||t.crossing==='traffic_signals'||t['crossing:signals']==='yes';
  if(crossing||signal)return {type:signal?'light':'walk',x,z,crossing,...streetTags(t),
    noCrossing:t.crossing==='no',pedestrian:crossing&&signal&&t['crossing:signals']!=='no',
    markings:t['crossing:markings'],tactile:t.tactile_paving==='yes',
    paint:t.crossing!=='no'&&t.crossing!=='unmarked'&&t['crossing:markings']!=='no'};
}

// Retain two query windows at most. A block reuses its previous array
// when the map evidence stayed the same, including overlapping queries.
export function roadIndex(){
  const cells=new Map();
  let recent=new Map();
  function reset(){cells.clear();recent.clear()}
  function replace(rows,frame,x,z){
    const fresh=new Map(),bins=new Map();
    for(const row of rows){
      const t=row?.tags;
      if(!t||!Number.isFinite(row.id))continue;
      let p;
      if(row.type==='node'&&Number.isFinite(row.lat)&&Number.isFinite(row.lon)){
        p=roadPoint(t,...frame.position(row.lat,row.lon));
      }else if(row.type==='way'&&t.amenity==='parking_space'&&row.geometry?.length===5&&
          roadPoint({...t,amenity:'parking'},0,0)){
        const loop=row.geometry;
        if(!loop.every(q=>Number.isFinite(q?.lat)&&Number.isFinite(q.lon))||
           loop[0].lat!==loop[4].lat||loop[0].lon!==loop[4].lon)continue;
        const ring=loop.slice(0,4).map(q=>frame.position(q.lat,q.lon));
        if(!ring.every(([u,v],i)=>{
          const [a,b]=ring[(i+1)%4],d=Math.hypot(a-u,b-v);
          return d>=1.3&&d<=9;
        }))continue;
        p={type:'bay',x:(ring[0][0]+ring[2][0])/2,z:(ring[0][1]+ring[2][1])/2,ring};
      }
      if(p&&Math.hypot(x-p.x,z-p.z)<450)fresh.set(row.type+row.id,p);
      if(fresh.size>=292)break;
    }
    const previous=recent;
    recent=new Map(fresh);
    for(const [id,p] of previous)if(!fresh.has(id)&&Math.hypot(x-p.x,z-p.z)<480)fresh.set(id,p);
    // Resolve all-way junctions before splitting the query into 128 m cells.
    // On a T the central 'both' node is evidence for the three incoming
    // arms, never a fourth arm on the opposite sidewalk.
    const controls=[...fresh.values()].filter(p=>p.type==='stop'||p.type==='light');
    const centers=controls.filter(p=>p.type==='stop'&&p.all&&p.both);
    const arms=[],duplicates=new Set();
    for(const p of controls){
      if(p.type!=='stop'||p.both)continue;
      let nearest,limit=22;
      if(p.all)for(const q of centers){
        const d=Math.hypot(q.x-p.x,q.z-p.z);
        if(d>1.25&&d<limit){nearest=q;limit=d}
      }
      if(nearest){
        const ux=(nearest.x-p.x)/limit,uz=(nearest.z-p.z)/limit;
        if(arms.some(q=>q.nearest===nearest&&ux*q.ux+uz*q.uz>.94)){duplicates.add(p);continue}
        arms.push({ux,uz,nearest});
      }
      p.junction=nearest?{x:nearest.x,z:nearest.z}:null;
    }
    // Explicit crossing evidence wins over a coincident intersection node.
    for(const p of [...fresh.values()].sort((a,b)=>Number(!!b.pedestrian)-Number(!!a.pedestrian))){
      if(duplicates.has(p))continue;
      const k=cellKey(p.x,p.z);
      if(!bins.has(k))bins.set(k,[]);
      const list=bins.get(k);
      if(list.length<56&&!list.some(q=>q.type===p.type&&Math.hypot(p.x-q.x,p.z-q.z)<(p.type==='bay'?1:1.6)))list.push(p);
    }
    for(const [k,points] of bins){
      const fingerprint=JSON.stringify(points);
      if(cells.get(k)?.fingerprint!==fingerprint)cells.set(k,{points,fingerprint});
    }
    for(const k of cells.keys())if(!bins.has(k))cells.delete(k);
  }
  return {reset,replace,get:k=>cells.get(k)};
}

// Points on a driving lane must be projected onto an actual ground street.
// Keep all changes to a block's own draw list, never the shared tile or car graph.
export function furnish(paths,sites,parts,mapped,houses,inside,clear,frame){
  const points=mapped?.points.slice()||[];
  for(const part of parts)for(const p of part.roadside||[]){
    if(points.length<64&&!points.some(q=>q.type===p.type&&Math.hypot(p.x-q.x,p.z-q.z)<5))points.push(p);
  }
  if(!points.length&&!paths.some(s=>s.streetCorners))return;
  const streets=[];
  for(let i=0;i<paths.length;i++){
    const s=paths[i];
    if(!s[7]&&!s.deck&&s.road?.drivable&&!s.road.ramp&&s[4]>=7&&s[4]<=12&&s.road.surface!=='unpaved')streets.push(i);
  }
  const posts=[],companions=[];
  const priority=p=>p.pedestrian?0:p.type==='light'?1:p.type==='stop'&&p.dir?2:3;
  points.sort((a,b)=>priority(a)-priority(b));
  const blocked=(x,z)=>houses.some(h=>!h.lift&&h.rim?.length&&inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r)));
  // An approach gets one vehicle head. A crossing at its stop line takes
  // precedence over the less specific signal at the centre of the junction.
  function light(p,x,z,ux,uz,w,hand,jx,jz,back,walkOnly=false){
    if(!walkOnly&&posts.some(q=>q.type==='light'&&ux*q.ux+uz*q.uz>.85&&
      (q.junctionX-jx)**2+(q.junctionZ-jz)**2<36))return;
    const offset=hand*(w/2+.88);
    // Footways through the mapped node are also routes in the clearance
    // index. Step upstream along the curb, never onto the crossing.
    for(const extra of [0,1.2,2.4,3.6]){
      const a=x-uz*offset-ux*(back+extra),b=z+ux*offset-uz*(back+extra);
      if(posts.some(q=>(a-q.x)**2+(b-q.z)**2<1.35**2)||blocked(a,b)||(clear&&!clear(a,b,.29)))continue;
      const stop=Math.max(back+1,p.crossing?2.55:0);
      const post={kind:'monument',type:walkOnly?'pedestrian':'light',x:a,z:b,ux,uz,draw:drawPost,
        crossing:p.pedestrian,country:p.country,streetStyle:p.streetStyle,stopX:x-ux*stop,stopZ:z-uz*stop,
        junctionX:jx,junctionZ:jz};
      posts.push(post);sites.push(post);
      return;
    }
  }
  for(const point of points){
    const p=point.type==='lamp'||point.type==='light'||point.type==='walk'?
      {...point,...regionalStreet(point,frame)}:point;
    if(p.type==='lamp'){if(!blocked(p.x,p.z))sites.push({...p,kind:'lamp'});continue}
    if(p.type==='bay'){
      if(!blocked(p.x,p.z))sites.push({...p,kind:'monument',draw:drawBay});
      continue;
    }
    const service=p.type==='bus'||p.type==='parking';
    let best,dist=service?17:3.9;
    for(const i of streets){
      const s=paths[i],[a,b,dx,dz,w]=s,l=Math.hypot(dx,dz);
      if(l<.04)continue;
      const u=dx/l,v=dz/l,t=Math.max(-l/2,Math.min(l/2,(p.x-a)*u+(p.z-b)*v));
      const x=a+u*t,z=b+v*t,d=Math.hypot(p.x-x,p.z-z);
      if(d>=dist)continue;
      dist=d;best={i,u,v,x,z,w};
    }
    if(!best)continue;
    const {i,u,v,x,z,w}=best;
    const s=paths[i],lane=s.road;
    if(p.crossing||p.noCrossing){
      // Explicit unmarked crossings suppress the junction heuristic.
      for(const m of streets){
        const b=paths[m],c=b.crossing;
        if(c&&Math.hypot(c.x-x,c.z-z)<3.8)paths[m]=Object.assign(b.slice(),b,{crossing:null});
      }
      if(p.crossing&&(p.paint||p.tactile))paths[i]=Object.assign(paths[i].slice(),paths[i],{crossing:{x,z,w,ux:u,uz:v,paint:p.paint,tactile:p.tactile,markings:p.markings,crosswalk:p.streetStyle?.crosswalk}});
      if(p.type==='walk')continue;
    }
    const side=(p.z-z)*u-(p.x-x)*v;
    // A missing adjoining segment must not drag a stop or parking marker
    // along the road to the last visible endpoint.
    if(service&&Math.abs((p.x-x)*u+(p.z-z)*v)>2)continue;
    // A stop node on a two-way road normally precedes the intersection.
    // Infer its approach from the nearest transverse road, never tile order.
    let gap=Infinity,approach=0,width=0;
    if(!service)for(const m of streets){
      const [a,b,dx,dz,span]=paths[m],det=u*dz-v*dx;
      if(Math.abs(det)<.52*Math.hypot(dx,dz))continue;
      const along=((a-x)*dz-(b-z)*dx)/det;
      const t=((a-x)*v-(b-z)*u)/det;
      if(Math.abs(t)>.56||Math.abs(along)>20||Math.abs(along)>=gap)continue;
      gap=Math.abs(along);approach=Math.sign(along);width=span;
    }
    const hand=lane.left?-1:1;
    const direction=lane.oneway?(lane.reverse?-1:1):gap>1.25&&approach?approach:side<0?-hand:hand;
    if(p.type==='light'){
      const along=Number.isFinite(gap)?approach*gap:0,jx=x+u*along,jz=z+v*along;
      if(gap<1.25&&!p.crossing){
        // A central node can coincide with several roads. Only segments
        // extending upstream and carrying inbound traffic supply an approach.
        for(const m of streets){
          const seg=paths[m],[cx,cz,dx,dz,span]=seg,len=Math.hypot(dx,dz);
          if(len<.04||Math.hypot(cx-jx,cz-jz)>4)continue;
          const du=dx/len,dv=dz/len,dist=(jx-cx)*du+(jz-cz)*dv;
          if(Math.abs(dist)>len/2+1.25||Math.abs((jx-cx)*dv-(jz-cz)*du)>1.25)continue;
          const road=seg.road;
          for(const dir of road.oneway?[road.reverse?-1:1]:[1,-1]){
            if(dist*dir+len/2<.5)continue;
            const cross=Math.abs(du*u+dv*v)<.7?w:width;
            light(p,jx,jz,du*dir,dv*dir,span,road.left?-1:1,jx,jz,cross/2+1.1);
          }
        }
      }else{
        const both=!lane.oneway&&(gap<1.25||!Number.isFinite(gap)&&p.crossing);
        const back=Math.max(p.crossing?2:0,width/2+1.1-gap);
        // On a one-way exit the walk still has two faces, but its vehicle
        // stop belongs to the incoming arm, never beyond the intersection.
        if(lane.oneway&&p.crossing&&gap>1.25&&approach===-direction){
          if(p.pedestrian)for(const side of [-1,1])companions.push([p,x,z,u*approach,v*approach,w,side,jx,jz,back]);
        }else{
          for(const dir of both?[1,-1]:[direction])light(p,x,z,u*dir,v*dir,w,hand,jx,jz,back);
          if(p.pedestrian&&!both)companions.push([p,x,z,u*direction,v*direction,w,-hand,jx,jz,back]);
        }
      }
      continue;
    }
    if(p.type==='stop'){
      // stop=all is the junction rule, not two sign faces per node. A
      // central node has no individual approach. Never choose one by tile order.
      if(p.both||gap<1.25||Math.abs((p.x-x)*u+(p.z-z)*v)>1.6)continue;
      // A tile can stitch ways in reversed order. Prefer a measured inbound
      // bearing to way-relative tags when the junction is known.
      const toward=p.junction?(p.junction.x-x)*u+(p.junction.z-z)*v:approach*gap;
      const bearing=Number.isFinite(toward)&&Math.abs(toward)>1.25?Math.sign(toward):0;
      const dir=lane.oneway?(lane.reverse?-1:1):bearing||p.dir;
      if(!dir||lane.oneway&&bearing&&dir!==bearing)continue;
      const ux=u*dir,uz=v*dir;
      const run=bearing?Math.abs(toward):0;
      const jx=x+ux*run,jz=z+uz*run;
      // A coincident signal takes precedence even if it had no room for
      // its own pole. Adjacent observations of a single arm share one post.
      if(points.some(q=>q.type==='light'&&((q.x-jx)**2+(q.z-jz)**2<9||
         (q.x-x)**2+(q.z-z)**2<16)))continue;
      if(posts.some(q=>(q.type==='stop'||q.type==='light')&&q.ux*ux+q.uz*uz>.88&&
         ((q.junctionX-jx)**2+(q.junctionZ-jz)**2<36||
          Math.abs((x-q.x)*uz-(z-q.z)*ux-hand*(w/2+.88))<1.7&&
          Math.abs((x-q.x)*ux+(z-q.z)*uz)<9)))continue;
      const offset=hand*(w/2+.88),back=bearing?Math.max(0,width/2+1.1-run):0;
      for(const extra of [0,1.2,2.4]){
        const a=x-uz*offset-ux*(back+extra),b=z+ux*offset-uz*(back+extra);
        if(posts.some(q=>(a-q.x)**2+(b-q.z)**2<1.35**2)||blocked(a,b)||(clear&&!clear(a,b,.29)))continue;
        const word=p.country?trafficRegion(...frame.coords(x,z),p.country).stop:lane.region?.stop||'STOP';
        const original=paths[i],d=lane.oneway?0:hand*w*.25;
        const stop={x:x-uz*d-ux*back,z:z+ux*d-uz*back,ux,uz,word,width:(lane.oneway?w:w*.5)-.8};
        const post={kind:'monument',type:'stop',x:a,z:b,ux,uz,draw:drawPost,junctionX:jx,junctionZ:jz,line:stop};
        posts.push(post);sites.push(post);
        paths[i]=Object.assign(original.slice(),original,{stops:[...original.stops||[],stop]});
        break;
      }
      continue;
    }
    if(!service)continue;
    const ux=u*direction,uz=v*direction;
    const offset=(side<0?-1:1)*direction*Math.max(w/2+.75,Math.abs(side));
    const a=x-uz*offset,b=z+ux*offset;
    if(posts.some(q=>Math.hypot(a-q.x,b-q.z)<1.35)||blocked(a,b)||(clear&&!clear(a,b,.29)))continue;
    const post={kind:'monument',type:p.type,x:a,z:b,ux,uz,draw:drawPost};
    if(p.type==='bus')Object.assign(post,{stopX:p.x,stopZ:p.z,routes:p.routes});
    posts.push(post);sites.push(post);
  }
  // Far curb faces pedestrians only. Give vehicle posts first choice of space.
  for(const args of companions)light(...args,true);
  // At an unsigned urban junction try one clear corner. Only a name
  // blade may be inferred. Never infer stop controls or right of way.
  for(const i of streets)for(const j of paths[i].streetCorners||[]){
    if(j.w>12||posts.some(p=>Math.hypot(p.junctionX-j.x,p.junctionZ-j.z)<5))continue;
    const [,,dx,dz]=paths[i],len=Math.hypot(dx,dz);
    if(!len)continue;
    const ux=dx/len,uz=dz/len,offset=j.w/2+1;
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
      const x=j.x+(a*ux-b*uz)*offset,z=j.z+(a*uz+b*ux)*offset;
      if(blocked(x,z)||clear&&!clear(x,z,.3)||posts.some(q=>Math.hypot(x-q.x,z-q.z)<1.8))continue;
      const p={kind:'monument',type:'streetName',inferred:true,x,z,ux:a*ux,uz:a*uz,
        junctionX:j.x,junctionZ:j.z,draw:drawPost};
      nameSignalPosts([p],paths,streets,parts);
      if(p.streetNames?.length!==2)continue;
      posts.push(p);sites.push(p);break;
    }
  }
  nameSignalPosts(posts.filter(p=>!p.inferred),paths,streets,parts);
}

// Stroke paths on an 8 by 8 grid, top left origin. Keep these in the
// street mesh so the sign and its road lettering need no separate textures.
const glyphs={
  S:'80100103147485877808',T:'0080 4048',O:'107081877818070110',P:'080070817404',
  A:'084088 2464',L:'000888',R:'080070817404 4488',E:'80000888 0474',
  Ê:'80000888 0474',止:'0888 2328 4048 4383',ま:'1282 1474 50572817163778',
  れ:'033207 2028 07244362737888'
};
function letters(word,stroke){
  for(let i=0;i<word.length;i++){
    const x=i-word.length*.5+.13;
    for(const path of glyphs[word[i]].split(' '))for(let j=2;j<path.length;j+=2){
      stroke(x+path[j-2]*.0925,1-path[j-1]/8,x+path[j]*.0925,1-path[j+1]/8);
    }
    if(word[i]==='Ê'){
      stroke(x,1.16,x+.37,1.38);stroke(x+.37,1.38,x+.74,1.16);
    }
  }
}
export function stopPaint({x,z,ux,uz,width,word='STOP'},band){
  function paint(a,b,c,d,size){
    const u=x-uz*a+ux*b,v=z+ux*a+uz*b,r=x-uz*c+ux*d,t=z+ux*c+uz*d;
    const len=Math.hypot(r-u,t-v),dx=(r-u)/len,dz=(t-v)/len;
    band(u-dx*.045,v-dz*.045,r+dx*.045,t+dz*.045,dz*size,-dx*size,dz*size,-dx*size,1);
  }
  paint(-width*.5,0,width*.5,0,.36);
  if(word==='止まれ'){
    // Japanese approach lettering reads along the lane from the driver.
    for(let i=0;i<3;i++)letters(word[i],(a,b,c,d)=>{
      const start=-2.94+i*.88;
      paint(a*1.22,start+b*.72,c*1.22,start+d*.72,.066);
    });
    return;
  }
  const scale=Math.min(.67,width*.84/word.length);
  letters(word,(a,b,c,d)=>paint(a*scale,b*1.66-2.95,c*scale,d*1.66-2.95,.115));
}

function drawBay({ring},ground,{quad}){
  for(let i=0;i<4;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%4],dx=a-x,dz=b-z,L=Math.hypot(dx,dz);
    const at=(t,r)=>{
      const u=x+dx*t-dz*r/L,v=z+dz*t+dx*r/L;
      return [u,ground(u,v)+.112,v];
    };
    const count=Math.ceil(L/1.25);
    for(let j=0;j<count;j++)quad(at(j/count,-.05),at(j/count,.05),at((j+1)/count,.05),at((j+1)/count,-.05),'#f4edd5');
  }
}
export function drawPost({x,z,ux,uz,type,crossing,streetStyle,line,streetNames},ground,{box,tri,quad}){
  const y=ground(x,z);
  if(!Number.isFinite(y))return;
  const paper='#fcf6e3',metal=streetStyle?.pole||'#566775',ink='#203548',blue='#2358a3';
  // +X is the approaching driver's right, +Z faces back up the road.
  const at=(u,h,v)=>[x-u*uz-ux*v,y+h,z+u*ux-uz*v];
  const bar=(u,h,v,w,H,d,color)=>box(...at(u,h,v),w,H,d,Math.atan2(-ux,-uz),color);
  function disc(h,v,r,color,n=12,u=0){
    const point=i=>at(u+Math.cos((i+.5)*Math.PI*2/n)*r,h+Math.sin((i+.5)*Math.PI*2/n)*r,v);
    for(let i=0;i<n;i++)tri(at(u,h,v),point(i),point(i+1),color);
  }
  const horizontal=streetStyle?.signalLayout==='horizontal';
  const top=type==='light'?(horizontal?4.22:3.9):2.34;
  const pole=(type==='stop'||type==='streetName')&&streetNames?.length?2.77:top;
  bar(0,pole*.5,0,.09,pole+.1,.09,metal);
  bar(0,.24,0,.17,.4,.17,ink);
  if(crossing)bar(0,2.42,0,.22,.8,.8,ink);
  if(type==='pedestrian'||type==='streetName')return;
  if(type==='light'){
    if(horizontal)bar(0,4.22,0,1.47,.58,.38,ink);
    else bar(0,3.78,0,.58,1.47,.38,ink);
    for(const [i,color] of ['#542e31','#584520','#23473d'].entries()){
      const h=horizontal?4.22:4.22-i*.44,u=horizontal?(1-i)*.44:0;
      disc(h,.21,.161,color,12,u);bar(u,h+.18,.31,.38,.045,.29,ink);
    }
  }else if(type==='stop'){
    // The shared material is double-sided. Close the plate with a
    // separate galvanized rear face and edge, ahead of the mounting pole.
    const word=line?.word||'STOP',jp=word==='止まれ';
    const n=jp?3:8,r=jp?.61:.48;
    const rim=(i,v)=>at(r*Math.cos((i+.5)*2*Math.PI/n),top+r*Math.sin((i+.5)*2*Math.PI/n),v);
    for(let i=0;i<n;i++){
      tri(at(0,top,.046),rim(i+1,.046),rim(i,.046),'#919da1');
      quad(rim(i,.046),rim(i+1,.046),rim(i+1,.059),rim(i,.059),'#bac3c4');
    }
    disc(top,.059,r,'#a6342c',n);disc(top,.068,r-.02,paper,n);disc(top,.079,r-(jp?.085:.056),'#c83d33',n);
    function label(text,width,height,center,weight){
      const scale=width/text.length;
      letters(text,(a,b,c,d)=>{
        const x=a*scale,y=top+center+(b-.5)*height;
        const u=c*scale,v=top+center+(d-.5)*height;
        const k=weight/(Math.hypot(u-x,v-y)||1),dx=(u-x)*k,dy=(v-y)*k;
        quad(at(x-dx+dy,y-dy-dx,.09),at(u+dx+dy,v+dy-dx,.09),
          at(u+dx-dy,v+dy+dx,.09),at(x-dx-dy,y-dy+dx,.09),paper);
      });
    }
    if(jp){
      label(word,.55,.133,.116,.009);
      label('STOP',.364,.09,-.049,.008);
    }else label(word,.68,word==='ARRÊT'?.148:.185,0,.015);
  }else{
    bar(0,top,0,.68,.86,.14,blue);
    if(type==='parking'){
      bar(-.13,top,.09,.093,.54,.045,paper);
      for(const h of [.22,0])bar(0,top+h,.09,.31,.085,.045,paper);
      bar(.13,top+.11,.09,.085,.23,.045,paper);
    }else{
      bar(0,top,.087,.46,.48,.04,paper);
      bar(0,top+.05,.112,.36,.19,.033,blue);
      for(const a of [-.14,.14]){
        bar(a,top-.14,.119,.069,.063,.035,blue);
        bar(a,top-.25,.126,.081,.09,.032,paper);
      }
      bar(0,top-.82,0,.43,.58,.07,paper);
      for(let i=0;i<4;i++)bar(0,top-.66-i*.104,.048,.29,.03,.036,blue);
    }
  }
}
