import {handmade,preserved} from './handmade.js';
import {minFootprint} from '../../../buildings/architecture/parts.js';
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
  // An anonymous image detection is weaker than a mapped public surface.
  // Only compare within the touched cells. Preserve holes, bridges, surveyed
  // outlines, named facilities and actual floor or material evidence.
  function blocksRoute(h){
    if(h.source!=='Overture'||!h.unknown||h.levels||h.name||h.shape||h.roofHeight||
       h.metadata||h.colour||h.tile||h.rim.length!==1||h.size>500||
       !/^(Microsoft ML Buildings|Google Open Buildings|doi:10[.]5281[/]zenodo[.]8174931)$/.test(h.geometrySource))return false;
    const b=box(h),r=h.rim[0];
    if(!inside(h.x,h.z,r))return false;
    for(const {data} of tiles.values()){
      if(!data)continue;
      const center=data.cells.get(cell(h.x)+','+cell(h.z));
      for(const site of center?.sites||[]){
        if(site.kind!=='plaza'||!site.plaza?.atGrade)continue;
        const paved=(x,z)=>site.plaza.paths.reduce((odd,p)=>inside(x,z,p)!==odd,false);
        if(paved(h.x,h.z)&&r.every(([x,z])=>paved(x,z)))return true;
      }
      for(let i=cell(b.left-2);i<=cell(b.right+2);i++)for(let j=cell(b.top-2);j<=cell(b.bottom+2);j++){
        const c=data.cells.get(i+','+j);
        if(!c)continue;
        for(const seg of c.roads){
          const [x,z,u,v]=seg;
          if(seg[7]||x<b.left||x>b.right||z<b.top||z>b.bottom)continue;
          if(inside(x,z,r)&&inside(x-u*.4,z-v*.4,r)&&inside(x+u*.4,z+v*.4,r))return true;
        }
      }
    }
    return false;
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
    // Campo de’ Fiori's open-air market was traced as one building
    // enclosing the Bruno monument. Keep the adjoining outlines.
    if(source.id==='overture-46b2e5a4-2e05-4e85-aeb5-86d01377fa13'&&
       source.source==='Overture'&&source.geometrySource==='Microsoft ML Buildings'&&
       source.rim.length===1&&source.rim[0].length===16&&Math.abs(source.size-527.16)<2&&
       source.height===3&&!source.levels&&!source.name&&!source.metadata&&!source.shape)continue;
    if(blocksRoute(source))continue;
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

// A travel pin is not an owner. Only installed geometry can displace another
// footprint. Keep stacks, raised walkways and modeled parts independent.
export const installed=h=>!!(preserved(h)||h.authored||h.campusArt);

// A proper edge crossing creates a solid wedge. Otherwise interval ordering
// is constant between vertex heights, even for coincident edges and holes.
function intersects(h,q){
  const a=box(h),b=box(q),lo=Math.max(a.top,b.top),hi=Math.min(a.bottom,b.bottom);
  if(hi<=lo||a.left>=b.right||b.left>=a.right)return false;
  const side=([x,z],[u,v],[r,t])=>(u-x)*(t-z)-(v-z)*(r-x);
  for(const r of h.rim)for(const s of q.rim)
    for(let i=0,j=r.length-1;i<r.length;j=i++)
      for(let k=0,l=s.length-1;k<s.length;l=k++)
        if(side(r[j],r[i],s[k])*side(r[j],r[i],s[l])<0&&
           side(s[l],s[k],r[i])*side(s[l],s[k],r[j])<0)return true;
  const cuts=new Set([lo,hi]);
  for(const part of [h,q])for(const r of part.rim)for(const [,z] of r)
    if(z>lo&&z<hi)cuts.add(z);
  let prev=lo;
  for(const end of [...cuts].sort((x,y)=>x-y)){
    if(end===prev)continue;
    const z=(prev+end)/2,x=crossings(h,z),y=crossings(q,z);
    prev=end;
    for(let i=1,j=1;i<x.length&&j<y.length;){
      if(Math.min(x[i],y[j])-Math.max(x[i-1],y[j-1])>1e-8)return true;
      if(x[i]<y[j])i+=2;else j+=2;
    }
  }
  return false;
}

const stock=h=>(h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4)&&!installed(h)&&!h.part&&!h.planOnly&&!h.model&&!h.profile&&!h.draw&&
  !h.edited&&!h.reviewedShell&&!h.surveyHeight&&h.coverageTier!==2&&!h.colonnade&&
  !h.mappedCanopy&&!h.mappedPost&&!h.entryId&&!!h.rim?.[0]?.length;

// Install only in the visit's working cell. The original tile remains reusable.
export function replaceDefault(cell,h,{id,height,draw,blockedAt,skyline}){
  const i=cell.houses.indexOf(h);
  if(i<0||!stock(h)||h.hidden||h.lift||h.tiered||!id||!Number.isFinite(height)||height<=0||
     typeof draw!=='function'||typeof blockedAt!=='function')throw Error('Expected a default footprint and complete reconstruction');
  const replacement={...h,...handmade,height,reconstruction:draw,campusArt:{id,blockedAt,skyline}};
  cell.houses=cell.houses.with(i,replacement);
  return replacement;
}

function duplicate(h,q,inside,stack=false){
  if(h===q||installed(h)||h.part||h.planOnly||!h.rim?.[0]?.length)return false;
  if(!stack&&(h.lift>0||h.tiered))return false;
  if(!stack)return stock(h)&&intersects(h,q);
  if(!overlaps(h,q,inside))return false;
  // Compare occupied widths, not bounding boxes. Shared walls, concave
  // setbacks and holes must not erase a legitimate neighboring address.
  const b=box(h);
  let total=0,covered=0;
  for(let n=0;n<13;n++){
    const z=b.top+(n+.5)*(b.bottom-b.top)/13;
    const a=crossings(h,z),c=crossings(q,z);
    for(let i=1;i<a.length;i+=2){
      total+=a[i]-a[i-1];
      for(let j=1;j<c.length;j+=2)
        covered+=Math.max(0,Math.min(a[i],c[j])-Math.max(a[i-1],c[j-1]));
    }
  }
  return total>0&&covered>=total*.95;
}

// Compile only the nearby streaming window when its sources change. Never
// mutate decoded tiles. Removing an owner restores the original part identity.
export function authoredParts(parts,inside,previous=new Map()){
  const areas=new Map(),filtered=new Map();
  function visit(h,fn){
    const b=box(h);
    for(let x=Math.floor(b.left/32);x<=Math.floor(b.right/32);x++)
      for(let z=Math.floor(b.top/32);z<=Math.floor(b.bottom/32);z++)
        if(fn(x+','+z))return true;
    return false;
  }
  for(const p of parts)for(const h of p.houses){
    if(!installed(h)||h.hidden||h.planOnly||h.lift>0||h.part||!h.rim?.[0]?.length)continue;
    visit(h,k=>{
      if(!areas.has(k))areas.set(k,[]);
      areas.get(k).push(h);
    });
  }
  if(!areas.size)return filtered;
  // towerParts shares one anchor by identity across a podium and its
  // setbacks. Suppress only a complete stack within one installed owner.
  // A cantilever, bridge or mixed-use podium extending outside survives.
  const stacks=new Map(),replaced=new Set();
  for(const part of parts)for(const h of part.houses){
    if(!h.tiered||!h.anchor)continue;
    if(!stacks.has(h.anchor))stacks.set(h.anchor,[]);
    stacks.get(h.anchor).push(h);
  }
  for(const [anchor,group] of stacks){
    const base=group.find(h=>!h.lift);
    if(!base||!group.some(h=>h.lift>0)||group.some(h=>installed(h)||h.part||h.planOnly||
       h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.coverageTier===2||
       h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||!h.rim?.[0]?.length))continue;
    const checked=new Set();
    if(visit(base,k=>areas.get(k)?.some(q=>{
      if(checked.has(q))return false;
      checked.add(q);
      if(q.reconstruction&&group.every(stock))return intersects(base,q);
      return group.every(h=>duplicate(h,q,inside,true));
    })))replaced.add(anchor);
  }
  for(const p of parts){
    let houses;
    for(let n=0;n<p.houses.length;n++){
      const h=p.houses[n];
      if((h.tiered&&replaced.has(h.anchor))||
         (!installed(h)&&h.rim?.[0]?.length&&visit(h,k=>areas.get(k)?.some(q=>duplicate(h,q,inside))))){
        houses??=p.houses.slice(0,n);
      }else if(houses)houses.push(h);
    }
    if(!houses)continue;
    const old=previous.get(p);
    const stable=old&&old.deckVersion===p.deckVersion&&old.houses.length===houses.length&&
      houses.every((h,i)=>old.houses[i]===h);
    filtered.set(p,stable?old:{...p,houses});
  }
  return filtered;
}

// Keep the custom collision callback, including its explicit open passages.
export function blocksHouse(h,x,z,frame,inside){
  if(h.campusArt?.blockedAt)return !!h.campusArt.blockedAt(x,z);
  if(h.lift>2||Math.abs(x-h.x)>h.radius||Math.abs(z-h.z)>h.radius||frame.surveyCovers?.(h))return false;
  return inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r))&&!frame.reviewCourse?.(h,x,z);
}
