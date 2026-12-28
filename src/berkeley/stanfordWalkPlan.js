// West plaza only. Existing scene estimates in metres east/south, not survey data.
export const garden={
  revision:'stanford-west-4',
  origin:[37.443,-122.172],offset:[-26,121],
  rim:[[-14,-30],[-2,-30],[-2,-24],[4,-24],[4,-20],[8,-20],
    [8,31],[12,31],[12,40],[-8,40],[-8,-.8],[-11.3,-.8],[-11.3,-3],[-14,-3]],
  pool:[-2,-16,6.6,8.6],rows:[3,23,36],tables:[[5,29],[9,34],[-5,29]]
};

// Estimated fixture positions shared by the plaza renderer and visitor map.
// Only the luminous insert uses the light material. No glass specification.
export const lamps=[-1,1].flatMap(side=>garden.rows.map(row=>({
  id:'stanford-shopping/lamp-'+(side<0?'west-':'east-')+row,
  center:[5.93*side,row+2.58],height:4.24,lightSource:true,glass:null,slot:'lights'
})));
