// EFTO-4239 • partial survey, ground-floor retail only. Never replace shop ownership.
// OpenStreetMap contributors, OpenFreeMap 20261227_080001_pt (parent 53982a6972a6).
// https://www.google.com/maps/@37.87061,-122.26834,20z/data=!3m1!1e3
// April 2025 panorama, Tony Tran. West and east headings 270 and 90.
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.87060,-122.26830&heading=270&pitch=0&fov=95
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.87060,-122.26830&heading=90&pitch=0&fov=95
// Visible frontage groupings only. Party lines, door centres, depths, glazing
// and all internal spaces inferred. No surveyed WC, upper floor or vertical route.
// Each row runs along the street from vertex zero to one. Depth is in metres.
const sites=[
  [43155319,[[1756,980],[1758,997],[1694,1007],[1691,991]],
    [[1,.68,12,19,'Dining','Preparation']]],
  [43155320,[[1758,997],[1760,1020],[1691,1031],[1687,1009]],
    [[.39,.49,5,10,'Service desk','Workroom'],[1,.33,7,14,'Optical display','Consultation']]],
  [43155310,[[1829,1041],[1825,990],[1852,986],[1848,1039]],
    [[.21,.52,4,6,'Counter','Preparation'],[.55,.32,5,7,'Salon','Service'],
     [.76,.64,4,7,'Repair desk','Workshop'],[1,.47,5,8,'Photo counter','Studio']]]
];
export function survey(way,points){
  const [, ,units]=sites.find(s=>s[0]===way);
  const [[a,b],[u,v]]=points,w=Math.hypot(u-a,v-b),dx=(u-a)/w,dz=(v-b)/w;
  const local=(x,z)=>[(x-a)*dx+(z-b)*dz,(z-b)*dx-(x-a)*dz];
  const world=(x,z)=>[a+x*dx-z*dz,b+x*dz+z*dx];
  const ring=points.map(p=>local(...p));
  if(!ring.flat().every(Number.isFinite)||ring[2][1]<=0||ring[3][1]<=0)return;
  const inside=(x,z)=>ring.every(([p,q],i)=>{
    const [r,s]=ring[(i+1)%4];
    return (r-p)*(z-q)-(s-q)*(x-p)>=-1e-6;
  });
  const building='shattuck-'+way,rooms=[],doors=[],features=[],glazingLines=[],footprints=[];
  const plan={building,id:'1',floorLabel:'1 · Inferred',partial:true,estimated:true,y:0,
    rooms,doors,features,glazingLines,footprints,obstacles:[],furniture:[],
    source:'OSM '+way+' / April 2025 street imagery. Interior inferred. Rear extent unknown.'};
  let start=0;
  for(const [index,[end,ratio,split,depth,front,rear]] of units.entries()){
    // Keep a margin from party walls, including the tapered east parcel.
    const l=Math.max(start*w+.14,ring[3][0]*depth/ring[3][1]+.14);
    const r=Math.min(end*w-.14,w+(ring[2][0]-w)*depth/ring[2][1]-.14);
    start=end;
    if(r-l<3||!inside(l,depth)||!inside(r,depth))return;
    const entry=Math.max(l+.85,Math.min(r-.85,l+(r-l)*ratio));
    const key=building+'-'+index;
    for(const [name,z,d] of [[front,0,split],[rear,split,depth-split]])
      rooms.push({id:key+'-'+z,name:name+' (inferred)',x:l,z,w:r-l,d,kind:'room'});
    doors.push([entry,0,1.35,0],[entry,split,1.18,0]);
    features.push({name:'Estimated entrance',kind:'exit',x:entry,z:0,outdoors:true,to:[]});
    for(const [left,right] of [[l,entry-.68],[entry+.68,r]]){
      if(right-left>.3)glazingLines.push([left,0,right,0]);
      footprints.push({kind:'partition',points:[[left,split-.06],[right,split-.06],
        [right,split+.06],[left,split+.06]]});
    }
  }
  return {way,plan,world,local,roomAt(x,z){
    const [s,t]=local(x,z);
    return rooms.find(q=>s>=q.x&&s<=q.x+q.w&&t>=q.z&&t<=q.z+q.d);
  }};
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return [];
  const mapped=[];
  for(const [way,outline] of sites){
    const points=outline.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
    const matches=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==4||h.protected||h.authored||h.edited||
        h.model||h.part||h.booked||h.reviewedShell||h.mountedFloor||h.interiorDoors||
        h.detailTier<=1||h.coverageTier<=1||h.campusArt?.mapAt||h.shattuckSurvey)continue;
      if(points.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<.75)))matches.push(h);
    }
    if(matches.length!==1)continue;
    const draft=survey(way,points);
    if(!draft)continue;
    // Survey data only. Assigning campusArt here would suppress fitShops and
    // displace public doors. Do not advertise an unwalked plan as mounted.
    matches[0].shattuckSurvey=draft;
    mapped.push(draft);
  }
  return mapped;
}
