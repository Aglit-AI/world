// West plaza only. Existing scene estimates in metres east/south, not survey data.
export const garden={
  revision:'stanford-west-6',
  origin:[37.443,-122.172],offset:[-26,121],
  rim:[[-14,-30],[-2,-30],[-2,-24],[4,-24],[4,-20],[8,-20],
    [8,31],[12,31],[12,40],[-8,40],[-8,-.8],[-11.3,-.8],[-11.3,-3],[-14,-3]],
  // map-ref: stanford-west-pool · outdoor ground only, reviewed 2026-12-28.
  // Simon Garden Walk (May 2024), p.1, zones 8–9: context only.
  // https://assets.simon.com/htmlcontent/garden%20walk%20map%20(1).pdf
  // Esri World Imagery z20/406520/168435, north up. Apple facade
  // 360431197→195, checked at 5907479365. Approximate coping inside
  // the dark island. Water extent and finish remain artist estimates.
  // Clockwise in east/south metres. Keep a dry margin on the north walk.
  basin:{rim:[[-8.6,-21.7],[1.6,-21.7],[3.8,-19.5],[-8.6,-13.4]],
    id:'stanford-shopping/west-pool',glass:false,lightSource:false,
    sourceRevision:'stanford-west-6',estimated:true},
  // © OpenStreetMap contributors (ODbL), way 625690498, nodes
  // 5907479359, 5907479356, 5907479360. The first is a dry viewpoint.
  poolWalk:[[37.4420093,-122.1723716],[37.4420704,-122.1722402],[37.4420854,-122.1722117]],
  rows:[3,23,36],tables:[[5,29],[9,34],[-5,29]]
};

// Estimated fixture positions shared by the plaza renderer and visitor map.
// Only the luminous insert uses the light material. No glass specification.
export const lamps=[-1,1].flatMap(side=>garden.rows.map(row=>({
  id:'stanford-shopping/lamp-'+(side<0?'west-':'east-')+row,
  center:[5.93*side,row+2.58],height:4.24,lightSource:true,glass:null,slot:'lights'
})));

// The west edge of the plaza has 2 m paving bays. Preserve the same
// outline for vegetation suppression and the north-up directory.
export function plazaOutline(rim,sill,point){
  const result=rim.map(point);
  if(sill){
    const i=rim.findIndex(([a,b])=>a===-8&&b===-.8);
    if(i>=0)result.splice(i,0,point([-7.8,19]),...sill.slice().reverse(),point([-7.8,11]));
  }
  return result;
}
