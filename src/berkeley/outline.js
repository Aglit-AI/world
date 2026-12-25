import {minFootprint} from './parts.js';
const bounds=new WeakMap();
// OpenMapTiles may carry place labels and roads but omit whole building
// blocks. Merge bounded OSM way geometry into the same streamed cells.
// A polygon already present in the base map wins, including courtyards.
export function fillOutlines(tiles,ways,inside,campus){
  const extra=new Map(),index=new Map(),seen=new Set();
  if(!ways.length)return extra;
  const key=(x,z)=>Math.floor(x/128)+','+Math.floor(z/128);
  function add(h){
    const k=key(h.x,h.z);
    if(!index.has(k))index.set(k,[]);
    index.get(k).push(h);
  }
  for(const t of tiles.values())if(t.data)for(const [k,c] of t.data.cells)
    for(const h of c.houses)if(!h.inferred)add(h);
  const contains=(h,x,z)=>{
    if(!bounds.has(h)){
      let w=0,d=0;
      for(const [u,v] of h.rim[0]){w=Math.max(w,Math.abs(u-h.x));d=Math.max(d,Math.abs(v-h.z))}
      bounds.set(h,{w,d});
    }
    const {w,d}=bounds.get(h);
    return Math.abs(h.x-x)<=w&&Math.abs(h.z-z)<=d&&inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r));
  };
  for(const source of ways){
    if(seen.has(source.id))continue;
    seen.add(source.id);
    const {x,z,rim}=source;
    if(campus(x,z))continue;
    let overlap=false;
    for(let a=-1;a<=1&&!overlap;a++)for(let b=-1;b<=1&&!overlap;b++){
      for(const existing of index.get(key(x+a*128,z+b*128))||[]){
        if(contains(existing,x,z)||contains(source,existing.x,existing.z)||
           rim[0].some(([u,v])=>contains(existing,.95*u+.05*x,.95*v+.05*z))){
          overlap=true;break;
        }
      }
    }
    if(overlap)continue;
    const k=key(x,z);
    if(!extra.has(k))extra.set(k,{houses:[],roads:[],rails:[],sites:[],trees:[]});
    extra.get(k).houses.push(source);add(source);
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
  if(size<minFootprint||size>13000)return;
  if(sum<0)ring.reverse();
  const levels=+t['building:levels']||0;
  const height=levels>0&&levels<=150?levels*3.2+.85:size<125?4.3:size<380?7.2:10.6;
  return {x,z,id:row.id,rim:[ring],size,height,unknown:true,levels,lift:0,pitched:height<14,
    shape:t['roof:shape'],name:t.name,direct:true};
}
