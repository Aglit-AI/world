// Arch Street east frontage. Heights above local grade from USGS 3DEP
// CA_AlamedaCo_3_2021. Flat roof inference from the inner return spread
// and orthophoto. Keep the mapped setbacks and reject revised footprints.
const roofs=new Map([
  ['overture-92204337-0b4b-4c96-9aaa-02fa56bea207',[258,6.096,7.4,'#e4e2db']],
  ['overture-d6b0e81f-dbb0-4571-b40d-a13b0d478e62',[156,5.150,5.3,'#dbd9cc']],
  ['overture-72da9974-5b88-4700-a5fe-b8e1d7cf1e60',[162,6.665,8.9,'#e2e1dd']]
]);
export function archRoofs(parts){
  for(const part of parts.values())for(const h of part.houses){
    const fit=roofs.get(h.id);
    if(!fit||h.source!=='Overture'||h.geometrySource!=='OpenStreetMap'||
       h.authored||h.protected||h.measured||h.surveyHeight||h.edited||h.reviewedShell||
       h.model||h.profile||h.houseDistrict||h.campusArt||h.lift||h.part||h.name||
       h.shape||h.roofHeight||h.levels||h.tile||h.metadata||h.detailTier<4||h.coverageTier<=2||
       Math.abs(h.size-fit[0])>2||Math.abs(h.height-fit[1])>.02)continue;
    Object.assign(h,{height:fit[2],shape:'flat',pitched:false,tile:fit[3],measured:true});
  }
}

// Crown centers are approximate. Allow the normal renderer to check
// building clearance and keep nearby existing street trees.
const crowns=[[37.877825,-122.264233],[37.877727,-122.264238],
  [37.877567,-122.264188],[37.877445,-122.264092]];
export function archTrees(frame,cells,at){
  for(const pair of crowns){
    const [x,z]=frame.position(...pair);
    let occupied=false;
    for(const part of cells.values()){
      if(part.trees.some(([a,b])=>(a-x)**2+(b-z)**2<25)){occupied=true;break}
    }
    if(!occupied)at(x,z).trees.push([x,z,'street']);
  }
}
