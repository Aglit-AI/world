import {preserved} from "../handmade.js";

// Tier 3, estimated tiled wings behind the fountain. OpenFreeMap 20261227,
// © OpenStreetMap contributors. Tile coordinates, not camera-relative offsets.
const outline=[[3150,1630],[3106,1595],[3116,1582],[3124,1588],[3146,1559],
  [3152,1564],[3163,1550],[3160,1548],[3180,1523],[3170,1515],[3205,1471],
  [3242,1500],[3199,1554],[3207,1559]];

export function apply(data,frame,i,j){
  if(i!==9510||j!==6142)return;
  fitReturn(data,frame,i,j);
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==outline.length||preserved(b)||
       b.name||b.model||b.profile||b.authored||b.protected||b.claimed||b.plan||
       b.campusArt||b.landmark||b.part||b.lift||b.edited||b.heritage||b.reviewedShell||
       b.shape||b.roofHeight||b.tile||b.roofPhoto||b.roofEvidence||b.measured||
       b.fittings?.length||b.metadata?.wikidata||b.metadata?.historic||
       b.metadata?.roofShape||b.metadata?.roofMaterial)continue;
    const [lat,lon]=frame.coords(b.x,b.z);
    if(Math.round(lat*1e6)!==41006780||Math.round(lon*1e6)!==28976943)continue;
    if(!outline.every(([u,v])=>b.rim[0].some(([x,z])=>
      Math.hypot((frame.ox-i)*4096+x*4096/frame.span-u,
                 (frame.oz-j)*4096+z*4096/frame.span-v)<.25)))continue;
    // Use the existing wing fitter and its shared climb surfaces. Reserve the
    // pitch inside the envelope, leaving the mapped doors and base untouched.
    b.shape="gabled";
    b.roofHeight=Math.min(2.45,b.height*.18);
    b.tile="#a15840";
    return;
  }
}

// The west return is a late Overture outline. Only fit the runtime copy
// after parcel matching. Leave the cached provider geometry untouched.
function fitReturn(data,frame,i,j){
  const match=data.applyParcels;
  if(typeof match!=="function"||match.istanbulReturn)return;
  const id="overture-a79f4be1-ea8d-4844-8e86-48f9eb33465e";
  const ring=[[2867,1517],[2883,1495],[2925,1526],[2908,1548]].map(([u,v])=>
    [(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  // A separating edge is required even for the neighbouring named block.
  const axes=ring.map(([x,z],n)=>{
    const [u,v]=ring[(n+1)%4];
    return p=>(u-x)*(p[1]-z)-(v-z)*(p[0]-x);
  });
  const clear=h=>!h.rim?.[0]?.length||axes.some(side=>h.rim[0].every(p=>side(p)<0));
  for(const c of data.cells.values())if(!c.houses.every(clear))return;
  function applyReturn(groups){
    match(groups);
    let b;
    for(const c of groups.values())for(const h of c.houses){
      if(h.id!==id)continue;
      if(b)return;
      b=h;
    }
    if(!b||b.rim?.length!==1||b.rim[0].length!==4||!b.unknown||b.height!==7.55||
       !ring.every(([x,z],n)=>Math.hypot(x-b.rim[0][n][0],z-b.rim[0][n][1])<.05)||
       preserved(b)||b.authored||b.claimed||b.owner||b.reserved||b.name||b.handmade||
       b.landmark||b.campusArt||b.profile||b.model||b.plan||b.heritage||b.metadata||
       b.edited||b.reviewedShell||b.measured||b.part||b.lift||b.entryId||b.mappedEntry||
       b.entry||b.anchor||b.doors?.length||b.fittings?.length||b.shared?.size||
       b.shape||b.tile||b.roofHeight||b.roofMaterial||b.roofEvidence||b.roofPhoto||
       b.pitchedRoof||b.surveyHeight||b.coverageTier<3)return;
    for(const c of groups.values())for(const h of c.houses)if(h!==b&&!clear(h))return;
    // Shallow clay hip within the existing 7.55 m envelope.
    b.shape="hipped";
    b.roofHeight=1.7;
    b.tile="#985443";
  }
  applyReturn.istanbulReturn=true;
  data.applyParcels=applyReturn;
}
