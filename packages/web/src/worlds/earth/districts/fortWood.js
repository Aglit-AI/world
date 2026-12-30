import * as T from 'three';
import {t} from '../../../i18n.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {handmade} from './handmade.js';
import {fort,fortPlans} from './fortPlan.js';

// Clip the existing fan at the actual lobby walls. Keep the other ten
// points and the parapet continuous. No opaque slab through the staircase.
export function fortWood({parent,store,offset,ground,p,tri,yaw,base}){
  const {half,depth,entry,rise,start,end,flight,edge,balcony}=fort;
  const [X,,Z]=p(0,0,-entry),C=Math.cos(yaw),S=Math.sin(yaw);
  const lateral=(x,z)=>(x-X)*C-(z-Z)*S,along=(x,z)=>(x-X)*S+(z-Z)*C;
  const at=(x,y,z)=>p(x,y,z-entry);
  const inRoom=(x,z)=>Math.abs(x)<half+.1&&z>=-.25&&z<=depth+.1;
  const voidAt=(x,z)=>inRoom(lateral(x,z),along(x,z))||
    Math.abs(lateral(x,z))<1.9&&along(x,z)>-3.2&&along(x,z)<0;
  function deck(a,b){
    let poly=[p(0,fort.terrace,0),a,b];
    // Emit each piece outside the next half plane, then clip the remainder.
    for(const dist of [(x,z)=>depth-along(x,z),(x,z)=>along(x,z),
                       (x,z)=>half-lateral(x,z),(x,z)=>half+lateral(x,z)]){
      const outside=[],inside=[];
      for(let i=0;i<poly.length;i++){
        const A=poly[i],B=poly[(i+1)%poly.length];
        const d=dist(A[0],A[2]),e=dist(B[0],B[2]);
        (d>=0?inside:outside).push(A);
        if((d>=0)!==(e>=0)){
          const m=A.map((v,k)=>v+(B[k]-v)*d/(d-e));
          inside.push(m);outside.push(m);
        }
      }
      for(let i=1;i<outside.length-1;i++)tri(outside[0],outside[i],outside[i+1],'#c4b6a3');
      poly=inside;
      if(!poly.length)break;
    }
  }
  if(!store)return {deck,voidAt};
  const ox=offset.x,oz=offset.z,Y=offset.y+base;
  const group=new T.Group();
  Object.assign(group.userData,handmade,{entrance:'ny-liberty'});
  group.name='Fort Wood · 1P';group.position.set(X,base,Z);group.rotation.y=yaw;parent.add(group);
  const kit=miniature(),{box,rod}=kit;
  function block(x,z,w,d,lo,hi){
    const [u,,v]=at(x,0,z);
    return store.add(solid(u+ox,v+oz,w/2,d/2,yaw,Y+lo,Y+hi,'smooth',{noGrip:true}));
  }
  const limestone=0xcdbda7,cream=0xeadbc2,brass=0xb9935a,rail=0x51453e;
  function wall(x,z,w,d,h=7){
    box(limestone,x,h/2,z,w,h,d);block(x,z,w,d,-.35,h);
    box(0x867561,x,.21,z,w+.025,.42,d+.025);
  }
  wall(0,depth,2*half,.2);
  // Coursed returns and a narrow frieze beneath the coffered ceiling.
  // These are decorative members of the same batched mesh.
  for(let j=1;j<=6;j++){
    const h=rise+.44*j;
    box(0xa49482,0,h,depth-.107,2*half,.019,.014);
    for(const s of [-1,1])box(0xa49482,s*(half-.107),h,depth/2,.014,.019,depth);
    for(let k=-3;k<=3;k++)box(0xa49482,1.7*k+(j%2?.6:0),h-.22,depth-.107,.017,.43,.014);
  }
  for(const [y,w,col] of [[3.76,.18,0x968574],[6.35,.23,cream],[6.53,.35,limestone]]){
    box(col,0,y,depth-.12,2*half,.12,w);
    for(const s of [-1,1])box(col,s*(half-.12),y,depth/2,w,.12,depth);
  }
  for(const s of [-1,1]){
    wall(s*half,depth/2,.22,depth);
    wall(s*(half+1.6)/2,0,half-1.6,.28);
    wall(s*1.7,-.72,.2,1.45,3.45);
    // Close the underside of the rear landing. Ground-level side aisles
    // end here, never sample the upper floor across the end of a flight.
    const aisle=(half+flight)/2;
    wall(s*aisle,end,half-flight,.16,rise-.32);
    for(let j=-1;j<=1;j++){
      box(0xa89a8a,s*aisle+j*1.11,1.71,end-.095,1.015,2.36,.046);
      box(cream,s*aisle+j*1.11,1.71,end-.127,.92,2.26,.032);
    }
    wall(s*3.25,3.6,.7,.7);
    for(const y of [.22,3.27,6.53])box(cream,s*3.25,y,3.6,.91,.28,.91);
    box(cream,s*1.87,1.58,-.93,.54,3.15,1.4);
    for(let j=1;j<8;j++)box(0x907e6e,s*1.87,j*.38,-1.64,.56,.025,.03);
  }
  box(cream,0,3.28,-.78,4.38,.48,1.89);
  // In the NPS reverse lobby view, daylight enters over the doors.
  // Split the masonry itself. The guard remains solid from sill to head.
  const low=rise+.72,high=6.24;
  box(limestone,0,(3+low)/2,0,3.25,low-3,.25);
  box(limestone,0,(7+high)/2,0,3.25,7-high,.25);
  for(const y of [low,high])box(cream,0,y,0,3.48,.14,.52);
  for(const s of [-1,1])box(cream,s*1.63,(low+high)/2,0,.16,high-low,.42);
  for(let i=-2;i<=2;i++)box(rail,i*.77,(low+high)/2,0,.065,high-low,.11);
  for(const y of [low+.07,(low+high)/2,high-.07])box(rail,0,y,0,3.1,.066,.11);
  // Dimensions and light divisions are a fit, not a survey. Keep the
  // subdivided lights on one sheet per independently moving part.
  function lights(parent,id,xs,ys){
    const glass=miniature(),records=[];
    for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
      records.push({id:'ny-liberty/'+id+'/'+i+'/'+j,first:records.length*6,count:6,
        collision:parent===group?'solid':'moving-leaf'});
      glass.surface(1,1,(u,v)=>[xs[i-1]+u*(xs[i]-xs[i-1]),
        ys[j-1]+v*(ys[j]-ys[j-1]),0,0xa6cedb],false);
    }
    sheet(glass,parent,records);
  }
  lights(group,'1P/transom',[-1.54,-.77,0,.77,1.54],[low+.07,(low+high)/2,high-.07]);
  block(0,0,3.25,.25,3,7);
  // The exterior promenade crosses the lobby roof, above the 1P stairs.
  box(0xc4b6a4,0,(6.85+fort.terrace)/2,depth/2,2*half,fort.terrace-6.85,depth);
  block(0,depth/2,2*half,depth,6.85,fort.terrace);
  for(let j=1;j<7;j++)box(cream,0,6.72,j*2,2*half,.27,.27);
  for(let j=-2;j<=2;j++)box(cream,j*2.2,6.72,depth/2,.27,.27,depth);
  box(0xc4b6a4,0,-.09,end/2,2*half,.18,end+.2);
  for(let j=1;j<end;j++)box(0x9b9081,0,.003,j,2*half,.005,.017);
  for(let j=-5;j<=5;j++)box(0x9b9081,j,.004,end/2,.017,.005,end);
  for(const [y,r,color] of [[.012,1.44,rail],[.018,1.36,brass],[.024,1.19,cream],[.03,.97,0x918275]])
    rod(color,[0,y-.01,2.39],[0,y,2.39],r);
  // Public 1P balcony above the entry. Support from above only.
  const slab=(x,z,w,d)=>{
    box(cream,x,rise-.15,z,w,.3,d);
    block(x,z,w,d,rise-.3,rise);
  };
  slab(0,balcony/2,2*half,balcony);
  slab(0,(depth+end)/2,2*half,depth-end);
  const slope=z=>rise*Math.max(0,Math.min(1,(z-start)/(end-start)));
  // Keep the lower lobby as terrain. The stair and 1P gallery support
  // feet as physical decks, so sampling across a balcony edge cannot
  // turn a drop to the lobby into a climbable hillside.
  const stair=block(0,(start+end)/2,flight*2,end-start,-.12,rise);
  stair.sampleTop=(x,z)=>Y+slope(along(x-ox,z-oz));
  const count=22,run=(end-start)/count;
  for(let j=0;j<count;j++){
    const z=start+(j+.5)*run,y=slope(z);
    box(j%2?0xd4c6b6:0xcfc0af,0,y/2,z,flight*2,y,run+.008);
    box(0x88785f,0,y,z-run*.5,flight*2,.023,.051);
  }
  function guard(a,b){
    const h=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(h/.85);
    for(let i=0;i<=n;i++){
      const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*i/n);
      rod(rail,[x,y,z],[x,y+1,z],.039);
    }
    for(const k of [.48,1])rod(k===1?brass:rail,[a[0],a[1]+k,a[2]],[b[0],b[1]+k,b[2]],.048);
  }
  guard([-edge,rise,balcony],[edge,rise,balcony]);
  block(0,balcony,2*edge,.1,rise-.03,rise+1);
  for(const s of [-1,1]){
    slab(s*(half+edge)/2,(balcony+end)/2,half-edge,end-balcony);
    guard([s*edge,rise,balcony],[s*edge,rise,end]);
    block(s*edge,(balcony+end)/2,.11,end-balcony,rise-.03,rise+1);
    guard([s*flight,0,start],[s*flight,rise,end]);
    const side=block(s*flight,(start+end)/2,.11,end-start,0,rise+1);
    side.sampleTop=(x,z)=>stair.sampleTop(x,z)+1;
    guard([s*flight,rise,end],[s*edge,rise,end]);
    block(s*(flight+edge)/2,end,edge-flight,.11,0,rise+1);
    box(limestone,s*flight,.5*rise+.22,(start+end)/2,.14,.44,Math.hypot(end-start,rise),-Math.atan2(rise,end-start));
  }
  kit.mesh(group);
  const panels=[];
  for(const s of [-1,1]){
    const leaf=new T.Group(),frame=miniature();
    for(const u of [-.77,0,.77])frame.box(rail,u,1.5,0,.058,3,.08);
    for(const y of [.06,.76,1.5,2.25,2.95])frame.box(rail,0,y,0,1.59,.08,.08);
    frame.box(brass,-s*.65,1.31,-.1,.055,.54,.08);
    const id='G/door/'+s;
    frame.mesh(leaf).userData.glazing={id:'ny-liberty/'+id+'/frame',glass:false,revision:'public-windows-1'};
    lights(leaf,id,[-.77,0,.77],[.06,.76,1.5,2.25,2.95]);
    group.add(leaf);
    // The leaves slide behind the jambs on the lobby side. Reserve the
    // swept grid cells once, then move each collider with its own rail.
    const track=.24;
    const gate=store.add(solid(X+ox+track*S,Z+oz+track*C,.8,.055,yaw,Y-.28,Y+3,
      'smooth',{noGrip:true,sweepRadius:3.3}));
    const slide=t=>{
      const x=s*(.8+1.63*t);
      leaf.position.set(x,0,track);
      gate.x=X+ox+track*S+x*C;
      gate.z=Z+oz+track*C-x*S;
    };
    slide(0);
    panels.push(slide);
  }
  let travel=0,last=0;
  const coords=(x,z)=>[lateral(x-ox,z-oz),along(x-ox,z-oz)];
  const upper=(u,d,y)=>y>=Y+rise-.62&&(d>=end||d<=balcony||Math.abs(u)>=edge);
  const plans=fortPlans;
  const [ax,,az]=at(0,0,-3),apron=ground(ax,az);
  parent.userData.monumentVisit={
    update(x,z,y){
      const [u,d]=coords(x,z),now=performance.now();
      const target=Math.abs(u)<3.2&&Math.abs(d)<4.5&&Math.abs(y-Y)<2.4?1:0;
      const speed=Math.min(.08,(now-last)/1000)*3;last=now;
      if(travel===target)return;
      travel+=Math.min(speed,Math.max(-speed,target-travel));
      for(const slide of panels)slide(travel);
    },
    surface(x,z,y,terrain=false){
      const [u,d]=coords(x,z);
      if(y>Y+6.72||y<Y-1.5)return;
      if(d<0&&d>=-3&&Math.abs(u)<1.85)return Y+(apron-base)*(-d/3);
      if(!inRoom(u,d))return;
      if(terrain)return Y;
      if(upper(u,d,y))return Y+rise;
      return Y+(Math.abs(u)<=flight+.04?slope(d):0);
    },
    mapAt(x,z,y){
      const [u,d]=coords(x,z);
      if(d<0||!inRoom(u,d)||y>Y+6.72||y<Y-1)return;
      const top=upper(u,d,y)||(d>=(start+end)/2&&Math.abs(u)<flight);
      const label=top?t('art.fortGallery','Fort Wood · Gallery'):t('art.fortLobby','Fort Wood · Lobby');
      return {name:label,room:label,id:top?'1P':'G',plans,x:u,z:d,planAngle:-yaw,
        orientation:t('art.planEstimate','Estimated layout · Entrance at top')};
    }
  };
  // The street owner disposes geometry on eviction. These materials
  // belong to this entrance only and must not accumulate across visits.
  parent.addEventListener('removed',()=>group.traverse(o=>o.material?.dispose()));
  return {deck,voidAt};
}
