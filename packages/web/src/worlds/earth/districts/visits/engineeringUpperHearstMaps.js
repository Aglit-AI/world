// Partial read-only plans. No routing through unverified interiors.
// Google satellite 37.87535,-122.2580, Oct 2025 Street View 2626 Hearst.
// https://dac.berkeley.edu/wayfinding/campus-buildings/goldman-school-public-policy
// Garage deck intervals inferred from engineeringUpperHearst_2627_6326.js. East upper floor inferred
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

// Mirror the authored shell in floor coordinates. These are model fits,
// not surveyed opening stations. Keep both thresholds out of travel.
function perimeter(outline,garage,level){
  const doors=[],glazingLines=[],footprints=[];
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length;
    const at=(s,d=0)=>[x+s*dx+d*dz,z+s*dz-d*dx];
    const solid=(a,b,near,far)=>footprints.push({kind:'partition',
      points:[at(a,near),at(b,near),at(b,far),at(a,far)]});
    const opening=(s,w)=>doors.push([...at(s),dx*w,dz*w]);
    if(garage){
      if(i===1&&level===3)solid(0,length,0,3.55);
      if(i<2||i>9)return;
      if(i===2&&!level)opening(4.1,7.1);
      if(level===3)return;
      const bays=Math.max(1,Math.round(length/5.6));
      for(let k=0;k<bays;k++){
        const s=k*length/bays+.22;
        if(i===2&&s>.55&&s<7.65)continue;
        solid(s-.22,s+.22,0,.74);
      }
    }else if(i===5&&!level){
      opening(length/2,1.84);
      for(const s of [length/2-.97,length/2+.97])solid(s-.05,s+.05,0,.8);
    }else{
      const count=Math.max(1,Math.round(length/3)),step=length/count;
      const half=Math.min(1.65,step*.58)/2;
      for(let k=0;k<count;k++){
        const mid=(k+.5)*step;
        glazingLines.push([...at(mid-half),...at(mid+half)]);
      }
    }
  });
  return {doors,glazingLines,footprints};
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
    return {building,id:String(i+1),y:height-heights[0],revision:3,planOnly:true,
      estimated:true,excerpt:true,trainingEligible:false,outline,
      sections:sections(outline),observations,source:'campus.json + model.json · '+building,
      rooms:[envelope],...perimeter(outline,garage,i),windows:[],features:[],obstacles:[],furniture:[],
      unknown:['interior partitions','vertical access','facilities','as-built opening stations']};
  });
  return {name,building,origin:[x,heights[0],z],plans};
}
