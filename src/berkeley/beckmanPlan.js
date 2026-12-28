// Beckman Auditorium, Pasadena, CA. Metres east and south of the drum.
// Public venue plot, NOT a survey. Room extents and row radii are estimates.
const plot='https://auditoriums.caltech.edu/documents/22112/beckman_house_venue.pdf';
const chart='https://events.caltech.edu/documents/6711/seating-chart-beckman-auditorium.pdf';
const specs='https://auditoriums.caltech.edu/beckman-auditorium/beckman-stage-seating';
export const origin=[34.139190,-118.125539],radius=23,house=120*.3048/2;
// OSM 1158011065 (steps) meets 44635115 (concrete walk) at
// 34.1389005,-118.125542. Keep a level margin inside the south path
// junction at 34.1388578,-118.1255415. Axis snapped to the modeled bay.
const sill=radius*Math.cos(Math.PI/32),head=32.23,toe=36.30;
export const entrance={z:sill,width:2*radius*Math.sin(Math.PI/32)-.4,
  head,toe,landing:head-sill,run:toe-head,stairWidth:4.28};
export const approachLoc=[34.138857,-118.125542];
export const approachYaw=Math.atan2((origin[1]-approachLoc[1])*Math.cos(origin[0]*Math.PI/180),approachLoc[0]-origin[0]);
export const stage={width:43*.3048,opening:17*.3048,rise:16*.0254,depth:24*.3048,lip:-10.2};
export const datum={building:'caltech-drum',revision:7,estimated:true,trainingEligible:false,
  frame:{origin,axes:'east,south',unit:'m'},sources:[plot,chart,specs]};
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
// Printed chart is south-up. Facing north toward the stage, the odd
// numbers and west wheelchair platform are on the player's left.
const letters='ABCDEFGHJKLMNOPRSTUVWX';
const middle=[6,7,8,8,9,9,10,11,11,12,12,12,13,13,13,13,13,13,13,13,13,13];
const inner=[6,6,7,8,8,8,9,9,10,10,11,11,11,11,12,12,12,12,12,12,12,13];
const outer=[4,5,5,5,6,6,6,6,6,6,6,5,5,5,4,3,2,1,0,0,0,0];
export const portalWidth=2,portalHead=2.8,portalAngle=.254,portalX=house*Math.sin(portalAngle),portalZ=house*Math.cos(portalAngle);
export const rows=[];
for(let k=0;k<letters.length;k++){
  const pitch=.51,aisle=1.16;
  for(let j=-2;j<=2;j++){
    const seats=[outer[k],k>=20?0:inner[k],middle[k],inner[k],outer[k]][j+2];
    if(!seats)continue;
    const x=Math.sign(j)*((middle[k]+seats)*pitch/2+aisle+(Math.abs(j)===2?inner[k]*pitch+aisle:0));
    const z=stage.lip+4*.3048+k*.985-x*x*.022;
    const a=Math.atan(.044*x);
    rows.push({id:'orchestra-'+letters[k]+'-'+(j+2),x,z,a,w:seats*pitch/Math.cos(a),seats});
  }
}
export const beckmanPlans=[
  {...datum,id:'1',floorLabel:'Orchestra',y:0,source:plot,links:[],
    rooms:[room('South steps',-entrance.stairWidth/2,entrance.head,entrance.stairWidth,entrance.run,'stairs'),
      room('South walk',-entrance.stairWidth/2,entrance.z,entrance.stairWidth,entrance.landing,'hall'),room('Lobby',-9,portalZ,18,entrance.z-portalZ,'hall'),
      room('Orchestra',-16,-10.2,32,portalZ+10.2),room('Stage',-stage.width/2,stage.lip-stage.depth,stage.width,stage.depth,'studio')],
    doors:[[0,entrance.z,entrance.width,0],[-portalX,portalZ,portalWidth,0],[portalX,portalZ,portalWidth,0]],
    furniture:rows.map(r=>[r.x,r.z,r.w,.62]),
    features:[{id:'beckman-mall-steps',kind:'stairs',name:'Beckman Mall steps',x:0,z:(head+toe)/2,to:[],estimated:true,planOnly:true},
      {id:'beckman-south',kind:'exit',name:'South doors · Beckman Mall',x:0,z:entrance.z,to:[],estimated:true,planOnly:true},
      {id:'beckman-west',kind:'platform',name:'West wheelchair platform',x:-7,z:10.7,to:[],estimated:true,planOnly:true}]},
  {...datum,id:'2',floorLabel:'Balcony',y:5.6,source:chart,links:[],planOnly:true,
    rooms:[room('Balcony',-14,5,28,10)],doors:[],features:[],furniture:[]}
];
