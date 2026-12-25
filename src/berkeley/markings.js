// Keep the original polyline's distances. Tessellation points, map cells
// and bends in a street are not places to stop a lane marking.
export function streetNetwork(){
  const nodes=new Map(),roads=[];
  const key=(x,z)=>Math.round(x*20)+','+Math.round(z*20);
  function add(path,w,kind,tags,bridge){
    // Vector tiles can carry a reverse one-way as signed -1 or as a
    // sign-extended uint64. Keep its direction when building traffic lanes.
    const reverse=+tags.oneway===-1||+tags.oneway>Number.MAX_SAFE_INTEGER;
    const oneway=reverse||+tags.oneway===1||tags.oneway==='yes'||
      (tags.oneway==null&&(tags.class==='motorway'||tags.junction==='roundabout'));
    const lanes=Number(tags.lanes)||0,ramp=!!+tags.ramp;
    const surface=tags.surface,loose=surface==='unpaved';
    const division=ramp||loose||w<9||lanes===1?'none':oneway?'white':w>=10?'double':'yellow';
    const drivable=/^(motorway|trunk|primary|secondary|tertiary|minor)$/.test(tags.class)&&
      !/^(footway|pedestrian|cycleway|path|steps|bridleway|living_street|busway|bus_guideway|track|service)$/.test(kind)&&
      !/^(no|private|destination)$/.test(tags.motor_vehicle||tags.vehicle||tags.access);
    const road={oneway,lanes,ramp,kind,surface,division,drivable,reverse,left:tags.driving_side==='left'};
    const points=[0],joints=[],segments=[];
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i];
      if(i)points.push(points[i-1]+Math.hypot(x-path[i-1][0],z-path[i-1][1]));
      if(bridge||ramp||w<5&&kind!=='footway'&&kind!=='pedestrian')continue;
      const id=key(x,z);
      let n=nodes.get(id);
      if(!n)nodes.set(id,n={x,z,count:0,w:0,feet:0});
      const degree=i===0||i===path.length-1?1:2;
      if(w<5)n.feet+=degree;
      else {
        n.count+=degree;
        if(w>n.w){
          const [a,b]=path[i+1]||path[i-1]||path[i];
          const l=Math.hypot(a-x,b-z)||1;
          n.w=w;n.ux=(a-x)/l;n.uz=(b-z)/l;
        }
        joints.push({n,d:points[i]});
      }
    }
    const row={road,points,segments,joints};
    if(w>=7&&!bridge)roads.push(row);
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
      for(const {n,d} of joints){
        if(n.count<3&&!(n.feet>=2&&n.count===2))continue;
        const cross=n.count===2,margin=cross?2:n.w*.5+.45;
        // Cut the affected interval on the original line, including
        // segments either side of a bend. Only the nearest piece paints.
        let nearest,limit=1.55;
        for(const s of segments){
          const delta=d-s.distance;
          if(Math.abs(delta)>margin+1.55)continue;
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

// Paint is measured in metres. The caller folds these ribbons into the
// same road patch as the asphalt, with a narrow margin for edge filtering.
export function markings(strokes,band){
  const white=1,yellow=2,amber=3;
  for(const [w,segments] of strokes){
    if(w<7)continue;
    for(const s of segments){
      const [x,z,a,b]=s,road=s.road;
      if(!road||road.surface==='unpaved')continue;
      if(s.crossing){
        const {x,z,w,ux,uz}=s.crossing,bars=Math.floor(w/.9);
        const bar=(offset,length,breadth,tint)=>{
          const u=x+uz*offset,v=z-ux*offset;
          band(u-ux*length,v-uz*length,u+ux*length,v+uz*length,
            uz*breadth,-ux*breadth,uz*breadth,-ux*breadth,tint);
        };
        for(let i=0;i<bars;i++)bar((i+.5-bars/2)*w/bars,1.55,.45,white);
        for(const side of [-1,1])bar(side*(w/2+.71),1.35,.72,amber);
      }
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
      if(road.division==='double'){
        for(const sign of [-1,1])stripe(sign*.17,yellow,.165);
      }else if(road.division==='yellow')stripe(0,yellow,.2);
      else if(road.division==='white'){
        const start=s.distance-l/2,n=Math.max(2,Math.min(4,road.lanes||Math.round(w/3.6)));
        for(let d=Math.floor(start/9)*9;d<start+l;d+=9){
          for(let i=1;i<n;i++)stripe(w*(i/n-.5),white,.155,Math.max(lo,(d-start)/l),Math.min(hi,(d+3-start)/l));
        }
      }
    }
  }
}
