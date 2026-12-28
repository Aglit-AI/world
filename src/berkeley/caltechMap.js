// North-up site study. OpenFreeMap 14/2815/6537 (OSM contributors),
// April 2026 accessibility map, auditorium house plot and seating chart.
// No routing or position changes from browsing a diagram.
import {t} from '../i18n.js';
import {beckmanPlans} from './beckmanPlan.js';
import {hall9,hallB,hallFrame} from './caltechHallPlan.js';
import {ramoSouth,baxterWest} from './caltechBaxter.js';
import {gardenAxis} from './caltechDabney.js';
import {caltechSites} from './caltech.js';
import {projection} from './projection.js';

const site='https://www.caltech.edu/documents/14/2026_Accessibility_Map.pdf';
const chart='https://events.caltech.edu/documents/6711/seating-chart-beckman-auditorium.pdf';
const house='https://auditoriums.caltech.edu/documents/22112/beckman_house_venue.pdf';
const frame=projection();
frame.center(34.139190,-118.125539);
const revision='caltech-2026-12-28.10';
const loc=[34.138857,-118.125542];
const names=['Beckman Auditorium','Beckman Labs','Baxter Hall','Parsons-Gates','Dabney Hall','Caltech Hall'];
const plans=[
  {id:'grounds',label:t('caltech.grounds','Campus'),source:site},
  {id:'orchestra',label:t('caltech.main','Main floor'),source:house},
  {id:'balcony',label:t('caltech.balcony','Balcony'),source:chart},
  {id:'hall9',label:t('caltech.hall9','Hall · 9'),source:hall9.source},
  {id:'hallB',label:t('caltech.hallB','Hall · B'),source:hallB.source},
  {id:'ramo',label:'Ramo',source:'https://auditoriums.caltech.edu/ramo-auditorium/ramo-stage-seating'},
  {id:'dabney',label:'Dabney',source:'https://octech.clubs.caltech.edu/concerts'},
  {id:'baxter',label:'Baxter',source:'https://auditoriums.caltech.edu/ramo-auditorium/ramo-accessibility'}
];
export const campus={
  name:t('caltech.map','Caltech · Campus and Beckman Auditorium'),category:'Campuses',
  loc,resume:true,view:true,yaw:0,
  key:'caltech california institute of technology pasadena campus map garden of associates dabney lounge baxter ramo auditorium caltech hall library basement ninth floor biblioteca plano beckman auditorium mall seating balcony orchestra auditorio balcon platea',
  directory:{id:'caltech',revision,city:'Pasadena',plans,render}
};

// Only the walked south entrance and main level are a draft destination.
// The balcony remains a diagram. The campus directory keeps its own title.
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
    outline([[4005,1371],[4036,1371],[4036,1430],[4093,1430],[4093,1451],[4005,1451]]);
    outline([[3860,1500],[3908,1500],[3908,1515],[3913,1515],[3913,1520],[3918,1520],
      [3918,1516],[3926,1508],[3938,1508],[3947,1517],[3947,1529],[3938,1538],
      [3926,1538],[3918,1529],[3917,1527],[3914,1527],[3914,1531],[3908,1531],
      [3908,1545],[3860,1545],[3860,1530],[3858,1530],[3858,1532],[3851,1532],
      [3852,1523],[3851,1513],[3858,1513],[3858,1516],[3860,1516]]);
    const [pondX,pondY]=tilePoint(3949,1509);
    draw('rect',{x:pondX,y:pondY,width:29,height:11,fill:'#8fcdd5'});
    const path=(...pts)=>line(pts.map(p=>point(...p)));
    path([34.138884,-118.125687],[34.137779,-118.125692],[34.137703,-118.125601],[34.137668,-118.125746],[34.137206,-118.125735]);
    path([34.138884,-118.125408],[34.137779,-118.125408],[34.137668,-118.125404],[34.137548,-118.125402]);
    path([34.137663,-118.125563],[34.137206,-118.125547],[34.137206,-118.125735],[34.137175,-118.125778],[34.137175,-118.125907],[34.136953,-118.125907]);
    line([tilePoint(4020,1271),tilePoint(4030,1273),tilePoint(4103,1273)]);
    for(const mark of [ramoSouth,baxterWest]){
      const [x,y]=tilePoint(...mark);
      draw('circle',{cx:x,cy:y,r:1.8,fill:'#2b5456'});
    }
    // The north audience path ends at the garden doors. The cross
    // path continues east, not through the enclosed performance space.
    line([tilePoint(gardenAxis,1344),tilePoint(gardenAxis,1430)]);
    line([tilePoint(gardenAxis,1415),tilePoint(4105,1415)]);
    // Public covered walks, outside the enclosed first floor. No
    // shortcut through the library, stair projection or pavilion.
    line([tilePoint(4020,1505),tilePoint(3855,1504),tilePoint(3855,1488),tilePoint(3832,1488)]);
    line([tilePoint(4020,1541),tilePoint(3859,1541),tilePoint(3844,1540)]);
    line([tilePoint(3855,1504),tilePoint(3846,1504),tilePoint(3847,1540)]);
    path([34.136953,-118.125654],[34.136793,-118.125654]);
    path([34.138547,-118.125692],[34.138547,-118.125408]);
    path([34.137668,-118.125746],[34.137668,-118.125043]);
    text(8,18,'N ↑','start');
    for(const [i,[x,y]] of coords.entries()){
      const left=i===1||i===3||i===5;
      const edge=left?x-(i===5?24:17):x+(i===0?30:i===4?26:17);
      text(edge,y+4,names[i],left?'end':'start');
    }
    text(205,154,'Beckman Mall','start');
    const [ax,ay]=point(...loc);
    draw('rect',{x:ax-3,y:ay-3,width:6,height:6,fill:'#14705e'});
    if(player){
      const [x,y]=point(...player);
      if(x>4&&y>4&&x<316&&y<276)draw('circle',{cx:x,cy:y,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent=t('caltech.site','North up · Green marks arrival. Blue lines show selected paths.');
    note.textContent=t('caltech.siteNote','Estimated campus map. The blue dot shows your position when you are in this area.');
  }
  function seating(balcony){
    // The chart is schematic. Reverse its south-up page so the stage
    // remains north. Blocks represent sections, never individual seats.
    draw('circle',{cx:160,cy:139,r:129,fill:'#e8deca',stroke:'#ab9474'});
    draw('path',{d:'M94 42 L226 42 L212 75 Q160 91 108 75 Z',fill:'#c7ac83'});
    text(160,64,t('caltech.stage','Stage'));
    const section=(a,b,r1,r2,color)=>{
      const pt=(angle,r)=>[160+r*Math.sin(angle),56+r*Math.cos(angle)];
      const arc=(a,b,r)=>Array.from({length:13},(_,i)=>pt(a+(b-a)*i/12,r));
      draw('polygon',{points:arc(a,b,r1).concat(arc(b,a,r2)).join(' '),fill:color});
    };
    for(let i=-2;i<=2;i++){
      const c=i*.265;
      const lo=balcony?112:45,hi=balcony?170:164;
      section(c-.112,c+.112,lo,hi,balcony?'#abc8df':'#a2cabb');
      const mid=(lo+hi)/2;
      text(160+mid*Math.sin(c),59+mid*Math.cos(c),String([300,200,100,200,300][i+2]));
    }
    if(!balcony){
      section(-.38,-.15,147,164,'#5175a7');
      text(160,248,t('caltech.lobby','Lobby'));
    }
    caption.textContent='Beckman Auditorium · '+plans[balcony?2:1].label;
    note.textContent=balcony?t('caltech.upper','Seating diagram only. Balcony access and stairs are unverified. Travel stays outside.'):
      t('caltech.lower','Seating diagram only. Blue marks the west wheelchair platform. Travel stays outside.');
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
  function garden(){
    // The local view and campus overview use the same north entrance
    // axis. The east gate is the mapped gate, not a second lounge door.
    const at=(a,b)=>[27+2.03*(a-4005),35+2.03*(b-1344)];
    const path=(...points)=>line(points.map(p=>at(...p)),'#478197',3);
    const [left,top]=at(4036,1370),[right,bottom]=at(4093,1430);
    draw('rect',{x:left,y:top,width:right-left,height:bottom-top,fill:'#dce4c6'});
    const boundary=[[4005,1371],[4036,1371],[4036,1430],[4093,1430],[4093,1451],[4005,1451]];
    draw('polygon',{points:boundary.map(p=>at(...p)).join(' '),fill:'#cfb592',stroke:'#a88a67'});
    path([3996,1345],[4036,1344],[gardenAxis,1344],[4106,1343]);
    path([gardenAxis,1344],[gardenAxis,1430]);
    path([gardenAxis,1415],[4105,1415]);
    text(16,19,'N ↑','start');
    text(141,24,'San Pasqual Walk');
    text(left-31,153,'Dabney');text(left-31,166,'Hall');
    text(149,228,'Dabney Lounge');
    text(216,117,'Garden of the','start');text(216,130,'Associates','start');
    text(214,168,t('caltech.gate','East gate'),'start');
    text(215,211,t('caltech.gardenDoors','Garden doors'),'start');
    for(const [a,b] of [[4093,1415],[gardenAxis,1430]]){
      const [x,y]=at(a,b);
      draw('circle',{cx:x,cy:y,r:4,fill:'#2b5456',stroke:'white'});
    }
    const [gx,gy]=at(gardenAxis,1404);
    draw('rect',{x:gx-3.5,y:gy-3.5,width:7,height:7,fill:'#14705e',stroke:'white'});
    const scale=frame.span/4096;
    line([[26,263],[26+10*2.03/scale,263]],'#223743',2);text(74,267,'10 m','start');
    if(player){
      const [u,v]=frame.position(...player);
      const [x,y]=at((frame.ox-2815)*4096+u/scale,(frame.oz-6537)*4096+v/scale);
      if(x>6&&x<314&&y>6&&y<274)draw('circle',{cx:x,cy:y,r:4,fill:'#1747bb',stroke:'white'});
    }
    caption.textContent='Dabney Hall · Garden of the Associates';
    note.textContent=t('caltech.gardenNote','Green marks the outdoor arrival. The concert approach crosses the garden from the north. The lounge doors stay closed in World.');
  }
  function show(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    svg.replaceChildren();link.href=plans[i].source;
    if(i===0)grounds();else if(i<3)seating(i===2);else if(i<5)library(i===3);else if(i===5)ramo();else if(i===6)garden();else baxter();
    svg.setAttribute('aria-label',caption.textContent+' '+note.textContent);
  }
  show(0);return box;
}
