// All coordinates are in the survey's local metre frame. Render and climb
// the same triangles, including lower wings around an elevated central hall.
const cache=new WeakMap();
function median(values){
  values.sort((a,b)=>a-b);
  const m=values.length>>1;
  return (values[m]+values[(values.length-1)>>1])*.5;
}

export function surveyRoof(b){
  if(cache.has(b))return cache.get(b);
  const {points:q,faces,spacing=2}=b;
  const count=q.length/3,neighbors=Array.from({length:count},()=>[]);
  const reach2=(spacing*1.85)**2;
  function link(i,j){
    // Long triangulation edges can connect different wings of a courtyard.
    const dx=q[i*3]-q[j*3],dz=q[i*3+2]-q[j*3+2];
    if(dx*dx+dz*dz>reach2||neighbors[i].includes(j))return;
    neighbors[i].push(j);neighbors[j].push(i);
  }
  for(let k=0;k<faces.length;k+=3){
    const i=faces[k],j=faces[k+1],l=faces[k+2];
    link(i,j);link(j,l);link(l,i);
  }
  // A return can be a tree, chimney, or the bottom of a skylight.
  // Fit broad roof planes to robust elevations instead of drawing every return.
  const vertices=neighbors.map((adj,i)=>[q[i*3],q[i*3+1],q[i*3+2]]);
  const border=b.segments.reduce((a,n)=>a+n,0);
  const ys=vertices.map(p=>p[1]).sort((a,b)=>a-b);
  const quantile=k=>ys[Math.floor((ys.length-1)*k)];
  const mid=quantile(.5),upper=quantile(.92),lower=quantile(.12);
  const style=b.styleInfo?.type;
  const terrace=style==='terrace'||mid-lower>5&&mid-b.eave>3;
  const pitched=!terrace&&upper-b.eave>1.35&&['clay','classical','victorian'].includes(style);
  if(b.name==='C V Starr East Asian Library'){
    // Keep the sampled central rise and the lower edges on all four sides.
    // The generic median deck loses this rise on a modern roof.
  }else if(b.profile){
    // The survey already fits an apex to this tower.
  }else if(pitched){
    // A continuous hip follows every exterior and courtyard edge. Interior
    // samples set the maximum rise. Keep a common eave through every corner.
    const distances=vertices.map(([x,,z],i)=>{
      if(i<border)return 0;
      let best=Infinity;
      for(const ring of b.rim)for(let k=0;k<ring.length;k++){
        const [a,c]=ring[k],[u,v]=ring[(k+1)%ring.length],dx=u-a,dz=v-c;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
        best=Math.min(best,(x-a-t*dx)**2+(z-c-t*dz)**2);
      }
      return Math.sqrt(best);
    });
    const rise=Math.min(upper-b.eave,Math.max(...distances)*.7,8);
    const slopes=distances.flatMap((d,i)=>d>=2&&vertices[i][1]>b.eave?[(vertices[i][1]-b.eave)/d]:[]);
    const slope=style==='victorian'?1.25:Math.min(.64,Math.max(.26,slopes.length?median(slopes):.4));
    vertices.forEach((v,i)=>{v[1]=b.eave+Math.min(rise,distances[i]*slope)});
  }else{
    // Snap the main deck to one plane. A second mass must have supporting
    // samples on both sides of the height transition.
    const split=terrace?(mid+lower)/2:upper-mid>3.5?mid+(upper-mid)*.48:Infinity;
    const lo=terrace?lower:mid,hi=terrace?mid:upper;
    const high=vertices.map(p=>p[1]>split);
    vertices.forEach((p,i)=>{
      const adj=neighbors[i];
      const votes=adj.reduce((sum,k)=>sum+Number(high[k]),0);
      p[1]=adj.length&&votes+Number(high[i])>(adj.length+1)/2?hi:lo;
    });
  }
  // McLaughlin's steel-truss roof has a raised east attic behind the
  // roundel. The generic hip pins every perimeter sample to 19.70 m,
  // leaving the 23.87 m pediment hanging in space. Use the SAME indexed
  // surface for the roof, wall closure and height queries. No overlay.
  // https://engineering.berkeley.edu/wp-content/uploads/2025/04/20200730_Facilities_AVL_0109.jpg
  if(b.name==='McLaughlin Hall'&&b.x===-107.2&&b.z===-196.8&&b.rim[0].length===9){
    const r=b.rim[0],[a,c,top]=r[5],[e,f]=r[7];
    const width=Math.hypot(e-a,f-c),nx=(f-c)/width,nz=(a-e)/width;
    for(const v of vertices){
      const dx=v[0]-(a+e)/2,dz=v[2]-(c+f)/2;
      const depth=-dx*nx-dz*nz,side=Math.abs(dx*nz-dz*nx);
      // Fit the high survey cluster on the portal, returning into the
      // main pitch over the first two bays. Keep the north wing low.
      const weight=Math.max(0,Math.min(1,(width/2-side)/1.55,(10-depth)/4));
      if(weight>0)v[1]=Math.max(v[1],b.eave+(top-b.eave)*weight);
    }
  }
  // Doe's long north ridge runs all the way to both arched ends.
  // Survey returns along the verge rise from 12.1 to about 15.8 m.
  if(b.name==='Doe Memorial Library'){
    for(const v of vertices){
      const depth=(v[0]+157.6)*.28045+(v[2]+52.2)*.95987;
      if(depth<21){
        const ridge=12.12+4.1*Math.max(0,1-Math.abs(depth-10.2)/10.2);
        v[1]=Math.max(v[1],ridge-Math.max(0,depth-19)*.8);
      }
    }
  }
  // The west link to Doe is a low flat deck. A single hip across
  // Bancroft raised it into the Heyns windows. Use the lower sample
  // cluster only in this band, retaining the upper roof beyond the link.
  if(b.name==='Bancroft Library'){
    for(const v of vertices){
      const east=(v[0]+157.6)*.95987-(v[2]+52.2)*.28045;
      const south=(v[0]+157.6)*.28045+(v[2]+52.2)*.95987;
      const blend=Math.min(1,(38.1-east)/.85,(south-27)/2,(68-south)/2);
      if(blend>0)v[1]+=(5.8-v[1])*blend;
    }
  }
  // The mesh starts with perimeter runs. Each run omits its final corner,
  // which belongs to the next edge, and each hole has its own set of runs.
  let offset=0,segment=0;
  const edges=b.rim.map(ring=>ring.map(([x,z,y])=>{
    const end=offset+b.segments[segment++],samples=[];
    for(;offset<end;offset++)samples.push(vertices[offset][1]);
    return samples.length?median(samples):y??b.eave;
  }));

  // Most roofs are never climbed. Index on first contact, retaining only
  // triangle offsets per bin, so walking past a block builds no extra grid.
  const step=Math.max(4,spacing*2),gx=x=>Math.floor((x-b.x)/step),gz=z=>Math.floor((z-b.z)/step);
  let bins;
  function index(){
    bins=new Map();
    for(let k=0;k<faces.length;k+=3){
      const a=vertices[faces[k]],d=vertices[faces[k+1]],e=vertices[faces[k+2]];
      const x0=gx(Math.min(a[0],d[0],e[0])),x1=gx(Math.max(a[0],d[0],e[0]));
      const z0=gz(Math.min(a[2],d[2],e[2])),z1=gz(Math.max(a[2],d[2],e[2]));
      for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
        const key=j*1024+i;
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push(k);
      }
    }
  }
  function height(x,z){
    if(!bins)index();
    const cell=gz(z)*1024+gx(x);
    let best=Infinity,result=b.eave;
    // Circle contacts may be just outside the footprint. Project those to
    // the nearest triangle edge instead of dropping to a generic eave.
    for(const shift of offsets){
      const candidates=bins.get(cell+shift);
      if(!candidates)continue;
      for(const k of candidates){
        const a=vertices[faces[k]],d=vertices[faces[k+1]],e=vertices[faces[k+2]];
        const dx=d[0]-a[0],dz=d[2]-a[2],ex=e[0]-a[0],ez=e[2]-a[2];
        const det=dx*ez-dz*ex;
        if(Math.abs(det)<1e-8)continue;
        const u=((x-a[0])*ez-(z-a[2])*ex)/det,v=((z-a[2])*dx-(x-a[0])*dz)/det;
        if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return a[1]+u*(d[1]-a[1])+v*(e[1]-a[1]);
        for(let side=0;side<3;side++){
          const p=vertices[faces[k+side]],q=vertices[faces[k+(side+1)%3]];
          const rx=q[0]-p[0],rz=q[2]-p[2],tx=x-p[0],tz=z-p[2];
          const t=Math.max(0,Math.min(1,(tx*rx+tz*rz)/(rx*rx+rz*rz)));
          const dist=(tx-t*rx)**2+(tz-t*rz)**2;
          if(dist<best){best=dist;result=p[1]+t*(q[1]-p[1])}
        }
      }
    }
    return result;
  }
  const roof={point:i=>vertices[i],height,wallTop:Math.max(...edges[0]),edge:(ringIndex,edgeIndex)=>edges[ringIndex][edgeIndex]};
  cache.set(b,roof);
  return roof;
}
const offsets=[0,-1,1,-1024,1024,-1025,-1023,1023,1025];
