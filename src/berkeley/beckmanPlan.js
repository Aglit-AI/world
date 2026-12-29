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
  head,toe,landing:head-sill,run:toe-head,neck:4.28,flare:26.4,stairWidth:10.6,
  rails:[-5.16,-1.80,1.80,5.16],minRises:5};
// Caltech 2024 tour p3. Four framed lights in two pairs, separated by
// the wider central stile. Photo fit only. The 2026 campus map marks
// a manual entrance. Leaf motion is a gameplay approximation.
const post=.20,leaf=(entrance.width-post)/4;
export const southBank={post,leaf,depth:.08,
  pairs:[-1,1].map((side,i)=>({x:side*(leaf+post/2),id:i?'caltech-drum-south-east-sill':'caltech-drum-south-west-sill'}))};
export const approachLoc=[34.138857,-118.125542];
export const approachYaw=Math.atan2((origin[1]-approachLoc[1])*Math.cos(origin[0]*Math.PI/180),approachLoc[0]-origin[0]);
// Stage & Seating dimensions govern. The undimensioned apron return
// (about 10 ft) and arc radii are fitted to the venue's stage diagram.
// The 16 ft 6 in and 11 ft lines are measured from downstage centre.
const ft=.3048;
export const stage={width:43*ft,opening:17*ft,rise:16*.0254,depth:24*ft,sideDepth:8*ft,lip:-10.2};
const halfStage=stage.width/2,segments=48,retreat=10*ft;
const sag=(x,rise)=>{
  const r=(halfStage*halfStage+rise*rise)/(2*rise);
  return r-Math.sqrt(Math.max(0,r*r-x*x));
};
const front=[],back=[];
for(let i=0;i<=segments;i++){
  const x=stage.width*(i/segments-.5);
  front.push([x,stage.lip-sag(x,retreat)]);
  back.push([x,stage.lip-stage.depth+sag(x,stage.depth-stage.sideDepth-retreat)]);
}
const midLine=stage.lip-16.5*ft,mainLine=stage.lip-11*ft;
const sideStart=segments-6,tread=.43;
const stepEdges=[front.slice(0,7),front.slice(sideStart)];
const treads=stepEdges.flatMap(edge=>[0,1].map(j=>{
  const a=edge.map(([x,z])=>[x,z+j*tread]),b=edge.map(([x,z])=>[x,z+(j+1)*tread]);
  return {a,b,points:a.concat(b.slice().reverse()),height:stage.rise*(2-j)/3};
}));
Object.assign(stage,{front,back,mainLine,midLine,treads,outline:front.concat(back.slice().reverse())});
// Interpolate the very same facets used for rendering (including the
// exact lip centre and both endpoints). Height is relative to orchestra.
export function stageHeight(x,z){
  if(Math.abs(x)>halfStage||z>stage.lip||z<stage.lip-stage.depth)return 0;
  const i=Math.min(segments-1,Math.max(0,Math.floor((x/stage.width+.5)*segments)));
  const t=(x-front[i][0])/(front[i+1][0]-front[i][0]);
  const rear=back[i][1]+t*(back[i+1][1]-back[i][1]);
  if(z<rear)return 0;
  const d=z-(front[i][1]+t*(front[i+1][1]-front[i][1]));
  if(d<=0)return stage.rise;
  if(Math.abs(x)<front[sideStart][0])return 0;
  return d<=tread?stage.rise*2/3:d<=2*tread?stage.rise/3:0;
}
// Live room ownership includes both stairs. Directory paints the
// actual deck separately from the contrasting step polygons.
const edge=[...treads[1].b,...front.slice(segments-sideStart,sideStart+1),...treads[3].b];
const rig='https://auditoriums.caltech.edu/beckman-auditorium/beckman-projection-rigging';
export const datum={building:'caltech-drum',revision:12,estimated:true,trainingEligible:false,
  frame:{origin,axes:'east,south',unit:'m'},sources:[plot,chart,specs,rig]};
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
      {...room('South walk',-entrance.stairWidth/2,sill,entrance.stairWidth,entrance.landing,'hall'),
        visitRings:[[[-entrance.neck/2,sill],[entrance.neck/2,sill],
          [entrance.neck/2,entrance.flare],[entrance.stairWidth/2,entrance.flare],
          [entrance.stairWidth/2,head],[-entrance.stairWidth/2,head],
          [-entrance.stairWidth/2,entrance.flare],[-entrance.neck/2,entrance.flare]]]} ,room('Lobby',-9,portalZ,18,entrance.z-portalZ,'hall'),
      {...room('Orchestra',-16,front[0][1],32,portalZ-front[0][1]),visitRings:[
        [[-16,-11.12],[-6.7,-11.12],...edge,[6.7,-11.12],[16,-11.12],[16,portalZ],[-16,portalZ]]
      ],labelAt:[0,3]},
      {...room('Stage',-halfStage,stage.lip-stage.depth,stage.width,stage.depth,'studio'),
        visitRings:[edge.concat(back.slice().reverse())],labelAt:[0,stage.lip-stage.depth*.46]}],
    doors:[...southBank.pairs.map(({x})=>[x,sill,2*leaf,0]),[-portalX,portalZ,portalWidth,0],[portalX,portalZ,portalWidth,0]],
    furniture:rows.map(r=>[r.x,r.z,r.w,.62]),
    features:[{id:'beckman-mall-steps',kind:'stairs',name:'Beckman Mall steps',x:0,z:(head+toe)/2,to:[],estimated:true,planOnly:true},
      ...southBank.pairs.map(({id,x})=>({id,kind:'exit',name:'Beckman Mall',x,z:sill,to:[],estimated:true,publicEntry:true,outdoors:true})),
      {id:'beckman-west',kind:'platform',name:'West wheelchair platform',x:-7,z:10.7,to:[],estimated:true,planOnly:true}]},
  {...datum,id:'2',floorLabel:'Balcony',y:5.6,source:chart,links:[],planOnly:true,
    rooms:[room('Balcony',-14,5,28,10)],doors:[],features:[],furniture:[]}
];
