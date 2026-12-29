import {shibuyaCrossings} from './shibuyaCrossings.js';
import {trafficRegion} from './trafficRegions.js';
import {stopPaint} from './roadside.js';

// Keep the original polyline's distances. Tessellation points, map cells
// and bends in a street are not places to stop a lane marking.
export function streetNetwork(frame){
  const nodes=new Map(),roads=[],regions=new Map();
  // Resolve each half-kilometre cell once during tile decode, never per car.
  function regionAt(path,country){
    const [x,z]=path[path.length>>1];
    const key=Math.floor(x/500)+','+Math.floor(z/500)+':'+(country||'');
    let region=regions.get(key);
    if(!region){
      const [lat,lon]=frame?.coords(x,z)||[];
      regions.set(key,region=trafficRegion(lat,lon,country));
    }
    return region;
  }
  const key=(x,z)=>Math.round(x*20)+','+Math.round(z*20);
  function add(path,w,kind,tags,bridge){
    // Vector tiles can carry a reverse one-way as signed -1 or as a
    // sign-extended uint64. Keep its direction when building traffic lanes.
    const layer=Number(tags.layer)||0;
    const reverse=+tags.oneway===-1||+tags.oneway>Number.MAX_SAFE_INTEGER;
    const oneway=reverse||+tags.oneway===1||/^(yes|true)$/i.test(tags.oneway)||
      (tags.oneway==null&&(tags.class==='motorway'||tags.junction==='roundabout'));
    const ramp=!!+tags.ramp,reported=Number(tags.lanes);
    const lanes=Number.isInteger(reported)&&reported>0?reported:ramp?1:0;
    const surface=tags.surface,loose=surface==='unpaved';
    const division=loose||lanes===1||w<9&&lanes<2?'none':oneway?'white':w>=10?'double':'yellow';
    const drivable=/^(motorway|trunk|primary|secondary|tertiary|minor)$/.test(tags.class)&&
      !/^(footway|pedestrian|cycleway|path|steps|bridleway|living_street|busway|bus_guideway|track|service)$/.test(kind)&&
      !/^(no|private|destination)$/.test(tags.motor_vehicle||tags.vehicle||tags.access);
    const country=tags['addr:country']||tags['ISO3166-1:alpha2']||tags.country_code||tags.country||frame?.country;
    const region=drivable&&path.length?regionAt(path,country):undefined;
    const left=tags.driving_side==='left'||(tags.driving_side!=='right'&&!!region?.left);
    const freeway=tags.class==='motorway'&&!ramp;
    const posted=String(tags.maxspeed||'').match(/^(\d{1,3})\s*(mph|km\/h)?$/i);
    const speed=posted&&+posted[1]>0?+posted[1]*(posted[2]?.toLowerCase()==='mph'?.44704:1/3.6):Infinity;
    const cruise=Math.min(speed,ramp?12:freeway?26:tags.class==='trunk'?19:w>=12?12:w>=10?9:6);
    const road={oneway,lanes,ramp,kind,surface,division,drivable,reverse,left,region,freeway,cruise,
      fast:tags.class==='motorway'||tags.class==='trunk'||ramp,
      noCycles:tags.bicycle==='no'||tags.bicycle==='private',
      noFreight:tags.hgv==='no'||tags.hgv==='private',noBus:tags.bus==='no',
      noMotorcycles:tags.motorcycle==='no'};
    const points=[0],joints=[],segments=[];
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i];
      if(i)points.push(points[i-1]+Math.hypot(x-path[i-1][0],z-path[i-1][1]));
      if(bridge||w<5&&kind!=='footway'&&kind!=='pedestrian')continue;
      const id=layer+':'+key(x,z);
      let n=nodes.get(id);
      if(!n)nodes.set(id,n={x,z,count:0,w:0,feet:0});
      const degree=i===0||i===path.length-1?1:2;
      if(w<5)n.feet+=degree;
      else {
        n.count+=degree;
        if(ramp||w>=13)n.noCrossing=true;
        if(w>n.w){
          const [a,b]=path[i+1]||path[i-1]||path[i];
          const l=Math.hypot(a-x,b-z)||1;
          n.w=w;n.ux=(a-x)/l;n.uz=(b-z)/l;
        }
        joints.push({n,d:points[i]});
      }
    }
    const row={road,points,segments,joints};
    if((w>=7||ramp)&&!bridge)roads.push(row);
    return row;
  }
  function finish(){
    for(const {segments,joints} of roads){
      // A shared bisector carries stripes cleanly around a bend, even
      // when the road on either side belongs to different terrain patches.
      for(let i=1;i<segments.length;i++){
        const a=segments[i-1],b=segments[i];
        if(!b[5])continue;
        const u=Math.hypot(a[2],a[3]),v=Math.hypot(b[2],b[3]);
        if(Math.abs(b.distance-a.distance-(u+v)*.5)>.02)continue;
        const k=1+(a[2]*b[2]+a[3]*b[3])/(u*v);
        if(k<1.55||k>1.999999)continue;
        a.into=b.outOf=[(a[3]/u+b[3]/v)/k,-(a[2]/u+b[2]/v)/k];
      }
      // Joints and samples are ordered along this path. Advance once past
      // samples outside even the widest junction (14 m across).
      let first=0;
      for(const {n,d} of joints){
        if(n.count<3&&!(!n.noCrossing&&n.feet>=2&&n.count===2))continue;
        const cross=n.count===2,margin=cross?2:n.w*.5+.45;
        // Cut the affected interval on the original line, including
        // segments either side of a bend. Only the nearest piece paints.
        let nearest,limit=1.55;
        while(first<segments.length&&segments[first].distance<d-9)first++;
        for(let i=first;i<segments.length;i++){
          const s=segments[i],delta=d-s.distance;
          if(delta < -margin-1.55)break;
          if(delta>margin+1.55)continue;
          const l=Math.hypot(s[2],s[3]);
          if(delta<0)s.start=Math.max(s.start||0,.5+(margin+delta)/l);
          else s.end=Math.min(s.end??1,.5+(delta-margin)/l);
          if(cross&&Math.abs(delta)<limit){nearest=s;limit=Math.abs(delta)}
        }
        if(nearest&&!n.marked&&n.w<=12){
          nearest.crossing=n;n.marked=true;
        }
      }
    }
  }
  return {add,finish};
}

export function roadPaint(w,r){
  if(r?.surface==='unpaved'||r?.kind==='track'&&r.surface!=='paved')return '#ad9675';
  if(w<5)return r?.kind==='cycleway'?'#848f91':r?.kind==='steps'?'#a7a4a0':'#bdbcb7';
  return w>=9?'#555b68':'#676d77';
}

const halfWalk=1.55;

// The mapped stop and crossing can share a node. Keep the line and STOP
// lettering together, upstream of the walk on this approach only.
function beforeCrossing(stop,segments){
  const {x,z,ux,uz}=stop;
  let back=0;
  for(const s of segments){
    const c=s.crossing;
    if(!c||Math.abs(c.ux*ux+c.uz*uz)<.96)continue;
    const dx=c.x-x,dz=c.z-z,along=dx*ux+dz*uz;
    const clearance=(c.crosswalk==='japan'?2:halfWalk)+1;
    if(Math.abs(along)>clearance||Math.abs(dx*uz-dz*ux)>c.w/2)continue;
    back=Math.max(back,clearance-along);
  }
  const a=x-ux*back,b=z-uz*back;
  // The word runs three metres upstream of the line. After shifting it
  // around a crosswalk require both edges to stay on the same carriageway,
  // even at a bend, a cropped tile or the end of a side street.
  for(const d of [-.22,.6,1.4,2.2,3.12]){
    const u=a-ux*d,v=b-uz*d;
    let covered=false;
    for(const s of segments){
      const [cx,cz,dx,dz,w]=s;
      if(Math.abs(cx-u)>4||Math.abs(cz-v)>4||!s.road?.drivable||s.road.ramp||
         s.deck||s[7]||s.road.surface==='unpaved')continue;
      const length=Math.hypot(dx,dz);
      if(length<.04||Math.abs(ux*dx+uz*dz)<length*.98)continue;
      const along=((u-cx)*dx+(v-cz)*dz)/length;
      if(Math.abs(along)>length/2+.3)continue;
      const lateral=Math.abs((u-cx)*dz-(v-cz)*dx)/length;
      if(lateral+stop.width/2+.19<=w/2){covered=true;break}
    }
    if(!covered)return;
  }
  return {...stop,x:a,z:b};
}

// Use the existing ground strokes as patch references. Neither traffic nor
// the sidewalk generator should see the scramble as additional roads.
export function mappedWalks(paths,frame,key,cell,roadside){
  // Furnishing is complete. Resolve the setback once per approach so the
  // car graph and every pavement patch use the same stop position.
  for(const segment of paths)if(segment.stops)for(const stop of segment.stops){
    const line=beforeCrossing(stop,paths);
    if(line)Object.assign(stop,line);
    else stop.unpainted=true;
  }
  const [cx,cz]=frame.position(...shibuyaCrossings[0].points[1]);
  const [i,j]=key.split(',').map(Number);
  if(Math.max(Math.abs(cx-(i+.5)*cell),Math.abs(cz-(j+.5)*cell))>cell/2+60)return;
  const walks=shibuyaCrossings.map(({id,points,width})=>{
    let length=0;
    const legs=[];
    for(let n=1;n<points.length;n++){
      const [x,z]=frame.position(...points[n-1]),[a,b]=frame.position(...points[n]);
      const l=Math.hypot(a-x,b-z);
      if(l<.01)continue;
      legs.push({x,z,u:(a-x)/l,v:(b-z)/l,start:length,l});
      length+=l;
    }
    return {id,legs,length,width};
  });
  function near({x,z},walk,r){
    return walk.legs.some(a=>{
      const dx=x-a.x,dz=z-a.z,t=Math.max(0,Math.min(a.l,dx*a.u+dz*a.v));
      return (dx-t*a.u)**2+(dz-t*a.v)**2<=r*r;
    });
  }
  // A more specific negative node on a way overrides the bundled extract.
  for(let a=Math.floor((cx-50)/cell);a<=Math.floor((cx+50)/cell);a++)
  for(let b=Math.floor((cz-50)/cell);b<=Math.floor((cz+50)/cell);b++){
    for(const p of roadside.get(a+','+b)?.points||[]){
      if(p.noCrossing||p.paint===false)for(const walk of walks)if(near(p,walk,1.5))walk.skip=true;
    }
  }
  for(let n=0;n<paths.length;n++){
    const s=paths[n];
    if(s.deck||s[7]||Math.abs(s[0]-cx)>60||Math.abs(s[1]-cz)>60)continue;
    const local=Object.assign(s.slice(),s,{walks});
    const c=s.crossing;
    if(c&&walks.some(w=>near(c,w,w.width/2+1.5)))local.crossing={...c,paint:false};
    paths[n]=local;
  }
}

// Carry one stripe pitch across all vertices, including joined OSM ways.
// Follow the centreline but keep every bar parallel to the same normal.
function walkPaint({legs,length,width,skip},band){
  if(skip||!legs.length)return;
  const first=legs[0],last=legs[legs.length-1];
  const dx=last.x+last.l*last.u-first.x,dz=last.z+last.l*last.v-first.z;
  const span=Math.hypot(dx,dz);
  if(span<1)return;
  const u=dx/span,v=dz/span,a=v*width/2,b=-u*width/2;
  const count=Math.max(1,Math.round(length/.8)),pitch=length/count;
  let j=0;
  for(let i=0;i<count;i++){
    const d=(i+.5)*pitch;
    while(j+1<legs.length&&legs[j+1].start<=d)j++;
    const leg=legs[j],x=leg.x+(d-leg.start)*leg.u,z=leg.z+(d-leg.start)*leg.v;
    band(x-a,z-b,x+a,z+b,-u*.4,-v*.4,-u*.4,-v*.4,1);
  }
}

function crosswalk({x,z,w,ux,uz,markings,paint,tactile,crosswalk:pattern},band){
  const white=1,amber=3;
  function bar(offset,length,breadth,tint,along=0){
    const u=x+uz*offset+ux*along,v=z-ux*offset+uz*along;
    band(u-ux*length,v-uz*length,u+ux*length,v+uz*length,
      uz*breadth,-ux*breadth,uz*breadth,-ux*breadth,tint);
  }
  // A footpath intersection alone says nothing about detectable warnings.
  if(tactile===true){
    bar(-w/2-.38,1.2,.61,amber);
    bar(w/2+.38,1.2,.61,amber);
  }
  if(paint===false||markings==='no')return;
  // Compound OSM markings describe the border and interior separately.
  const styles=markings?.split(';');
  const lines=styles?.includes('lines')||styles?.includes('ladder');
  const split=styles?.includes('zebra:double');
  if(lines){
    const span=w/2-.25;
    for(const side of [-1,1]){
      const u=x+ux*side*(halfWalk-.12),v=z+uz*side*(halfWalk-.12);
      band(u-uz*span,v+ux*span,u+uz*span,v-ux*span,
        -ux*.24,-uz*.24,-ux*.24,-uz*.24,white);
    }
  }
  // A surface change alone is not white paint. Preserve any border above.
  if(styles&&!split&&!styles.includes('zebra')&&!styles.includes('ladder')&&!styles.includes('yes'))return;
  const japan=pattern==='japan'&&!lines&&!split;
  const bars=japan?Math.round(w/.8):Math.floor(w/.9),extent=japan?2:lines?halfWalk-.24:halfWalk;
  for(let i=0;i<bars;i++){
    const offset=(i+.5-bars/2)*w/bars;
    if(split){
      // Triple-four: two aligned rows with a clear middle third.
      bar(offset,extent/3,.45,white,-2*extent/3);
      bar(offset,extent/3,.45,white,2*extent/3);
    }else bar(offset,extent,japan ? .4 : .45,white);
  }
}

// Paint is measured in metres. The caller folds these ribbons into the
// same road patch as the asphalt, with a narrow margin for edge filtering.
export function markings(strokes,band){
  const white=1,yellow=2;
  let paintedWalks=false;
  for(const [w,segments] of strokes){
    for(const s of segments){
      // Cell boundaries and 120 m pavement patches need not coincide.
      // Each patch clips the full paths once, even with several source cells.
      if(!paintedWalks&&s.walks){
        for(const walk of s.walks)walkPaint(walk,band);
        paintedWalks=true;
      }
      if(w<5)continue;
      const [x,z,a,b]=s,road=s.road;
      if(!road||s.deck||w<7&&!road.ramp||road.surface==='unpaved')continue;
      if(s.stops)for(const stop of s.stops){
        if(!stop.unpainted)stopPaint(stop,band);
      }
      if(s.crossing)crosswalk(s.crossing,band);
      const lo=s.start||0,hi=s.end??1;
      if(hi<=lo)continue;
      const l=Math.hypot(a,b),nx=b/l,nz=-a/l;
      const ax=s.outOf?.[0]??nx,az=s.outOf?.[1]??nz;
      const bx=s.into?.[0]??nx,bz=s.into?.[1]??nz;
      function stripe(d,color,width,from=lo,to=hi){
        if(to<=from)return;
        const u=ax+(bx-ax)*from,v=az+(bz-az)*from;
        const r=ax+(bx-ax)*to,t=az+(bz-az)*to;
        band(x+a*(from-.5)+d*u,z+b*(from-.5)+d*v,
          x+a*(to-.5)+d*r,z+b*(to-.5)+d*t,
          u*width,v*width,r*width,t*width,color);
      }
      if(w>7||road.ramp)for(const sign of [-1,1])stripe(sign*(w/2-.32),white,.16);
      const center=road.region?.whiteCenter?white:yellow;
      if(road.division==='double'){
        for(const sign of [-1,1])stripe(sign*.17,center,.165);
      }else if(road.division==='yellow')stripe(0,center,.2);
      // Keep each direction's lanes on its side of the centreline. An
      // odd two-way count alone doesn't tell us which side gets the extra.
      const oneWay=road.division==='white';
      const count=oneWay?road.lanes||Math.round(w/3.6):road.lanes;
      const n=Math.min(Math.floor(w/2.65),count);
      if(!oneWay&&(road.division==='none'||count%2||n%2||n<4))continue;
      const start=s.distance-l/2;
      for(let d=Math.floor(start/9)*9;d<start+l;d+=9){
        const from=Math.max(lo,(d-start)/l),to=Math.min(hi,(d+3-start)/l);
        if(to<=from)continue;
        for(let i=1;i<n;i++){
          if(!oneWay&&i===n/2)continue;
          stripe(w*(i/n-.5),white,.155,from,to);
        }
      }
    }
  }
}
