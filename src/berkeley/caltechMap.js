// North-up site study. OpenFreeMap 14/2815/6537 (OSM contributors),
// April 2026 accessibility map, auditorium house plot and seating chart.
// No routing or position changes from browsing a diagram.
import {t} from '../i18n.js';
import {balconyRows,flights,strip,suites,beckmanPlans,southBank,approachLoc,approachYaw,entrance,portalX,portalZ,portalWidth,portalAngle,house as houseRadius,radius,rows,stage} from './beckmanPlan.js';
import {hall9,hallB,hallFrame,hallApproach} from './caltechHallPlan.js';
import {ramoSouth,baxterWest} from './caltechBaxter.js';
import {eastSteps,parsonsEast,riserAt} from './caltechParsons.js';
import {gardenView,gardenGates,gardenBoundary,gardenThrough,sanPasqual} from './caltechGardenBounds.js';
import {gardenAxis,gardenPitch,dabneyStops,dabneyPath} from './caltechDabney.js';
import {caltechSites} from './caltech.js';
import {projection} from '../worlds/earth/geography/projection.js';

const site='https://www.caltech.edu/documents/14/2026_Accessibility_Map.pdf';
const chart='https://events.caltech.edu/documents/6711/seating-chart-beckman-auditorium.pdf';
const house='https://auditoriums.caltech.edu/documents/22112/beckman_house_venue.pdf';
const frame=projection();
frame.center(34.139190,-118.125539);
const stops=dabneyStops(frame.span/4096);
const revision='caltech-house-13';
// OSM way 44635126. No mapped spur from the walk to either stair.
const gatesWalk=[[34.137691,-118.1257444],[34.137205,-118.1257362]];
// One metric registration for both views. The April 2026 sheet puts
// the bend about 12 m north of the east gate. Project its station onto
// way 44635126 without drawing a link to either of the stair flights.
const gatesCenter=[(2815+parsonsEast[0]/4096-frame.ox)*frame.span,
  (6537+parsonsEast[1]/4096-frame.oz)*frame.span];
const gatesUnit=Math.hypot(79,1);
function gatesOffset(along,out){
  return [(along+79*out)/gatesUnit,(79*along-out)/gatesUnit];
}
function gatesRelative(lat,lon){
  const [u,v]=frame.position(lat,lon);
  return [u-gatesCenter[0],v-gatesCenter[1]];
}
const eastPath=gatesWalk.map(p=>gatesRelative(...p));
const alongGate=([u,v])=>(u+79*v)/gatesUnit;
const turnFraction=(-12-alongGate(eastPath[0]))/(alongGate(eastPath[1])-alongGate(eastPath[0]));
const gatesBend=eastPath[0].map((v,i)=>v+(eastPath[1][i]-v)*turnFraction);
const gatesLanding=gatesOffset(0,eastSteps.depth/2);
// The access sheet's blue segment heads east to the next walk.
// Only the directory uses this estimated alignment. The path continuing
// south past the stairs is a general footway, shown in gray.
const gatesCrossing=[[34.137663,-118.125563],[34.137206,-118.125547]];
const [upper,lower]=gatesCrossing.map(p=>gatesRelative(...p));
const bearingSlope=8.27/40.86;
const crossT=(gatesBend[1]-upper[1]+bearingSlope*(upper[0]-gatesBend[0]))/
  (lower[1]-upper[1]-bearingSlope*(lower[0]-upper[0]));
const gatesJoin=upper.map((v,i)=>v+crossT*(lower[i]-v));
const loc=approachLoc;
const names=['Beckman Auditorium','Beckman Labs','Baxter Hall','Parsons-Gates','Dabney Hall','Caltech Hall'];
const plans=[
  {id:'grounds',label:t('caltech.grounds','Campus'),source:site},
  {id:'orchestra',label:t('caltech.main','Main floor'),source:house},
  {id:'balcony',label:t('caltech.balcony','Balcony'),source:chart},
  {id:'hall9',label:t('caltech.hallStudy9','Hall · 9 · Study'),source:hall9.source},
  {id:'hallB',label:t('caltech.hallStacksB','Hall · B · Collections'),source:hallB.source},
  {id:'ramo',label:'Ramo',source:'https://auditoriums.caltech.edu/ramo-auditorium/ramo-stage-seating'},
  {id:'dabney',label:'Dabney',source:'https://octech.clubs.caltech.edu/concerts'},
  {id:'baxter',label:'Baxter',source:'https://auditoriums.caltech.edu/ramo-auditorium/ramo-accessibility'},
  {id:'parsons',label:'Gates',source:site},
  {id:'dabney1',label:'Dabney · 1',source:'https://library.caltech.edu/ld.php?content_id=67021769'},
  {id:'dabneyB',label:'Dabney · B',source:'https://library.caltech.edu/ld.php?content_id=67021785'}
];
export const campus={
  name:t('caltech.map','Caltech · Campus and Beckman Auditorium'),category:'Campuses',
  loc,resume:true,view:true,yaw:approachYaw,
  key:'caltech california institute of technology pasadena parsons gates campus map garden of associates dabney lounge dabney library first floor baxter ramo auditorium caltech hall library basement ninth floor biblioteca plano beckman auditorium mall seating balcony orchestra auditorio balcon platea',
  directory:{id:'caltech',revision,city:'Pasadena',plans,render}
};

// Only the walked south entrance and main level are a draft destination.
// Both levels use the mounted drum frame.
const main=beckmanPlans.find(f=>f.id==='1'&&!f.planOnly);
export const beckmanDraft=main&&{
  ...campus,name:'Caltech · Beckman Auditorium',buildingId:main.building,
  floorMapId:main.building,mapRevision:main.revision,floorId:main.id,
  tier:0,status:'draft',draftFloor:true
};

function render(back,player){
  const box=document.createElement('section');
  box.style.cssText='font:14px/1.4 var(--f-body);color:var(--ink);padding:4px';
  const add=(tag,label='',parent=box)=>{
    const el=document.createElement(tag);el.textContent=label;parent.append(el);return el;
  };
  const tabs=add('nav');
  tabs.style.cssText='display:flex;gap:4px;flex-wrap:wrap';
  const buttons=plans.map((plan,i)=>{
    const btn=add('button',plan.label,tabs);
    btn.className='atlas-filter';btn.type='button';btn.style.cssText='flex:1 0 29%;min-height:44px';
    btn.onclick=()=>show(i);return btn;
  });
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 320 280');svg.setAttribute('role','img');
  svg.style.cssText='display:block;width:100%;background:#f7f2e6;margin:8px 0;border-radius:10px';
  box.append(svg);
  const caption=add('strong');caption.setAttribute('aria-live','polite');
  const note=add('p'),link=add('a','Caltech ↗');
  link.target='_blank';link.rel='noopener noreferrer';
  const close=add('button',t('mall.back','Back to results'));
  close.type='button';close.className='atlas-option';close.onclick=back;
  function draw(tag,attrs){
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    svg.append(node);return node;
  }
  const text=(x,y,label,anchor='middle')=>{
    draw('text',{x,y,fill:'#223743','font-size':11,'font-weight':650,'text-anchor':anchor}).textContent=label;
  };
  const line=(points,color='#478197',width=2)=>draw('polyline',{points:points.join(' '),fill:'none',stroke:color,'stroke-width':width,'stroke-linejoin':'round'});
  function grounds(){
    const point=(lat,lon)=>{
      const [x,z]=frame.position(lat,lon);
      return [159+x*.83,31+z*.83];
    };
    const coords=caltechSites.map(([,lat,lon])=>point(lat,lon));
    const fill='#d5bea0';
    const [cx,cy]=coords[0];
    draw('circle',{cx,cy,r:19.2,fill});
    draw('circle',{cx,cy,r:27,stroke:'#478197','stroke-width':2,fill:'none'});
    const [wx,wz]=coords[1],[ex,ez]=coords[2];
    draw('rect',{x:wx+16,y:wz-36,width:ex-wx-32,height:76,fill:'#c5d8a8'});
    // OpenFreeMap, OSM contributors, tile 14/2815/6537 (4096 extent).
    // Project the same outlines as the exterior, including Hall's west
    // stair projection, connecting neck and octagonal reading room.
    const tilePoint=(x,y)=>point(Math.atan(Math.sinh(Math.PI*(1-(6537+y/4096)/8192)))*180/Math.PI,
      (2815+x/4096)*360/16384-180);
    const outline=ring=>draw('polygon',{points:ring.map(p=>tilePoint(...p)).join(' '),fill});
    outline([[3898,1081],[3961,1081],[3961,1265],[3898,1265]]);
    outline([[4035,1081],[4094,1081],[4094,1264],[4034,1264]]);
    outline([[3910,1373],[3945,1372],[3946,1451],[3910,1452]]);
    const [gx,gy]=tilePoint(...parsonsEast),extent=riserAt(eastSteps.n-1)*.83;
    draw('rect',{x:gx,y:gy-extent,width:eastSteps.depth*.83,height:2*extent,
      fill:'#997c59',transform:'rotate(-.725 '+gx+' '+gy+')'});
    outline([[4005,1371],[4036,1371],[4036,1430],[4093,1430],[4093,1451],[4005,1451]]);
    outline([[3860,1500],[3908,1500],[3908,1515],[3913,1515],[3913,1520],[3918,1520],
      [3918,1516],[3926,1508],[3938,1508],[3947,1517],[3947,1529],[3938,1538],
      [3926,1538],[3918,1529],[3917,1527],[3914,1527],[3914,1531],[3908,1531],
      [3908,1545],[3860,1545],[3860,1530],[3858,1530],[3858,1532],[3851,1532],
      [3852,1523],[3851,1513],[3858,1513],[3858,1516],[3860,1516]]);
    const [pondX,pondY]=tilePoint(3949,1509);
    draw('rect',{x:pondX,y:pondY,width:29,height:11,fill:'#8fcdd5'});
    const path=(...pts)=>line(pts.map(p=>point(...p)));
    path([34.138884,-118.125687],[34.137779,-118.125692],[34.137703,-118.125601],gatesWalk[0]);
    const campusGates=([dx,dz])=>[gx+dx*.83,gy+dz*.83];
    line([eastPath[0],gatesBend,gatesJoin].map(campusGates));
    line([gatesBend,eastPath[1]].map(campusGates),'#817768',1.5);
    path([34.138884,-118.125408],[34.137779,-118.125408],[34.137668,-118.125404]);
    path(...gatesCrossing,gatesWalk[1],[34.137175,-118.125778],[34.137175,-118.125907],[34.136953,-118.125907]);
    for(const [dx,dz] of [gatesBend,gatesLanding])
      draw('circle',{cx:gx+dx*.83,cy:gy+dz*.83,r:1.5,fill:'#2b5456',stroke:'white','stroke-width':.5});
    line([tilePoint(4020,1271),tilePoint(4030,1273),tilePoint(4103,1273)]);
    line(dabneyPath.map(p=>tilePoint(...p)));
    line([tilePoint(...stops.hall),tilePoint(4020,1505)]);
    for(const mark of [ramoSouth,baxterWest,stops.hall,stops.library]){
      const [x,y]=tilePoint(...mark);
      draw('circle',{cx:x,cy:y,r:1.8,fill:'#2b5456'});
    }
    line(gardenBoundary.map(p=>tilePoint(...p)),'#886f52',1.3);
    line(gardenThrough.map(p=>tilePoint(...p)));
    const [vx,vy]=tilePoint(...gardenView);
    draw('rect',{x:vx-2.3,y:vy-2.3,width:4.6,height:4.6,fill:'#14705e'});
    // Public covered walks, outside the enclosed first floor. No
    // shortcut through the library, stair projection or pavilion.
    line([tilePoint(4020,1505),tilePoint(3855,1504),tilePoint(3855,1488),tilePoint(3832,1488)]);
    line([tilePoint(4020,1541),tilePoint(3859,1541),tilePoint(3844,1540)]);
    line([tilePoint(3855,1504),tilePoint(3846,1504),tilePoint(3847,1540)]);
    // map-ref: caltech-hall-west · outside level 1 only. Same local metres
    // as the arcade, projected from the structural anchor, not annex centre.
    const [hx,hz]=point(34.136875,-118.126137);
    const {x:door,inset,depth,half,run}=hallApproach;
    const ramp=a=>[hx+(door+a)*.83,hz-(inset+.12+depth/2)*.83];
    line([ramp(-half-run),ramp(half+run)],'#8a5b3c',1.6);
    line([ramp(-half),ramp(half)],'#294b48',2.4);
    path([34.136953,-118.125654],[34.136793,-118.125654]);
    path([34.138547,-118.125692],[34.138547,-118.125408]);
    line(sanPasqual.map(p=>tilePoint(...p)));
    line([tilePoint(...sanPasqual[3]),tilePoint(4020.39,1344.04),tilePoint(...stops.library)]);
    line([tilePoint(4020.39,1344.04),tilePoint(...gardenGates[0])]);
    line([tilePoint(...gardenGates[1]),tilePoint(...gardenThrough[1])]);
    text(8,18,'N ↑','start');
    for(const [i,[x,y]] of coords.entries()){
      const left=i===1||i===3||i===5;
      const edge=left?x-(i===5?24:17):x+(i===0?30:i===4?26:17);
      text(edge,y+4,names[i],left?'end':'start');
    }
    text(205,154,'Beckman Mall','start');
    // Same door and stair limits as the orchestra view and the world.
    const southPoint=z=>[cx,cy+.83*z];
    line([southPoint(entrance.z),southPoint(entrance.head)],'#957a56',3);
    line([southPoint(entrance.head),southPoint(entrance.toe)],'#674e35',3);
    line([[3968,1070],[3981,1075],[3995,1076],[4007,1075],[4020,1070]].map(p=>tilePoint(...p)));
    const [ax,ay]=point(...loc);
    draw('rect',{x:ax-3,y:ay-3,width:6,height:6,fill:'#14705e'});
    if(player){
      const [x,y]=point(...player);
      if(x>4&&y>4&&x<316&&y<276)draw('circle',{cx:x,cy:y,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent=t('caltech.site','North up · Green marks arrival. Blue lines show selected paths.');
    note.textContent=t('caltech.siteNote','Estimated campus map. The blue dot shows your position when you are in this area.')+' '+
      t('caltech.hallRamp','Caltech Hall · 1 · Brown marks the northwest ramp to the badge entrance.');
  }
  function seating(balcony){
    // Reverse the south-up ticket chart. The house plot is stage-up.
    // Keep every caption upright, including those beside angled rows.
    caption.textContent='Beckman Auditorium · '+plans[balcony?2:1].label;
    text(12,18,'N ↑','start');
    const flightsAt=at=>{
      for(const f of flights){
        draw('polygon',{points:strip(f.side*f.a,f.side*f.b,f.inner,f.outer).map(p=>at(...p)).join(' '),fill:'#78c5b4'});
      }
    };
    if(balcony){
      const at=(x,z)=>[160+6.5*x,124+6.5*z];
      const poly=(ps,fill)=>draw('polygon',{points:ps.map(p=>at(...p)).join(' '),fill});
      poly(stage.outline,'#c7ac83');
      text(160,40,t('caltech.stage','Stage'));
      for(const r of beckmanPlans[1].rooms){
        poly(r.visitRings?.[0]||[[r.x,r.z],[r.x+r.w,r.z],[r.x+r.w,r.z+r.d],[r.x,r.z+r.d]],r.kind==='hall'?'#e1d2b1':'#efe7d8');
      }
      flightsAt(at);
      for(const r of balconyRows)poly(r.points,'#497e95');
      text(160,255,'Control booth');
      line([at(1.35,16),[200,255]],'#634a35',1);
      text(204,259,'Audio','start');
      for(const side of [-1,1])text(160+side*112,143,side<0?'West stairs':'East stairs');
      if(player){
        const [cx,cy]=at(...frame.position(...player));
        if(cx>4&&cx<316&&cy>4&&cy<276)draw('circle',{cx,cy,r:4,fill:'#1747bb',stroke:'white'});
      }
      note.textContent='Rows AA–GG · Both stairs return to the lobby.';
      return;
    }
    const k=4.25,at=(x,z)=>[160+x*k,108+z*k];
    const rect=(x,z,w,d,fill)=>draw('rect',{x:160+(x-w/2)*k,y:108+z*k,width:w*k,height:d*k,fill});
    draw('circle',{cx:160,cy:108,r:radius*k,fill:'#e8deca',stroke:'#ab9474'});
    draw('circle',{cx:160,cy:108,r:houseRadius*k,fill:'#fff8e8',stroke:'#ab9474'});
    draw('polygon',{points:stage.outline.map(([x,z])=>at(x,z)).join(' '),fill:'#c7ac83'});
    for(const {points} of stage.treads)draw('polygon',{points:points.map(([x,z])=>at(x,z)).join(' '),fill:'#78c5b4',stroke:'#436958','stroke-width':.45});
    text(160,53,t('caltech.stage','Stage'));
    for(const {x,z,w,a} of rows){
      const u=w*Math.cos(a)/2,v=w*Math.sin(a)/2;
      line([at(x-u,z+v),at(x+u,z-v)],'#77ab99',2.6);
    }
    for(const [x,z,number] of [[-13,-4,300],[-8,1,200],[0,3,100],[8,1,200],[13,-4,300]]){
      const [u,v]=at(x,z);
      draw('rect',{x:u-11,y:v-7,width:22,height:14,rx:3,fill:'#fff8e8'});
      text(u,v+4,String(number));
    }
    const platform=main.features.find(p=>p.id==='beckman-west');
    const [wx,wy]=at(platform.x,platform.z);
    line([[wx,wy],[85,wy],[68,wy-8]],'#405f92',1);
    draw('circle',{cx:wx,cy:wy,r:4.5,fill:'#405f92',stroke:'white'});
    text(65,wy-6,t('caltech.westRear','West rear'),'end');
    for(const side of [-1,1]){
      const u=side*portalX;
      const du=portalWidth/2*Math.cos(portalAngle),dv=side*portalWidth/2*Math.sin(portalAngle);
      line([at(u-du,portalZ+dv),at(u+du,portalZ-dv)],'#22635b',4);
    }
    flightsAt(at);
    for(const q of [-1,1]){
      rect(q*11,-15.8,8,4.32,'#d2b88d');
      rect(q*2.57,15.15,1.71,2.28,'#927560');
      line([at(q*17,-6.8),at(q*17,-5.2)],'#22635b',2);
    }
    rect(0,15.15,3.06,2.28,'#927560');
    line([at(0,16),[196,176]],'#715646',1);
    text(199,180,'Sound + light','start');
    for(const {side,lo,hi,z,name} of suites){
      rect(side*19.925,lo,2.65,hi-lo,'#cfb48b');
      const [x,y]=at(18.6*side,z);
      line([[x,y-2.9],[x,y+2.9]],'#22635b',2);
      text(160+side*95,y+3,name.replace('Dressing room','Dressing'),side<0?'end':'start');
    }
    text(160,198,t('caltech.lobby','Lobby'));
    rect(0,entrance.z,entrance.neck,entrance.flare-entrance.z,'#d9cbb5');
    rect(0,entrance.flare,entrance.stairWidth,entrance.head-entrance.flare,'#d9cbb5');
    rect(0,entrance.head,entrance.stairWidth,entrance.run,'#c5ae8d');
    const half=entrance.stairWidth/2;
    for(let j=0;j<entrance.minRises;j++){
      const z=entrance.head+entrance.run*j/(entrance.minRises-1);
      line([at(-half,z),at(half,z)],'#7e6548',1);
    }
    for(const x of entrance.rails)line([at(x,entrance.head),at(x,entrance.toe)],'#514e47',1);
    const [ax,ay]=at(...frame.position(...approachLoc));
    draw('rect',{x:ax-3.5,y:ay-3.5,width:7,height:7,fill:'#14705e',stroke:'white'});
    for(const {x} of southBank.pairs)
      line([at(x-southBank.leaf,entrance.z),at(x+southBank.leaf,entrance.z)],'#22635b',3);
    const [px,py]=at(0,entrance.z);
    draw('rect',{x:px-.6,y:py-2,width:1.2,height:4,fill:'#56463f'});
    const [,sy]=at(0,entrance.z);
    line([[170,sy],[213,sy]],'#22635b',1);
    text(216,sy+4,t('caltech.southEntry','South entrance'),'start');
    text(131,229,t('caltech.southWalk','South walk'),'end');
    text(189,257,t('caltech.stairs','Stairs'),'start');
    text(131,ay+4,'Beckman Mall','end');
    if(player){
      const [cx,cy]=at(...frame.position(...player));
      if(cx>4&&cx<316&&cy>4&&cy<276)draw('circle',{cx,cy,r:4,fill:'#1747bb',stroke:'white'});
    }
    note.textContent=t('caltech.lower','Green marks the outdoor arrival. The model uses steps, a level walk and the south doors. Blue marks the approximate west wheelchair platform. Step-free entry and the stage ramp are not mapped.');
  }
  // North-up, traced from the Library's separate level sheets. These
  // coordinates are diagram pixels only and never feed route planning.
  function library(ninth){
    const block=(x,y,width,height,fill='#e7dfcb')=>draw('rect',{x,y,width,height,fill,stroke:'#726b5e','stroke-width':.8});
    text(10,20,'N ↑','start');
    const floor=ninth?hall9:hallB,k=9,X=x=>160+x*k,Z=z=>138+z*k;
    const rect=([x,z,w,d],fill)=>block(X(x),Z(z),w*k,d*k,fill);
    const {width,depth,coreWidth,coreDepth}=hallFrame;
    rect([-width/2,-depth/2,width,depth],'#fffbef');
    if(ninth){
      rect([-11.2,-10.1,22.4,6.4],'#c3e3d9');
      rect([4.2,-3.7,7,13.8],'#c3e3d9');
      rect([-4.05,3.7,8.1,6.4],'#b1ccc3');
      text(160,78,t('caltech.study','Group study'));
      text(159,205,t('caltech.class','Class'));
      text(160,253,t('caltech.core','1 Lifts · 2 Restrooms · 3 Vending'));
      text(160,270,t('caltech.teaching','4 Teaching Resource Room'));
    }else{
      for(const x of [65,126,206])for(let j=0;j<6;j++){
        block(x+8*j,52,4,x===126?28:48,'#bdd6c8');
        block(x+8*j,183,4,43,'#bdd6c8');
      }
      text(160,31,t('caltech.stacks','Library stacks'));
      text(160,256,t('caltech.lifts','1 Lifts'));
    }
    rect([-coreWidth/2,-coreDepth/2,coreWidth,coreDepth],'#ebe7dc');
    rect(floor.landing,'#fffbef');
    rect(floor.stairs,'#d4d9d7');
    const [sx,sz,sw,sd]=floor.stairs;
    for(let i=1;i<7;i++){
      const y=Z(sz+sd*i/7);
      line([[X(sx)+3,y],[X(sx+sw)-3,y]],'#6d7776',1);
    }
    text(28,194,t('caltech.stairs','Stairs'));
    for(const {name,bounds} of floor.rooms){
      const [x,z,w,d]=bounds;
      rect(bounds,{lift:'#b6d5da',wc:'#b8d7b3',vending:'#ebc9a9',teaching:'#b1ccc3'}[name]);
      text(X(x+w/2),Z(z+d/2)+4,{lift:'1',wc:'2',vending:'3',teaching:'4'}[name]);
    }
    const opening=(x,a,b)=>line([[X(x),Z(a)],[X(x),Z(b)]],'#287478',2.5);
    opening(...floor.stairDoor);
    for(const {x,z,width} of floor.lifts)opening(x,z-width/2,z+width/2);
    caption.textContent='Caltech Hall · '+(ninth?t('caltech.ninth','Ninth floor'):t('caltech.basement','Basement'));
    note.textContent=t('caltech.diagram','Library diagram only. A Caltech UID badge is required. The covered walks stay outside the library.');
  }
  // Keep the venue's printed orientation. This is a house chart, with
  // no invented compass bearing or connection to Baxter's stage lift.
  function ramo(){
    const zone=(d,fill)=>draw('path',{d,fill,stroke:'#806c54','stroke-width':1});
    zone('M28 42 Q160 0 292 42 L310 124 L264 228 L56 228 L10 124 Z','#fff9ec');
    zone('M102 25 Q160 12 218 25 V49 H102 Z','#dbc6a3');
    text(160,39,t('caltech.booth','Control booth'));
    text(45,16,t('caltech.exit','Exit'));
    text(275,16,t('caltech.exit','Exit'));
    for(const side of [-1,1]){
      const x=side<0?34:236;
      draw('rect',{x,y:48,width:50,height:17,rx:3,fill:'#5175a7'});
      draw('text',{x:x+25,y:61,fill:'white','text-anchor':'middle','font-size':12}).textContent='♿';
      text(side<0?76:244,34,side<0?'2':'1');
    }
    // Each arc denotes one seating block. U exists only in the center.
    const rows='UTSRPNMLKJHGFED',spans=[0,47,47,54,64,56,54,47,47,54,47,39,31,24,24];
    for(let i=0;i<rows.length;i++){
      const y=58+10.6*i,w=spans[i];
      const bank=(a,b,h)=>draw('path',{d:'M'+a+' '+h+' Q'+(a+b)/2+' '+(h-6)+' '+b+' '+h,
        fill:'none',stroke:'#905839','stroke-width':5});
      bank(106,214,y);
      if(w){bank(82-w,82,y+5);bank(238,238+w,y+5)}
      text(94,y+3,rows[i]);text(226,y+3,rows[i]);
    }
    zone('M56 228 Q160 208 264 228 L242 265 H78 Z','#d8ba8e');
    text(160,246,t('caltech.stage','Stage'));
    caption.textContent='Baxter Hall · Ramo Auditorium';
    note.textContent=t('caltech.ramo','Seating chart with the stage below. Aisles 2 and 1 lead to the rear exits. Blue marks the wheelchair platforms. The west elevator serves the stage separately.');
  }
  function baxter(){
    const at=(a,b)=>[156+1.17*(a-4064),29+1.17*(b-1081)];
    const route=(...points)=>line(points.map(p=>at(...p)),'#478197',3);
    const poly=[[4035,1081],[4094,1081],[4094,1264],[4034,1264]];
    draw('polygon',{points:poly.map(p=>at(...p)).join(' '),fill:'#d4bb99',stroke:'#9e886c'});
    route([4020,1070],[4020,1271],[4020,1288]);
    route([3967,1146],[4020,1146]);
    route([4020,1271],[4030,1273],[4103,1273]);
    route([4097,1229],[4097,1262],[4103,1273]);
    text(11,20,'N ↑','start');
    text(156,65,'Baxter');text(156,79,'Hall');
    text(156,211,'Ramo');
    text(92,138,'Beckman','end');text(92,152,'Mall','end');
    const mark=(point,label,offset)=>{
      const [x,y]=at(...point);
      draw('circle',{cx:x,cy:y,r:4.5,fill:'#2b5456',stroke:'white'});
      line([[x+4,y],[207,y+offset]],'#2b5456',1);
      text(210,y+offset+3,label,'start');
    };
    mark(baxterWest,t('caltech.westEntry','West entrance'),-9);
    mark(ramoSouth,t('caltech.southEntry','South entrance'),-16);
    if(player){
      const [u,v]=frame.position(...player);
      const [x,y]=at((frame.ox+u/frame.span-2815)*4096,(frame.oz+v/frame.span-6537)*4096);
      if(x>5&&x<315&&y>5&&y<275)draw('circle',{cx:x,cy:y,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent='Baxter Hall · Ramo Auditorium';
    note.textContent=t('caltech.baxterNote','Ramo faces the south path. The west entrance serves the stage elevator. The audience and stage have separate wheelchair access. Both doors stay closed in World.');
  }
  function gates(){
    const {depth,n}=eastSteps,scale=11.5,x=103,y=173;
    const at=([u,v])=>[x+scale*u,y+scale*v];
    const step=(a,c)=>at(gatesOffset(a,c));
    const [start,end]=eastPath.map(at);
    const walkX=h=>start[0]+(end[0]-start[0])*(h-start[1])/(end[1]-start[1]);
    const bend=at(gatesBend);
    line([bend,[walkX(271),271]],'#817768',2.5);
    line([[walkX(9),9],bend,at(gatesJoin)],'#478197',3);
    const block=(a,c,d,e,fill)=>draw('polygon',{points:[step(a,d),step(a,e),step(c,e),step(c,d)].join(' '),fill});
    block(-14,8,-8.3,0,'#d4bb99');
    const edge=riserAt(n-1);
    block(-edge,edge,0,depth,'#eadfc9');
    for(const side of [-1,1])for(let j=0;j<n;j++){
      const h=side*riserAt(j);
      line([step(h,0),step(h,depth)],'#997c59',1);
    }
    line([step(-edge,depth),step(edge,depth)],'#745a40',4);
    line([step(-.96,0),step(.96,0)],'#572c1b',5);
    text(14,29,'N ↑','start');
    text(54,87,'Parsons-Gates');
    text(54,y+4,t('caltech.closedGate','Closed gate'));
    text(191,22,t('caltech.pathBend','A · Path bend'),'start');
    text(191,90,t('caltech.eastWalk','East path'),'start');
    text(191,124,t('caltech.northSteps','North stairs'),'start');
    text(191,y+4,'B · '+t('caltech.landing','Landing'),'start');
    text(191,227,t('caltech.southSteps','South stairs'),'start');
    for(const [pt,label] of [[gatesBend,'A'],[gatesLanding,'B']]){
      const [cx,cy]=at(pt);
      draw('circle',{cx,cy,r:8,fill:'#fffaf0',stroke:'#2b5456','stroke-width':1.5});
      text(cx,cy+4,label);
    }
    if(player){
      const [cx,cy]=at(gatesRelative(...player));
      if(cx>5&&cx<315&&cy>5&&cy<275)draw('circle',{cx,cy,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent='Parsons-Gates · '+t('caltech.eastSteps','East stairs');
    note.textContent=t('caltech.gatesNote','At A the mapped accessible path turns east. Gray marks the footpath south. B is the stair landing at the closed gate. Caltech marks a manual accessible entrance on the east side. Its connection to the landing is unverified.');
  }
  function garden(){
    // The local view and campus overview use the same north entrance
    // axis. The east gate is the mapped gate, not a second lounge door.
    const k=1.55;
    const at=(a,b)=>[36+k*(a-4005),26+k*(b-1311)];
    const path=(...points)=>line(points.map(p=>at(...p)),'#478197',3);
    const [left,top]=at(4036,1338),[right,bottom]=at(4093,1430);
    draw('rect',{x:left,y:top,width:right-left,height:bottom-top,fill:'#dce4c6'});
    const boundary=[[4005,1371],[4036,1371],[4036,1430],[4093,1430],[4093,1451],[4005,1451]];
    draw('polygon',{points:boundary.map(p=>at(...p)).join(' '),fill:'#cfb592',stroke:'#a88a67'});
    path([3996,1344.5],gardenGates[0]);
    path(gardenGates[1],gardenThrough[1]);
    path(...gardenThrough);
    line(gardenBoundary.map(p=>at(...p)),'#886f52',2);
    // Thin gray strokes show enclosed paths only. Break at the three
    // stair segments. No through-route from the outer walk to the hall.
    const inside=(...pts)=>line(pts.map(p=>at(...p)),'#9d987e',1.6);
    inside([4041.77,1343.79],[4060.58,1343.74],[4088.02,1343.56]);
    inside([4060.58,1343.74],[4060.53,1366.65]);
    inside([4060.58,1370.39],[4060.86,1414.75],stops.lounge);
    inside([4060.86,1414.75],gardenGates[2]);
    for(const [a,b,vertical] of [[4039,1344,false],[4090,1344,false],[4060.55,1368.5,true]]){
      const [x,y]=at(a,b);
      for(const d of [-2,0,2])line(vertical?[[x-4,y+d],[x+4,y+d]]:[[x+d,y-4],[x+d,y+4]],'#756349',1.3);
    }
    // Keep the closed gate visible above both path segments.
    path(gardenGates[2],gardenView);
    for(const [a,b] of gardenGates){
      const [x,y]=at(a,b);
      draw('rect',{x:x-2.5,y:y-5,width:5,height:10,fill:'#594636'});
    }
    path(...dabneyPath);
    // The mapped path continues down steps to the east. No straight
    // blue connection from that flight to the powered hall entrance.
    const [stepX,stepY]=at(...dabneyPath[3]);
    for(let j=0;j<6;j++)line([[stepX+3+j*4,stepY-3],[stepX+3+j*4,stepY+3]],'#76593d',1.6);
    text(16,19,'N ↑','start');
    text(141,15,'San Pasqual Walk');
    text(left-24,161,'Dabney');text(left-24,174,'Hall');
    text(135,231,'Dabney Lounge');
    text(247,117,'Garden of the');text(247,130,'Associates');
    text(207,185,t('caltech.gate','East gate'),'start');
    text(209,215,t('caltech.gardenDoors','Garden doors'),'start');
    const spacing=gardenPitch*4096/frame.span;
    for(const side of [-1,0,1]){
      const [x,y]=at(gardenAxis+side*spacing,1430);
      line([[x-6,y],[x+6,y]],'#2b5456',4);
    }
    const [nx,ny]=at(...stops.library);
    for(let j=0;j<3;j++)line([[nx-8,ny-7-j*2],[nx+8,ny-7-j*2]],'#76593d',1);
    draw('circle',{cx:nx,cy:ny,r:6.5,fill:'#fff7e8',stroke:'#2b5456'});
    text(nx,ny+4,'1');
    text(nx,ny-16,t('caltech.dabLibrary','Library'));
    const [sx,sy]=at(...stops.hall);
    draw('circle',{cx:sx,cy:sy,r:3.5,fill:'#2b5456',stroke:'white'});
    line([[sx,sy+4],[sx,sy+13],[74,sy+13]],'#2b5456',1);
    text(78,sy+17,t('caltech.powered','Power-assisted entry'),'start');
    const [gx,gy]=at(...gardenView);
    draw('rect',{x:gx-3.5,y:gy-3.5,width:7,height:7,fill:'#14705e',stroke:'white'});
    const scale=frame.span/4096;
    line([[231,264],[231+10*k/scale,264]],'#223743',2);text(269,268,'10 m','start');
    if(player){
      const [u,v]=frame.position(...player);
      const [x,y]=at((frame.ox-2815)*4096+u/scale,(frame.oz-6537)*4096+v/scale);
      if(x>6&&x<314&&y>6&&y<274)draw('circle',{cx:x,cy:y,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent='Dabney Hall · Garden of the Associates';
    note.textContent=t('caltech.gardenNote','Green marks the east gate viewpoint. Gray paths are inside the private garden. Gates are closed in World. 1 marks the library landing. The powered hall entrance faces south.');
  }
  // Caltech Library, March 2022 sheets 67021769 and 67021785. Use
  // sheet coordinates independently. No inferred full-building link.
  function dabneyLibrary(first){
    const scale=.67,ox=first?155:143,oy=first?176:140;
    const at=(x,y)=>[74+(x-ox)*scale,28+(y-oy)*scale];
    function room(x,y,w,h,fill){
      const [a,b]=at(x,y);
      draw('rect',{x:a,y:b,width:w*scale,height:h*scale,fill,stroke:'#8c8274','stroke-width':.75});
    }
    function mark(x,y,label,right=false){
      const [a,b]=at(x,y),edge=right?234:65;
      line([[a,b],[edge,b]],'#47616c',1);
      draw('circle',{cx:a,cy:b,r:2.5,fill:'#264952'});
      text(edge+(right?3:-3),b+4,label,right?'start':'end');
    }
    text(12,18,'N ↑','start');
    if(first){
      room(155,176,227,343,'#efe2cb');
      room(175,195,189,126,'#b8deed');
      room(308,324,58,68,'#cec8bd');
      room(294,398,74,121,'#cec8bd');
      room(163,494,80,25,'#cec8bd');
      room(168,334,32,102,'#bad2e5');
      room(206,367,34,38,'#a59ac8');
      for(let j=0;j<6;j++)line([at(245,369+j*8),at(290,369+j*8)],'#83694b',1);
      text(...at(269,229),t('caltech.periodicals','Periodicals'));
      text(...at(269,285),t('caltech.dabReading','Reading room'));
      mark(269,176,t('caltech.northDoor','North door'),true);
      mark(238,325,t('caltech.dabReturn','Returns'));
      mark(186,369,t('caltech.stairs','Stairs'));
      mark(224,393,t('caltech.dabLift','Lift'));
      mark(269,384,t('caltech.dabSteps','Steps'),true);
      mark(156,469,t('caltech.westDoor','West'));
      line([at(247,519),at(290,519)],'#f7f2e6',3);
      text(151,273,t('caltech.toHall','To Dabney Hall'));
    }else{
      room(143,140,227,374,'#efe2cb');
      room(154,151,204,94,'#b8deed');
      for(const x of [154,208,262,316])for(let j=0;j<6;j++)
        line([at(x+j*7,155),at(x+j*7,224)],'#658da2',1);
      room(270,253,65,13,'#99789c');
      room(154,309,33,99,'#bad2e5');
      room(190,325,41,54,'#a59ac8');
      room(282,299,76,56,'#b8deed');
      room(154,412,83,92,'#cec8bd');
      room(271,360,89,144,'#cec8bd');
      text(...at(256,241),'A – K');
      text(...at(320,333),'AV');
      mark(173,337,t('caltech.stairs','Stairs'));
      mark(211,369,t('caltech.dabLift','Lift'));
      mark(313,259,t('caltech.microfilm','Microfiche'),true);
      text(...at(196,464),'HSS');text(...at(316,464),'HSS');
    }
    caption.textContent='Dabney · '+t('caltech.dabLibrary','Library')+' · '+(first?'1':'B');
    note.textContent=first?t('caltech.dab1Note','Plan only. The external north door and the internal entrance from the hall both have steps. Library staff control the lift.'):
      t('caltech.dabBNote','Plan only. The southwest stairs serve the library basement. There is no connection to the hall basement. The lift is locked.');
  }
  function show(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    svg.replaceChildren();link.href=plans[i].source;
    if(i===0)grounds();else if(i<3)seating(i===2);else if(i<5)library(i===3);else if(i===5)ramo();else if(i===6)garden();else if(i===7)baxter();else if(i===8)gates();else dabneyLibrary(i===9);
    svg.setAttribute('aria-label',caption.textContent+' '+note.textContent);
  }
  show(0);return box;
}
