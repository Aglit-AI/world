import {preserved} from './handmade.js';
// Match fieldRenderer's limits. Keep courtyard rings intact or skip the
// building, never truncate a perimeter to fit the inference request.
function footprint(h){
  const rim=[];
  let count=0,area=0;
  for(const path of h.rim){
    if(!Array.isArray(path)||path.length<3||path.length>161)return;
    const ring=[];
    for(const point of path){
      if(!Array.isArray(point)||!Number.isFinite(point[0])||!Number.isFinite(point[1]))return;
      const x=point[0]-h.x,z=point[1]-h.z;
      if(Math.abs(x)>500||Math.abs(z)>500)return;
      const last=ring.at(-1);
      if(!last||x!==last[0]||z!==last[1])ring.push([x,z]);
    }
    if(ring.at(-1)[0]===ring[0][0]&&ring.at(-1)[1]===ring[0][1])ring.pop();
    if(ring.length<3||(count+=ring.length)>160)return;
    let twice=0;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      twice+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1];
    }
    if(Math.abs(twice)<.01)return;
    if((twice>0)!==(rim.length===0))ring.reverse();
    area+=rim.length?-Math.abs(twice):Math.abs(twice);
    rim.push(ring);
  }
  if(area>=2)return rim;
}

// A fitShops slot with street=36 or a frontage without a nearby path
// can be just a geometric fallback. Do not promote those to an NN hint.
function primaryEdge(h,ring){
  const outlet=h.outlets?.find(o=>o.front?.street<36);
  const edge=outlet?.front.i??(h.front?.nearPath?h.front.i:undefined);
  const raw=h.rim[0];
  if(!Number.isInteger(edge)||edge<0||edge>=raw.length)return;
  // Match endpoints before centimetre rounding. Deduplication changes
  // indices and reversing the winding exchanges the ends of the edge.
  const a=raw[edge],b=raw[(edge+1)%raw.length];
  const ax=a[0]-h.x,az=a[1]-h.z,bx=b[0]-h.x,bz=b[1]-h.z;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    if((x===ax&&z===az&&u===bx&&v===bz)||(x===bx&&z===bz&&u===ax&&v===az))return i;
  }
}

// PLATEAU vertices are already projected and relative to the mesh minimum.
// Sample only a few XYZ points (east, up, south metres), never the atlas.
function meshSample(h){
  const t=h.model.triangles,n=t.length/3,points=[];
  for(let i=0;i<Math.min(16,n);i++){
    const k=3*Math.floor(i*n/Math.min(16,n));
    const x=t[k]-h.x,y=t[k+1],z=t[k+2]-h.z;
    if(Math.abs(x)<=500&&Math.abs(z)<=500&&y>=0&&y<=h.model.height)points.push([x,y,z]);
  }
  return points;
}

export function fieldInputs(houses,frame){
  const groups=[[],[],[],[],[]],rows=[];
  for(const h of houses){
    if(!h||preserved(h)||h.inferred||h.campusArt||h.authored||h.draw||h.profile||h.entryId||h.styleInfo?.spec||
       h.part||h.steps||h.colonnade||h.lift||h.tiered||h.stepped||h.residence||
       !Number.isFinite(h.x)||!Number.isFinite(h.z)||!Array.isArray(h.rim)||
       !h.rim.length||h.rim.length>16||!Array.isArray(h.rim[0]))continue;
    // Unmarked shells can be authored geometry or distant preview placeholders.
    if(h.model){
      if(!(h.model.triangles?.length>=9)||h.model.triangles.length%9)continue;
      groups[0].push(h);
    }else if(h.surveyHeight)groups[1].push(h);
    else if(h.measured)groups[2].push(h);
    else if(h.unknown===false)groups[3].push(h);
    else if(h.unknown===true)groups[4].push(h);
  }
  const quality=['mesh','survey','tagged','mapped','estimated'];
  for(const [rank,group] of groups.entries())for(const h of group){
    const height=h.model?.height??h.height;
    if(!Number.isFinite(height)||height<2||height>600)continue;
    const rim=footprint(h);
    if(!rim||frame.surveyCovers?.(h))continue;
    const [lat,lon]=frame.coords(h.x,h.z);
    if(!Number.isFinite(lat)||Math.abs(lat)>85||!Number.isFinite(lon)||Math.abs(lon)>180)continue;
    const source=h.source==='Overture'?'Overture':h.direct?'OSM':'OpenFreeMap';
    const evidence={source,quality:h.measured&&!h.model?'tagged':quality[rank]};
    if(h.model){
      evidence.model='PLATEAU';
      evidence.xyz=meshSample(h);
      const levels=h.model.levels;
      if(Number.isInteger(levels)&&levels>0&&levels<=150)evidence.levels=levels;
    }
    const kind=typeof h.kind==='string'?h.kind:'building';
    const payload={rim,height,kind,evidence};
    const primary=primaryEdge(h,rim[0]);
    if(primary!==undefined)payload.primary=primary;
    rows.push([lat,lon,payload]);
    if(rows.length===32)return rows;
  }
  return rows;
}
