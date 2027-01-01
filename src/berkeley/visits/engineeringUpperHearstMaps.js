// Partial read-only plans. No routing through unverified interiors.
// Google satellite 37.87535,-122.2580, Oct 2025 Street View 2626 Hearst.
// https://dac.berkeley.edu/wayfinding/campus-buildings/goldman-school-public-policy
// Garage deck intervals inferred from engineeringUpperHearst.js. East upper floor inferred
// from dormers and eave. Repeated floor outlines are envelope estimates.
const sites=[
  [80,40.9,-410.3,'Upper Hearst Parking Structure',[22.5,25.05,27.83,30.61]],
  [81,-4.2,-405.6,'Goldman School of Public Policy',[21.5,24.8]]
];

// Cut at every setback. Pair successive crossings to exclude the court.
function sections(ring){
  const cuts=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b);
  return cuts.slice(1).flatMap((end,i)=>{
    const start=cuts[i],mid=(start+end)/2;
    const sides=ring.flatMap(([x,z],j)=>{
      const [u,v]=ring[(j+1)%ring.length];
      if((z>mid)===(v>mid))return [];
      const at=t=>x+(u-x)*(t-z)/(v-z);
      return [[at(start),at(end)]];
    }).sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
    return sides.filter((_,j)=>j%2===0).map(([a,b],j)=>{
      const [c,d]=sides[2*j+1];
      return [[a,start],[c,start],[d,end],[b,end]];
    });
  });
}

export function upperHearstMaps(b){
  const site=sites.find(([,x,z,name])=>b?.x===x && b.z===z && b.name===name);
  if(!site || b.edited || b.rim?.length!==1 || b.rim[0].length!==14)return;
  const [slot,x,z,name,heights]=site, garage=slot===80;
  const outline=b.rim[0].map(([u,v])=>[u-x,v-z]);
  const building='campus-slot-'+slot;
  // Both map renderers index regions by bounding box, then clip to visitRings.
  // A plan-only envelope must never offer travel to an unmeasured room.
  const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...zs);
  const bounds={x:left,z:top,w:Math.max(...xs)-left,d:Math.max(...zs)-top};
  const plans=heights.map((height,i)=>{
    // The exit is east of the solid concrete screen. Edge hints are not doors.
    const edges=garage?(i===0?[2]:[2,3,4,5,6,7,8]):[2,3,5,6];
    const observations=edges.map(edge=>({
      edge,from:outline[edge],to:outline[edge+1],estimated:true,
      kind:garage?(i===0?'exit vicinity':'open deck band'):'wing glazing vicinity'
    }));
    const envelope={...bounds,visitRings:[outline],kind:'room',planOnly:true,
      estimated:true,labelAt:garage?[0,0]:[-1,-8],
      name:garage?'Upper Hearst · deck layout unverified':'Goldman East · interior unverified'};
    return {building,id:String(i+1),y:height-heights[0],revision:2,
      estimated:true,excerpt:true,trainingEligible:false,outline,
      sections:sections(outline),observations,source:'campus.json + model.json · '+building,
      rooms:[envelope],doors:[],windows:[],features:[],obstacles:[],furniture:[],
      unknown:['partitions','vertical access','facilities','opening stations']};
  });
  return {name,building,origin:[x,heights[0],z],plans};
}
