// Fourth west frontage, first building south of Delaware.
// OSM contributors via Dev z14 2625/6327, merged building layer, extent 4096.
// Esri World Imagery bbox -13614639,4560883,-13614339,4561183 (3857).
// Light membrane, coping and scattered vents. Equipment sizes inferred.
const outline=[[3919,1245],[3906,1218],[3887,1147],[3911,1141],[3935,1241]];
const id='fourth-delaware-west-3911-1141';
export function apply(data,frame,key,i,j){
  if(i!==2625||j!==6327)return;
  const unit=frame.span/4096;
  const rim=outline.map(([a,b])=>[(i-frame.ox)*frame.span+a*unit,(j-frame.oz)*frame.span+b*unit]);
  const matches=[];
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id===id))return;
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==5)continue;
      if(rim.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(u-x,v-z)<.001)))matches.push([cell,h]);
    }
  }
  if(matches.length!==1)return;
  const [cell,h]=matches[0];
  if(h.height!==5||!h.unknown||h.lift||h.detailTier<3||h.coverageTier<3||
     h.owner||h.claimed||h.reserved||h.protected||h.authored||h.handmade||h.edited||
     h.model||h.reviewedShell||h.part||h.hidden||h.tiered||h.plan||h.draw||h.shape||
     h.roofEvidence||h.roofPhoto||h.styleInfo?.spec||h.profile||h.fittings?.length||
     h.tile||h.surveyHeight||h.measured||h.entryId||h.campusArt)return;
  // USGS CA_AlamedaCo_3_2021. Roof medians 10.74–10.99 m, street 4.7 m.
  Object.assign(h,{height:6.1,unknown:false,shape:'flat',pitched:false,tile:'#e5e1d4',detailTier:2});
  // Canopy gaps mirror the aerial. Use the normal road and collision filters.
  // Leave the south court open and retain existing trees near each candidate.
  const [east,north]=rim[3],[endX,endZ]=rim[4];
  const length=Math.hypot(endX-east,endZ-north);
  const dx=(endX-east)/length,dz=(endZ-north)/length;
  const trees=Array.from(data.cells.values()).flatMap(c=>c.trees||[]);
  for(const [out,along] of [[2.6,4],[2.7,13],[2.4,20],[2.6,36],[-16,45]]){
    const x=east+dz*out+dx*along,z=north-dx*out+dz*along;
    if(trees.some(([u,v])=>Math.hypot(u-x,v-z)<4))continue;
    const block=data.cells.get(key(x,z));
    if(block?.trees)block.trees.push([x,z,'street']);
  }
  cell.sites.push({id,type:id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}){
    if(!cell.houses.includes(h)||h.detailTier!==2||h.authored||h.protected)return;
    const base=ground(h.x,h.z)+h.height;
    if(!Number.isFinite(base))return;
    rim.forEach(([x,z],k)=>{
      const [u,v]=rim[(k+1)%rim.length];
      box((x+u)/2,base+.12,(z+v)/2,Math.hypot(u-x,v-z),.28,.16,Math.atan2(z-v,u-x),'#c6bfad');
    });
    const [x,z]=rim[3],[u,v]=rim[4],len=Math.hypot(u-x,v-z);
    const c=(v-z)/len,s=(u-x)/len;
    for(const [inset,along,w,d] of [[6,10,1.15,1.7],[7,21,.8,1],[4,28,1,1.3],[6,35,1.7,2],[4,39,.8,.9]]){
      const a=x-c*inset+s*along,b=z+s*inset+c*along,yaw=Math.atan2(s,c);
      box(a,base+.23,b,w,.5,d,yaw,'#a4a097');
      box(a,base+.5,b,w+.08,.08,d+.08,yaw,'#d8d4c8');
      box(a,base+.55,b,w*.6,.03,d*.65,yaw,'#777772');
    }
  }});
}
