import {minFootprint} from './parts.js';
const bounds=new WeakMap(),tileIndexes=new WeakMap();
function box(h){
  let b=bounds.get(h);
  if(!b){
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const [x,z] of h.rim[0]){
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,z);bottom=Math.max(bottom,z);
    }
    b={left,right,top,bottom};
    bounds.set(h,b);
  }
  return b;
}

// Sorted wall crossings alternate between occupied and open spans, including
// courtyards. Use the same half-open edge convention as district.inside.
function crossings(h,z){
  const xs=[];
  for(const ring of h.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j];
    if((b>z)!==(v>z))xs.push(a+(u-a)*(z-b)/(v-b));
  }
  return xs.sort((a,b)=>a-b);
}

function overlaps(h,q,inside){
  if(h===q)return true;
  const a=box(h),b=box(q);
  const left=Math.max(a.left,b.left),right=Math.min(a.right,b.right);
  const top=Math.max(a.top,b.top),bottom=Math.min(a.bottom,b.bottom);
  // Allow small differences in the quantization of shared walls.
  if(right-left<.25||bottom-top<.25)return false;
  const solid=(p,x,z)=>p.rim.every((r,i)=>inside(x,z,r)===(i===0));
  if(solid(h,h.x,h.z)&&solid(q,h.x,h.z)||solid(q,q.x,q.z)&&solid(h,q.x,q.z))return true;
  // A center can fall outside a concave building. Sample the intersection
  // instead, catching crossing wings even when neither owns a corner.
  for(let k=0;k<7;k++){
    const z=top+(k+.5)*(bottom-top)/7;
    const xs=crossings(h,z),ys=crossings(q,z);
    for(let i=1,j=1;i<xs.length&&j<ys.length;){
      if(Math.min(xs[i],ys[j])-Math.max(xs[i-1],ys[j-1])>.25)return true;
      if(xs[i]<ys[j])i+=2;else j+=2;
    }
  }
  return false;
}

// Prefer base map geometry, then direct OSM ways, then Overture. Index the
// full extent so long wings can meet across multiple streaming cells.
export function fillOutlines(tiles,ways,inside,campus){
  const extra=new Map(),index=new Map(),seen=new Set();
  if(!ways.length)return extra;
  const cell=x=>Math.floor(x/128),bucket=x=>Math.floor(x/32);
  function visit(h,fn){
    const b=box(h);
    for(let i=bucket(b.left);i<=bucket(b.right);i++)
      for(let j=bucket(b.top);j<=bucket(b.bottom);j++)if(fn(i+','+j))return true;
    return false;
  }
  function add(index,h){
    visit(h,k=>{
      if(!index.has(k))index.set(k,[]);
      index.get(k).push(h);
    });
  }
  // Parsed tile geometry stays fixed until eviction. Keep only weak
  // references to the tiles so travelling releases their indexes too.
  const layers=[index];
  for(const {data} of tiles.values())if(data){
    let base=tileIndexes.get(data);
    if(!base){
      base=new Map();
      for(const c of data.cells.values())for(const h of c.houses)if(!h.inferred)add(base,h);
      // A visit can replace a tile building with an open span. Keep its
      // footprint in the duplicate index for exactly the same tile lifetime.
      for(const span of data.authoredSpans??[])add(base,span);
      tileIndexes.set(data,base);
    }
    layers.push(base);
  }
  for(const source of ways){
    // A repeated OSM way is an older query result. Overture features can
    // carry several separate outer polygons under one ID.
    if(source.direct){
      if(seen.has(source.id))continue;
      seen.add(source.id);
    }
    const {x,z}=source;
    if(campus(x,z,source.rim?.[0]))continue;
    const intersects=h=>h.matchesSpan?h.matchesSpan(source):overlaps(source,h,inside);
    if(visit(source,k=>layers.some(layer=>layer.get(k)?.some(intersects))))continue;
    const k=cell(x)+','+cell(z);
    if(!extra.has(k))extra.set(k,{houses:[],roads:[],rails:[],sites:[],trees:[]});
    extra.get(k).houses.push(source);add(index,source);
  }
  return extra;
}

export function outline(row,frame){
  const g=row.geometry,t=row.tags;
  if(!g||g.length<4||g.length>180||t.building==='no'||t.building==='roof'||
    g[0].lat!==g.at(-1).lat||g[0].lon!==g.at(-1).lon)return;
  const ring=g.slice(0,-1).map(p=>frame.position(p.lat,p.lon));
  const [x,z]=frame.position(row.center.lat,row.center.lon);
  let sum=0;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length];
    if(!Number.isFinite(a+b)||Math.hypot(a-x,b-z)>108)return;
    sum+=(a-x)*(v-z)-(b-z)*(u-x);
  }
  const size=Math.abs(sum)*.5;
  if(size<minFootprint||size>20000)return;
  if(sum<0)ring.reverse();
  const levels=+t['building:levels']||0;
  const height=levels>0&&levels<=150?levels*3.2+.85:size<125?4.3:size<380?7.2:10.6;
  return {x,z,id:row.id,rim:[ring],size,height,unknown:true,levels,lift:0,pitched:height<14,
    shape:t['roof:shape'],name:t.name,direct:true};
}
