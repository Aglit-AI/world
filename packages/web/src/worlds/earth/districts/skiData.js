// © OpenStreetMap contributors via OpenSkiMap, ODbL 1.0.
// See assets/ski/README.md for source, units, licence and simplification.
let directory;
const pages=new Map();
async function read(file,compressed=false){
  const response=await fetch(new URL('../../../../assets/ski/'+file,import.meta.url),{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('Ski data unavailable');
  return compressed?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json():response.json();
}
export async function skiCells(lat,lon){
  directory??=read('ski-index.json').catch(e=>{directory=null;throw e});
  const index=await directory,keys=[],dx=.14/Math.max(.3,Math.cos(lat*Math.PI/180));
  for(let y=Math.floor(lat-.14);y<=Math.floor(lat+.14);y++)
    for(let x=Math.floor(lon-dx);x<=Math.floor(lon+dx);x++){
      const key=360*y+((x+540)%360-180);
      if(key in index)keys.push(key);
    }
  return Promise.all(keys.map(async key=>{
    const id=index[key];
    if(!pages.has(id)){
      if(pages.size>=6)pages.delete(pages.keys().next().value);
      pages.set(id,read('slopes-'+id+'.bin',true).catch(e=>{pages.delete(id);throw e}));
    }
    return (await pages.get(id))[key];
  }));
}
export function route(frame,path){
  const pts=[];
  for(const [lon,lat] of path){
    const [x,z]=frame.position(lat/1e5,lon/1e5),last=pts.at(-1);
    const gap=last?Math.hypot(x-last.x,z-last.z):0;
    if(!last||gap>.25)pts.push({x,z,s:last?last.s+gap:0});
  }
  if(pts.length<2)return;
  const length=pts.at(-1).s;
  function at(s,offset=0){
    let j=1;
    while(j<pts.length-1&&pts[j].s<s)j++;
    const a=pts[j-1],b=pts[j],d=b.s-a.s,dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
    const u=Math.min(length,Math.max(0,s))-a.s;
    return {x:a.x+u*dx+offset*dz,z:a.z+u*dz-offset*dx,yaw:Math.atan2(dx,dz)};
  }
  function nearest(x,z){
    let dist=Infinity,s=0;
    for(let j=1;j<pts.length;j++){
      const a=pts[j-1],b=pts[j],dx=b.x-a.x,dz=b.z-a.z;
      const k=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
      const d=(a.x+k*dx-x)**2+(a.z+k*dz-z)**2;
      if(d<dist){dist=d;s=a.s+(b.s-a.s)*k}
    }
    return {dist:Math.sqrt(dist),s};
  }
  return {at,nearest,length,pts};
}

// Spatially index only the local corridor. Do not scan the resort per vertex.
export function trailMask(lines){
  const buckets=new Map();
  for(const {pts,width} of lines)for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z;
    const segment={a,dx,dz,inv:1/(dx*dx+dz*dz),r:width*width};
    for(let u=Math.floor((Math.min(a.x,b.x)-width)/32);u<=Math.floor((Math.max(a.x,b.x)+width)/32);u++)
    for(let v=Math.floor((Math.min(a.z,b.z)-width)/32);v<=Math.floor((Math.max(a.z,b.z)+width)/32);v++){
      const k=u*65536+v;
      if(!buckets.has(k))buckets.set(k,[]);
      buckets.get(k).push(segment);
    }
  }
  return (x,z)=>{
    const rows=buckets.get(Math.floor(x/32)*65536+Math.floor(z/32));
    if(!rows)return false;
    for(const {a,dx,dz,inv,r} of rows){
      const u=x-a.x,v=z-a.z,t=Math.max(0,Math.min(1,(u*dx+v*dz)*inv));
      if((u-t*dx)**2+(v-t*dz)**2<r)return true;
    }
    return false;
  };
}
