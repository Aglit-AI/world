// The 2019 east pavilion and the original passage form one walkable
// entrance. NCPC 6176 (Feb 2017), pp. 19, 23. Public routes only.
import * as T from 'three';
import {court,grounds,plazaLift} from './washingtonGrounds.js';
import {observation} from './washingtonLift.js';
import {fixtures} from './washingtonLight.js';
import {t} from '../../../i18n.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {credit} from './artCredits.js';
import {washingtonArt,washingtonApproach} from './washingtonArt.js';
import {rooms,slope} from './washingtonLobby.js';
import {east,lobby,entry,partitions,counter,plinth,washingtonPlans,passages,ramp,screeningFloor} from './washingtonPlan.js';

const {portal,neck,north,south,half,front,edge,roof,door,leaf,lintel,approach}=east;
const steel='#494a4c',metal='#968d82',granite='#c9b9aa',glass='#bfdae1';
const source='https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/66000035.pdf#page=39';
// NPS National Register, pp. 38–39. The mosaic's designer is uncertain.
// The Lee date belongs to the speech. Shure records completion in 1994,
// while the NPS dates the lobby work separately.
const studio='https://robertshuresculptor.com/project/george-washington-monumental-portrait-relief/';
const speech='https://www.mountvernon.org/library/digitalhistory/digital-encyclopedia/article/eulogies';
const details={
  'dc-washington-shield':{
    type:'mosaic',material:'Terrazzo',year:1904,yearEvent:'installation',source,
    credits:[{id:'office-public-buildings-grounds',name:'Office of Public Buildings and Grounds',role:'installer',creator:false,source}],
    hint:'Look down opposite the marble bench in the south corridor.',
    fact:'Trace the Greek key along the terrazzo floor. Where the pattern frames the shield, the border changes colour. The Office of Public Buildings and Grounds installed these mosaics in 1904, in the passage linking the two elevator lobbies.',
    pose:[[.13,1.9,.47],[0,.02,0],77]
  },
  'dc-washington-lee':{
    type:'inscription',material:'Bronze',source:speech,
    credits:[{id:'henry-lee',name:'Henry Lee',aliases:['Light Horse Harry'],role:'orator',creator:true,source:speech}],
    hint:'Face the wall across from the marble bench in the south corridor.',
    fact:'Count the three times the word “first” appears on the wall. Henry Lee had served under Washington. On December 26, 1799, in a Philadelphia church, he used that one word to link Washington’s wartime command, his peacetime leadership and the affection of his countrymen.',
    pose:[[0,2.15,1.54],[0,2.19,0],87]
  },
  'dc-washington-shure':{
    type:'relief',material:'Bronze',artist:'Robert Shure',source:studio,
    credits:[{id:'robert-shure',name:'Robert Shure',aliases:['Skylight Studios'],role:'sculptor',creator:true,source:studio}],
    hint:'Look above the elevator doors as you leave the east passage.',
    fact:'Look for the winged stone disk above Robert Shure’s bronze portrait. It looks as old as the obelisk, yet the limestone elevator surround went up in the 1990s. Its wings echo the carvings on the monument’s early doorways.',
    pose:[[1.99,2.9,.08],[.08,3.55,0],86]
  }
};
const bronze={
  view:washingtonApproach,center:[38.88947412,-77.0353186],artist:'Jean-Antoine Houdon',
  name:'George Washington',place:'Washington Monument',type:'sculpture',material:'Bronze',
  tags:['west chamber','Houdon','Washington Monument','reproduction'],
  credits:[credit('jean-antoine-houdon','sculptor',source)],source,
  hint:'Walk around the south side of the elevator to the west alcove.',
  fact:'See the walking stick in Washington’s right hand? He looks ready to step out onto the Mall. There’s just one snag. The builders closed up the west doorway in 1884. More than a century later, this bronze copy of Jean-Antoine Houdon’s marble took its place in the old entrance.',
  pose:[[2.95,1.42,.24],[0,1.62,0],60],fixedPortraitEye:true
};
function distance(u,v){
  return Math.min(Math.hypot(Math.max(0,Math.abs(u)-portal),Math.max(0,Math.abs(v)-portal)),
    Math.hypot(Math.max(0,portal-u,u-edge),Math.max(0,Math.abs(v)-half)));
}
function glazing(parent){
  const kit=miniature(),components=[];
  function pane(id,a,b,c,d,lo,hi,collision='solid'){
    components.push({id:'dc-washington/G/'+id,first:components.length*6,count:6,collision});
    kit.surface(1,1,(u,v)=>[a+u*(b-a),lo+v*(hi-lo),c+u*(d-c),glass],false);
  }
  function finish(){
    const mesh=sheet(kit,parent,components);
    Object.assign(mesh.userData.glazing,{evidence:washingtonPlans[0].source,kind:'clear'});
    mesh.userData.lightSource=false;
    return mesh;
  }
  return {kit,components,pane,finish};
}
function hinged(group,block,{s,width:leaf}){
  const sill=screeningFloor(front,s*door);
  const pivot=new T.Group(),frame=miniature(),glasswork=glazing(pivot);
  const hinge=s*(door+leaf/2),centre=-s*leaf/2;
  pivot.position.set(front,0,hinge);
  group.add(pivot);
  for(const v of [0,-s*leaf])frame.box(steel,0,(lintel+sill)/2,v,.088,lintel-sill,.074);
  for(const y of [sill+.082,lintel-.05])frame.box(steel,0,y,centre,.091,.116,leaf);
  for(const side of [-1,1]){
    frame.box(metal,side*.114,1.09,-s*(leaf-.164),.038,.66,.04);
    for(const y of [.8,1.38])frame.box(metal,side*.06,y,-s*(leaf-.164),.117,.028,.028);
  }
  Object.assign(frame.mesh(pivot).userData,{id:'dc-washington/G/frame-'+s,
    lightSource:false,glass:false,estimated:true});
  glasswork.pane('leaf-'+s,0,0,-s*.036,-s*(leaf-.036),sill+.135,lintel-.097,'moving-leaf');
  glasswork.finish();
  const q=block(front,s*door,.096,leaf,sill-.03,lintel,'smooth',{sweepRadius:3,noGrip:true});
  const x=q.x,z=q.z-centre;
  let travel=0;
  return (u,v,h,dt)=>{
    const target=Math.abs(h)<2.8&&Math.abs(u-front)<4.3&&Math.abs(v-s*door)<2.35?1:0;
    if(travel===target)return;
    travel+=Math.max(-dt*1.8,Math.min(dt*3.7,target-travel));
    const angle=-s*Math.PI*.5*travel;
    pivot.rotation.y=angle;
    q.c=Math.cos(angle);q.s=Math.sin(angle);
    q.x=x+centre*q.s;q.z=z+centre*q.c;
  };
}

export function pavilion({x,z,base,ground,parent,store,offset}){
  // Keep the whole plinth on one datum. Only the short paved apron
  // meets the terrain, using the same slope for feet and visible stones.
  let datum=base;
  for(const u of [-7,-3,0,3,7,10,14,front,edge]){
    for(const v of [-4,0,4]){
      const g=ground(x+u,z+v);
      if(Number.isFinite(g))datum=Math.max(datum,g-slope(u)-screeningFloor(u,v));
    }
  }
  datum+=.055;
  const X=offset.x+x,Z=offset.z+z,Y=offset.y+datum;
  const group=new T.Group(),kit=miniature(true),lamps=fixtures(),{box}=kit;
  Object.assign(group.userData,handmade,{buildingId:'dc-washington',indoorArtwork:true});
  group.position.set(x,datum,z);
  parent.add(group);
  const panes=glazing(group),{pane}=panes;
  // Guide and collision use the same metre frame. Cache a single array
  // per mount. Furniture on the map alone does not block the route field.
  const obstacles=[];
  function block(a,b,w,d,lo,hi,kind='smooth',extra=kind==='smooth'?{noGrip:true,material:'glass'}:undefined){
    if(!extra?.sweepRadius&&hi>.12)obstacles.push([a,lo,b,w,hi-lo,d]);
    return store.add(solid(X+a,Z+b,w/2,d/2,0,Y+lo,Y+hi,kind,extra));
  }
  function floor(a,b,c,d,level,color){
    kit.surface(1,1,(i,j)=>{
      const u=a+i*(b-a),v=c+j*(d-c);
      return [u,level(u,v),v,color];
    },false);
  }
  function ceiling(a,b,c,d,lo,color,hi=lo+.17){
    box(color,(a+b)/2,(hi+lo)/2,(c+d)/2,b-a,hi-lo,d-c);
    block((a+b)/2,(c+d)/2,b-a,d-c,lo,hi,'roof');
  }
  rooms({kit,block,pane,floor,lamps,ceiling,apron});
  // Return the two narrow strips of stone into the opening, below
  // the tapered face. No front wall or collision plane crosses it.
  for(const s of [-1,1]){
    box('#dad0c1',portal-.098,1.454,s*(east.jamb+.073),.185,3.07,.146);
    box(metal,portal-.018,1.224,s*(east.jamb+.039),.084,2.448,.082);
  }
  const h=3.81;
  ceiling(portal-.08,neck,north,south,h-.18,steel,h);
  box('#b8aea2',(portal+neck)/2,-.35,(south+north)/2,neck-portal,.69,south-north);
  for(const v of [north,south]){
    box(steel,(portal+neck)/2-.035,h/2,v,neck-portal+.2,h,.112);
    block((portal+neck)/2,v,neck-portal,.112,0,h,'wall');
  }
  for(const [a,b] of [[-half,north],[south,half]]){
    box(steel,neck,roof/2,(a+b)/2,.131,roof,b-a);
    block(neck,(a+b)/2,.131,b-a,0,roof,'wall');
  }
  box(steel,neck,(roof+h)/2,(north+south)/2,.131,roof-h,south-north);
  block(neck,(north+south)/2,.131,south-north,h,roof,'wall');
  // The structural slab must stay below the lowered entrance landing.
  box(granite,(neck+edge)/2,-.41-ramp.rise/2,0,edge-neck,.808-ramp.rise,half*2);
  // Skirts meet the unchanged frame under the screen, divider and sill.
  const toe=(a,b,w,d)=>box(steel,a,-ramp.rise/2,b,w,ramp.rise,d);
  toe((ramp.x+edge)/2,-half,edge-ramp.x,.126);
  toe(ramp.x,(-half+ramp.crest)/2,.085,half+ramp.crest);
  toe((front+edge)/2,-half+.271,edge-front,.084);
  toe(edge,-half+.17,.24,.396);
  toe(front,-(half+door+leaf/2)/2,.096,half-door-leaf/2);
  toe(front,0,.19,2*(door-leaf/2));
  for(const a of [door-leaf/2,door+leaf/2])toe(front,-a,.132,.09);
  const rows=[.117,1.257,lintel,3.76,4.927],span=(edge-neck)/5;
  for(const s of [-1,1]){
    const v=s*half;
    for(let i=0;i<=5;i++){
      const a=neck+i*span;
      box(steel,a,roof/2,v,.086,roof,.126);
      if(i===5)break;
      for(let j=1;j<rows.length;j++)pane('side-'+s+'-'+i+'-'+j,a,a+span,v,v,rows[j-1],rows[j]);
    }
    for(const y of rows)box(steel,(neck+edge)/2,y,v,edge-neck,.069,.137);
    for(const y of [.102,roof-.254])box(steel,(neck+edge)/2,y,v,edge-neck,y<1?.204:.508,.162);
    block((neck+edge)/2,v,edge-neck,.14,0,roof);
    // Exposed pale metal return around the entire east face.
    box(metal,edge,roof/2,v-s*.17,.24,roof,.396);
    block(edge,v-s*.17,.24,.396,0,roof,'wall');
    // NPS wamoentrance960.jpg. Screen returns run up to the canopy,
    // behind the pale corner trim and outside the moving hardware.
    const screen=v-s*.271,top=roof-.476;
    box(steel,(front+edge)/2,top/2,screen,edge-front,top,.084);
    block((front+edge)/2,screen,edge-front,.084,0,top,'wall');
    for(const y of rows.slice(1,-1))
      box('#343638',(front+edge)/2,y,screen-s*.047,edge-front,.045,.018);
    box('#635e58',(front+edge)/2,.135,screen-s*.052,edge-front,.27,.025);
    for(const a of [door-leaf/2,door+leaf/2])box(steel,front,2.46,s*a,.132,4.92,.09);
    block(front,s*(half+door+leaf/2)/2, .096,half-door-leaf/2,0,lintel,'wall');
    // Close the two 47 cm voids above the fixed jamb returns. The front
    // contact already spans this height and stops outside the leaf sweep.
    box(steel,front,rows[4]/2,s*(half+door+leaf/2)/2,.096,rows[4],half-door-leaf/2);
    lamps.wall(kit,s);
  }
  const opening=door-leaf/2;
  for(const v of [-opening/2,0,opening/2])box(steel,front,2.465,v,.122,4.93,.066);
  for(let i=0;i<4;i++)for(let j=1;j<rows.length;j++){
    pane('east-'+i+'-'+j,front,front,-opening+i*opening/2,-opening+(i+1)*opening/2,j===1 ? .268 : rows[j-1],rows[j]);
  }
  for(const s of [-1,1])for(let j=3;j<rows.length;j++)
    pane('overdoor-'+s+'-'+j,front,front,s*opening,s*(door+leaf/2),rows[j-1],rows[j]);
  for(const y of rows)box(steel,front,y,0,.145,.071,y<lintel?2*opening:2*half);
  // Four dressed granite sill blocks, clear of the two jambs.
  box(steel,front,.132,0,.17,.264,2*opening);
  for(let i=0;i<4;i++)
    box(i%2?'#79736b':'#736f68',front,.134,(i-1.5)*opening/2,.19,.268,opening/2-.009);
  box(steel,front,5.17,0,.172,.55,2*half);
  block(front,0,.19,2*opening,0,.268,'wall');
  block(front,0,.105,2*opening,.268,lintel);
  block(front,0,.133,2*half,lintel,roof);
  box(metal,edge,roof-.238,0,.24,.476,2*half);
  for(let i=0;i<5;i++){
    const a=neck+i*span;
    box(steel,a,roof-.23,0,.118,.39,2*half);
    for(let j=0;j<4;j++){
      const v=-half+j*half/2;
      panes.components.push({id:'dc-washington/G/roof-'+i+'-'+j,first:panes.components.length*6,count:6,collision:'solid'});
      panes.kit.surface(1,1,(u,t)=>[a+span*u,roof-.048,v+t*half/2,glass],false);
    }
  }
  for(const v of [-half/2,0,half/2])box(steel,(neck+edge)/2,roof-.109,v,edge-neck,.155,.071);
  block((neck+edge)/2,0,edge-neck,half*2,roof-.433,roof,'roof');
  for(const [i,[a,b,w,d]] of partitions.entries()){
    if(i<2){
      box('#a39a8e',a,1.385,b,w,2.77,d);
      box(steel,a,2.77,b,w+.018,.065,d+.018);
      block(a,b,w,d,0,2.803,'wall');
    }else{
      pane('divider-'+i,a-(w>d?w/2:0),a+(w>d?w/2:0),b-(w>d?0:d/2),b+(w>d?0:d/2),.046,2.25);
      for(const y of [.049,1.01,2.25])box(steel,a,y,b,w,.052,d);
      for(let j=-2;j<=2;j++)box(steel,a+(w>d?j*w/4:0),1.125,b+(w>d?0:j*d/4),.052,2.25,.052);
      block(a,b,w,d,0,2.25);
    }
  }
  const [cx,cz,cw,cd]=counter;
  box(metal,cx,.471,cz,cw,.942,cd);
  box(granite,cx,.95,cz,cw+.06,.065,cd+.06);
  block(...counter,0,.98,'thing');
  const doors=passages.map(p=>{
    const inset=(leaf-p.clear)/2;
    // The open hinge is on the outside jamb. Keep the public clear
    // segment centred on the same point used by both maps.
    for(const v of [-1,1]){
      const z=p.z+v*(leaf-inset)/2;
      const width=v===p.s?inset-.096:inset;
      if(width<=.0001)continue;
      const jamb=z+v*(inset-width)/2;
      const low=screeningFloor(front,p.z);
      box(steel,front,(lintel+low)/2,jamb,.114,lintel-low,width);
      block(front,jamb,.114,width,low,lintel,'wall');
    }
    // Fixed access review uses the leaf at full travel. Gameplay still
    // uses the rotating solid installed by hinged().
    const sill=screeningFloor(front,p.z);
    obstacles.push([front+p.width/2,sill-.03,p.z+p.s*p.width/2,p.width,lintel-sill+.03,.096]);
    return hinged(group,block,p);
  });
  const curtain=panes.finish();
  const end=[];
  for(let j=0;j<=12;j++){
    const g=ground(x+approach,z-half+2*half*j/12);
    end.push(Number.isFinite(g)?g-datum+plazaLift:0);
  }
  function apron(u,v){
    const k=Math.max(0,Math.min(12,(v+half)*6/half)),i=Math.min(11,Math.floor(k));
    // Match the two paving triangles split along (1,0) to (0,1).
    // Blend the two landing vertices and two street vertices using
    // the exact diagonal emitted by miniature.surface.
    const t=(u-edge)/(approach-edge),farWeight=Math.max(0,t+(k-i)-1);
    const near=j=>screeningFloor(edge,-half+j*half/6);
    return (1-t-(k-i)+farWeight)*near(i)+(k-i-farWeight)*near(i+1)+
      (t-farWeight)*end[i]+farWeight*end[i+1];
  }
  const opaque=kit.mesh(group);
  Object.assign(opaque.userData,{id:'dc-washington/G/opaque',glass:false,lightSource:false,
    estimated:true,trainingEligible:false});
  lamps.install(group,opaque,curtain);
  parent.addEventListener('removed',()=>group.traverse(o=>o.material?.dispose()));
  const plan=washingtonPlans[0];
  const roomsByName=['West','WestLobby','South','EastLobby','Portal','Threshold','Passage','Glass'];
  const featuresByName=['Entrance','Exit',null,'LiftWest','LiftEast'];
  const plans=[{...plan,floorLabel:t('art.washingtonGround',plan.floorLabel),rooms:plan.rooms.map((r,i)=>({...r,name:t('art.washington'+roomsByName[i],r.name)})),
    features:plan.features.map((f,i)=>({...f,name:t(featuresByName[i]?'art.washington'+featuresByName[i]:'art.'+f.id+'.name',f.name)}))}];
  const exhibit={...handmade,group,id:'dc-washington-houdon',work:bronze,x:x+plinth[0],z,
    radius:3.36,viewBase:datum-east.drop};
  // Latitude and longitude follow the existing shaft datum. The approach
  // stays outside the pavilion, even for a Journal return to the gallery.
  const art=new Map();
  for(const mark of washingtonArt){
    const {id,name,terms}=mark;
    const work={...details[id],name:t('art.'+id+'.name',name),place:'Washington Monument',
      tags:[terms],view:washingtonApproach,fixedPortraitEye:true,
      center:[38.88947412-mark.z/111195,-77.03524391+mark.x/86550]};
    art.set(id,{...handmade,group,id,work,x:x+mark.x,z:z+mark.z,radius:2.4,viewBase:datum-east.drop});
  }
  function artwork(u,v){
    if(u< -3.24&&Math.abs(v)<.91)return exhibit;
    // Keep the east return threshold and bench clear. Stand on either
    // side of the floor panel to inspect the wall or the mosaic.
    if(u>2.35&&u<3.75&&Math.abs(v)<.94)return art.get('dc-washington-shure');
    if(v<1.97||v>3.03||Math.abs(u)>1.26)return null;
    return art.get(u<-.38?'dc-washington-lee':'dc-washington-shield');
  }
  let last=0,lift;
  parent.addEventListener('removed',()=>lift?.dispose());
  const inside=(parts,u,v)=>parts.some(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d);
  const wind=grounds({x,z,ground,parent,store,offset});
  parent.userData.monumentVisit={
    update(a,b,y){
      const now=performance.now(),dt=Math.min(.08,(now-last)/1000);last=now;
      wind(now);
      lift?.tick(a-X,b-Z,y-Y);
      for(const move of doors)move(a-X,b-Z,y-Y,dt);
    },
    surface(a,b,y){
      const u=a-X,v=b-Z;
      const deck=lift?.surface(u,v,y-Y);
      if(deck!=null)return Y+deck;
      if(y>Y+roof-.6||y<Y-2||u< -portal||u>approach||Math.abs(v)>half)return;
      if(u>=edge)return Y+apron(u,v);
      if(u>=neck)return Y+screeningFloor(u,v);
      if(inside(lobby,u,v)||inside(entry,u,v))return Y+slope(u);
    },
    mapAt(a,b,y){
      const u=a-X,v=b-Z;
      const ground=y<=Y+roof-.6&&y>=Y-1&&(inside(lobby,u,v)||inside(entry,u,v))&&
        !(u>=portal-.08&&u<neck&&y>=Y+h-.18);
      const here=lift?.locate(u,v,y-Y,ground);
      if(!here)return;
      const label=t('art.washingtonEntry','Washington Monument');
      return {...here,building:plan.building,name:label,room:here.room||label,
        estimated:true,partial:true,trainingEligible:false,
        exhibit:here.id==='G'&&Math.abs(y-Y+east.drop)<.45?artwork(u,v):null,
        orientation:'West boarding · East return · 500 ft observation level'};
    }
  };
  return {datum,lid:4.87,head:east.head,jamb:east.jamb,
    shaft(r,top,join,shoulder,apex){
      shaft(group,r,top,join,shoulder);
      lift=observation(group,block,plans[0],obstacles,Y,shoulder,top,apex);
    }};
}
pavilion.court=court;
pavilion.distance=distance;
pavilion.approach=approach;
pavilion.half=half;

// One shell, including the real void on the east face. Typical two-foot
// courses (NPS seismic assessment, 2012, p. 5). Bond and colour change
// at the historical 150 ft bed joint. Block lengths are estimates.
function shaft(group,r,top,join,shoulder){
  const kit=miniature(),width=y=>r+(top-r)*y/shoulder;
  const light='#eee3d1',dark='#e6daca';
  function panel(side,lo,hi,left,right,tint){
    kit.surface(1,1,(u,v)=>{
      const y=lo+(hi-lo)*v,a=width(y),b=(left??-a)*(1-u)+(right??a)*u;
      const [x,z]=side===0?[a,b]:side===1?[b,-a]:side===2?[-a,-b]:[-b,a];
      return [x,y,z,tint];
    },false);
  }
  for(let i=0;i<4;i++){
    if(i===0){
      panel(i,0,east.head,null,-east.jamb,light);
      panel(i,0,east.head,east.jamb,null,light);
    }
    panel(i,i===0?east.head:0,join,null,null,light);
    panel(i,join,shoulder,null,null,dark);
  }
  const stone=kit.mesh(group),m=stone.material;
  Object.assign(stone.userData,{id:'dc-washington/shaft',glass:false,lightSource:false,estimated:true});
  m.customProgramCacheKey=()=> 'washington-marble-1';
  m.onBeforeCompile=shader=>{
    shader.uniforms.bondJoint={value:join};
    shader.vertexShader='varying vec2 marble;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n marble=vec2(abs(normal.x)>.5?position.z:position.x,position.y);');
    shader.fragmentShader='varying vec2 marble; uniform float bondJoint;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
      #include <color_fragment>
      {
        float y=(marble.y-bondJoint)/.6096;
        float row=floor(y),unit=1.8288;
        float x=marble.x+30.;
        // Irregular coursed ashlar at the entrance. A header and a
        // stretcher in each repeating unit of the upper Flemish bond.
        float split=.6096;
        if(y<0.){
          x+=fract(row*.38197)*unit;
          split=.72+.59*fract(row*.23607+floor(x/unit)*.61803);
        }else x+=mod(row,2.)*.9144;
        float a=mod(x,unit);
        float seam=min(min(a,unit-a),abs(a-split));
        float gap=min(seam,(.5-abs(fract(y)-.5))*.6096);
        float texel=max(.0001,max(fwidth(marble.x),fwidth(marble.y)));
        float joint=(y<0.?.004:.008);
        float grout=(1.-smoothstep(0.,joint+texel,gap))*joint/(joint+texel);
        float block=floor(x/unit)*2.+step(split,a);
        float tone=fract(block*.4142+row*.61803)-.5;
        diffuseColor.rgb*=1.+(1.-smoothstep(.05,.36,texel))*(.072*tone-.24*grout);
      }`);
  };
}
