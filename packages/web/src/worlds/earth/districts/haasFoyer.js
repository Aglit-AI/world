// Q5636556 • Event-day public route. Extends haas-r4 in place.
// Cal Athletics 2022 game guide: level 1 entries, ticket control and sales.
// https://calbears.com/sports/2022/8/17/2022-haas-gameday-a-to-z-guide
// https://calbears.com/sports/2026/9/14/haas-pavilion-accessibility
// https://odac.berkeley.edu/wayfinding/campus-buildings/haas-pavilion
// 2017-18 seating chart: separated sideline blocks and twin aisles.
// https://s3.us-east-2.amazonaws.com/sidearm.nextgen.sites/calberk.sidearmsports.com/documents/2017/4/18/WBB_2017_18.pdf
// https://www.stadiumjourney.com/stadiums/haas-pavilion-s821
// Corner and sideline photos 944388f820224e5ca2cc00c83000b07d and
// d74dc0c490604cc589a35e5d185f04d4: centre hung board, dark rake, maple.
// Existing campus.json OSM edge 66:16 via campusEdgeHalls (not model.json
// building 66). Door and axis from survey. No measured circulation drawing.
// Aisle offsets, grille travel, finishes, bench positions, heights and lighting
// estimated. Northeast extension references https://dac.berkeley.edu/node/1838
// Court surface and unconnected stand blocks remain beyond the rail.
import * as T from 'three';
import {G,on} from '../../../core.js';
const haasCars=new WeakMap();
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';

export function haasEntry(district){
  const entry=district.roads?.campusEntries?.find(([name,,,d])=>
    name==='Haas Pavilion'&&d?.id==='campus-edge-66');
  if(!entry)return [];
  const door=entry[3],{x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
  if(!Number.isFinite(x+z+normal)||nx<.95||door.length<2.4)return [];
  return [{...handmade,id:'cal-haas-east',name:'Haas Pavilion · Lower bowl',
    site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],yaw:normal-Math.PI/2,
    threshold:door,doorType:door.doorType??'unknown',floor:door.y,
    offset:.78,radius:1.75,depth:66.4,half:14,ceiling:4.6,
    // Clip ground only behind the recessed north shoulder of edge 66.
    haasNorthGround:{min:-49,max:14,drop:3,shoulder:-14,slope:.42},exit:'Spieker Plaza',create:foyer}];
}

// A shared metre of matte aggregate. Reuse on subsequent mounts.
let aggregate;
function finish(mesh){
  if(!aggregate){
    const data=new Uint8Array(64*64*4);
    let seed=66;
    for(let i=0;i<data.length;i+=4){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const value=235+(seed>>>28);
      data.set([value,value,value,255],i);
    }
    aggregate=new T.DataTexture(data,64,64);
    aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;
    aggregate.generateMipmaps=true;
    aggregate.minFilter=T.LinearMipmapLinearFilter;
    aggregate.magFilter=T.LinearFilter;
    aggregate.needsUpdate=true;
  }
  const {position:p,normal:n}=mesh.geometry.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),
    Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
  mesh.geometry.setAttribute('uv',uv);
  mesh.material.map=aggregate;
  mesh.material.emissive.setHex(0xffefcf);
  mesh.material.emissiveIntensity=.105;
}

function foyer(origin,floor,site,yaw){
  const group=new T.Group(),kit=miniature(),draw=kit.box,store=createStore(),seats=[];
  const [x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  group.name='Haas Pavilion · Lower bowl';
  Object.assign(group.userData,handmade,{revision:'haas-r11',confidence:1,trainingEligible:false});
  // checkAccess reads [lateral, bottom, depth, width, height, length].
  // Keep every registered solid, including the header and the rail.
  const furniture=[],obstacles=[];
  function contact(u,v,w,d,lo,hi,prop=false){
    const [a,b]=site(u,v);
    obstacles.push([v,lo,-u,d,hi-lo,w]);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+lo,y+hi,
      prop?'thing':'smooth',{noGrip:!prop}));
  }
  function block(color,u,h,v,w,t,d,prop=false,onPlan=false){
    if(onPlan)furniture.push([v,-u,d,w]);
    draw(color,u,h,v,w,t,d);
    contact(u,v,w,d,h-t/2,h+t/2,prop);
  }
  const navy='#183752',gold='#e3ac40',bronze='#53463b',stone='#cfb693',maple='#bf8851';
  draw('#a59a8c',-6,-.09,0,12,.18,12);
  block('#e4d8c4',-6,4.7,0,12,.2,12);
  // Lining remains behind the baked exterior. The pilot owns the moving leaves.
  // Meet the pilot's inner contact at u=-.24. Preserve the 2.4 x 2.76 opening.
  const jamb=1.2,reveal=.47;
  block(stone,-.355,3.68,0,.23,1.84,2*jamb);
  draw('#486383',-.486,2.93,0,.032,.3,2*jamb);
  for(const s of [-1,1]){
    block(stone,-.355,2.3,s*3.6,.23,4.6,4.8);
    // Echo the plaza's fluted stone on the room side only.
    for(let j=0;j<6;j++)draw('#e2d3bb',-.484,2.3,s*(1.34+j*.105),.028,4.48,.062);
    block(stone,-6,2.3,s*6.1,12,4.6,.2);
    draw(navy,-6,.31,s*5.965,12,.62,.065);
    draw(gold,-6,.66,s*5.96,12,.045,.07);
    // Follow either gold line back through the opening with player clearance.
    for(const [color,v,t,d] of [[navy,1.65,.004,.18],[gold,1.51,.006,.055]]){
      draw(color,-7.3,t/2,s*v,8.6,t,d);
      draw(color,-1.5,t/2,s*(v-.36),Math.hypot(3,.72),t,d,0,s*Math.atan2(.72,3));
    }
    for(let i=0;i<5;i++){
      const u=-1.5-2.3*i;
      draw(bronze,u,4.38,s*3,.15,.43,6);
      draw('#fff2cf',u,4.14,s*2.8,.11,.05,4.65);
      // Split pennants in the arena colours above the circulation lane.
      draw(navy,u,3.21,s*5.93,1.12,1.55,.06);
      for(let j=-2;j<=2;j++)draw(gold,u+j*.2,2.68+.12*Math.abs(j),s*5.885,.2,.12,.04);
    }
  }
  // Estimated counter and two waiting benches facing it.
  block(maple,-5.2,.49,-4.42,5.2,.98,1,true);
  block(bronze,-5.2,1.035,-4.42,5.36,.11,1.13,true,true);
  for(let i=0;i<20;i++)draw('#805434',-7.65+i*.26,.51,-3.89,.06,.86,.06);
  for(const u of [-3.6,-6.8]){
    draw(navy,u,1.28,-4.39,.54,.38,.12);
    draw(gold,u,1.3,-4.32,.41,.04,.02);
    block(navy,u,.22,4.9,2.64,.44,.8,true);
    block(maple,u,.48,4.9,2.64,.08,.85,true,true);
    block(maple,u,.82,5.28,2.64,.6,.09,true);
    seats.push({x:u,y:0,z:4.9,yaw:Math.PI,width:2.64,height:.52});
  }
  // Event configuration. Raised centre of the grille, retained side panels.
  // Map x=v, z=-u. The court, team benches and upper tiers are scenery.
  const gate=1.8,aisle=1.55,port=5,rail=29;
  // Estimated cross aisle under the east rake. Keep 2.96 m from seat
  // centre to rear partition for the camera, plus a 2.54 m rear walk.
  const back=23.5,seat=26.46,run=back-18,centre=18+run/2;
  const wall=(z,x,d,w,h=4.6,color=stone)=>block(color,-z,h/2,x,d,h,w);
  for(const s of [-1,1]){
    wall(12,s*(6+gate)/2,.2,6-gate,4.6,navy);
    wall(11.8,s*(4+gate)/2,.4,4-gate,3.36,bronze);
    for(let i=8;i<=16;i++)draw('#938777',-11.56,1.65,s*i*.24,.08,3.3,.042);
    wall(12,s*10,.2,8);
    if(s>0)wall(15,14,6,.24);
    else{
      for(const z of [12.8,17.2])wall(z,-13.88,1.6,.24);
      block(navy,-15,3.62,-13.88,2.8,1.96,.24);
    }
    wall(centre,s*(14+port+aisle)/2,run,14-port-aisle,4.6,navy);
    block(stone,-centre,3.92,s*port,run,1.36,2*aisle);
    // Light strips in each passage and alumni portrait frames along the concourse.
    for(const z of [19,20.8,22.6])draw('#fff4d7',-z,3.2,s*port,.24,.06,2.45);
    for(let j=0;j<4;j++){
      const x=s*(7.2+j*1.8);
      draw(bronze,-12.15,1.95,x,.1,2.24,1.35);
      draw(navy,-12.21,1.95,x,.03,2.1,1.22);
      draw(gold,-12.24,1.16,x,.03,.16,1.06);
      kit.bead(stone,-12.26,2.4,x,.04,.27,.21);
      kit.bead('#57799b',-12.26,1.81,x,.04,.36,.49);
    }
    wall((back+26)/2,s*10,26-back,.16,4.6,navy);
    wall(27.5,s*10,3,.16,1.15,bronze);
    // Lower bench ends face the floor. Seat transforms owned by interiorPilot.
    for(const v of [1.55,8.15]){
      const x=s*v;
      wall(seat,x,.84,2.65,.5,navy);
      draw(maple,-seat,.477,x,.85,.05,2.66);
      for(const k of [-1,1]){
        draw(gold,-seat,.24,x+k*1.31,.86,.065,.04);
        draw(bronze,-seat-.425,.24,x+k*.94,.025,.31,.072);
      }
      furniture.push([x,seat,2.65,.84]);
      seats.push({x:-seat,y:0,z:x,yaw:-Math.PI/2,width:2.65,height:.5});
    }
  }
  block(navy,-12,3.98,0,.2,1.24,2*gate);
  for(let i=0;i<4;i++)draw(gold,-11.52,3.46,(i-1.5)*2,.12,.12,1.9);
  wall(centre,0,run,2*(port-aisle),4.6,navy);
  draw(stone,-(12+back)/2,-.09,0,back-12,.18,28);
  block('#e4d8c4',-15,4.7,0,6,.2,28);
  for(let j=-3;j<=3;j++){
    draw(bronze,-15,4.47,j*4,5.9,.24,.24);
    draw('#fff4d7',-15,4.31,j*4,4.8,.08,.17);
    draw(gold,-15,.006,j*4,.18,.012,3.96);
  }
  draw(navy,-(rail+back)/2,-.09,0,rail-back,.18,20);
  // Upper rake underside over both exits. Close the gap above the tunnel
  // soffits so the spectator camera cannot enter the stepped structure.
  block(navy,-22,4.7,0,8,.2,28);
  for(const s of [-1,1]){
    draw(navy,-25.93,2.3,s*16.6,.14,4.6,5.2);
    draw(navy,-27.5,.03,s*14.6,3,.16,9.2);
    for(let j=0;j<5;j++)draw(navy,-26.4-j*.51,.42-j*.04,s*14.6,.46,.42,8.9);
  }
  // Open sightline from the front bench. The contact spans the kickboard,
  // uprights and rail, not the playing surface.
  block(navy,-rail,.14,0,.16,.28,20);
  for(let j=-5;j<=5;j++)draw(bronze,-rail,.62,2*j,.08,.68,.065);
  contact(-rail,0,.16,20,.28,1.04);
  draw(gold,-rail,1,0,.18,.08,20);
  // Pete Newell Court. Long axis along v. 94 by 50 feet.
  const mid=40,half=14.326,side=7.62,ink='#142c52',light='#f6ca67';
  draw(ink,-mid,-.1,0,22,.2,38);
  for(let j=0;j<32;j++)draw(j%3?'#e0bb81':'#d7ad73',-mid-side+(j+.5)*side/16,-.047,0,side/16,.1,2*half);
  draw(ink,-mid,.007,0,2*side,.014,.06);
  function arc(z,r,start,end){
    for(let i=0;i<28;i++){
      const a=start+(end-start)*(i+.5)/28;
      draw(ink,-mid+r*Math.cos(a),.018,z+r*Math.sin(a),.065,.012,2*r*Math.tan((end-start)/56),0,-a);
    }
  }
  arc(0,1.83,0,Math.PI*2);
  for(const s of [-1,1]){
    draw(ink,-mid+s*side,.01,0,.09,.02,2*half);
    draw(ink,-mid,.01,s*half,2*side,.02,.09);
    draw('#cb9961',-mid,.013,s*(half-2.9),3.64,.015,5.8);
    arc(s*8.53,1.83,0,Math.PI*2);
    arc(s*12.75,6.75,s>0?Math.PI:0,s>0?2*Math.PI:Math.PI);
    draw(navy,-mid,1.2,s*16.55,1.36,2.4,1.38);
    kit.rod(gold,[-mid,1.8,s*16.55],[-mid,3.45,s*13.16],.15);
    draw('#acbcc3',-mid,3.49,s*13.12,1.83,1.07,.07);
    kit.hoop('#e76130',-mid,3.05,s*12.82,.23,Math.PI/2);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      kit.rod('#faf3dc',[-mid+.22*Math.cos(a),3.05,s*12.82+.22*Math.sin(a)],
        [-mid+.14*Math.cos(a),2.68,s*12.82+.14*Math.sin(a)],.012);
    }
  }
  // Stepped stands batched into the existing kit. No seat markers across
  // the boundary rail. Preserve both east tunnel heads through the rake.
  for(let j=0;j<25;j++){
    const t=11.5+j*.8;
    for(const s of [-1,1]){
      for(let n=-2;n<=2;n++){
        const v=n*7.4;
        if(s===1&&j<10)continue;
        const h=s===1?6.9+(j-10)*.4:.35+j*.47;
        const x=-mid+s*t;
        draw('#817e76',x,h-.26,v,.81,.52,6.82);
        draw(j%5?navy:'#264d76',x,h+.22,v,.55,.36,6.68);
        // Break up the near-facing lower chair backs in the same mesh.
        // Upper and end stands retain the long bench profiles.
        if(s<0&&j<6){
          for(let k=0;k<12;k++){
            const shade=['#204566','#1b3756','#295078'][(k+j+2*n+6)%3];
            draw(shade,x-.3,h+.53,v+(k-5.5)*.557,.105,.47,.526);
          }
        }else draw(navy,x+s*.3,h+.53,v,.1,.48,6.68);
      }
      for(const x of [-8,0,8]){
        const z=s*(19.45+j*.65),h=.35+j*.47;
        draw('#817e76',x-mid,h-.26,z,7.52,.52,.66);
        draw(navy,x-mid,h+.23,z,7.45,.39,.62);
      }
    }
  }
  for(let i=0;i<10;i++){
    const h=4.98+i*.18;
    for(const v of [-10,0,10]){
      draw('#6a7380',-25.6+i*.8,h,v,.81,.34,9.2);
      draw(navy,-25.6+i*.8,h+.26,v,.58,.39,9.1);
    }
  }
  // Survey 66 in door coordinates (depth = -u). A conservative inscribed
  // rectangle is depth 8..72, v +/-36. East closure bridges the existing
  // 4.8 m foyer and concourse lids. Only the outboard returns reach grade.
  draw('#202637',-mid,15.6,0,64,.25,72);
  draw(ink,-8,10.15,0,.28,10.7,72);
  draw(ink,-72,7.7,0,.28,15.6,72);
  for(const s of [-1,1]){
    draw(ink,-8,2.35,s*25,.28,4.9,22);
    if(s>0)draw(ink,-mid,7.7,36,64,15.6,.28);
    else{
      draw(ink,-14.45,7.7,-36,12.9,15.6,.28);
      draw(ink,-48.05,7.7,-36,47.9,15.6,.28);
      draw(ink,-22.5,15.13,-36,3.2,.74,.28);
    }
    for(let i=-4;i<=4;i++){
      draw(i%2?gold:'#518cbb',-mid+31.8*s,13,i*7.8,.14,.65,7.6);
      draw('#fcf2cf',-mid+s*10,14.65,i*7,1.15,.18,3.6);
    }
  }
  for(let i=-4;i<=4;i++)draw('#404855',-mid,15.1,i*8,64,.68,.36);
  draw(ink,-mid,10.9,0,6,4.2,6);
  draw(light,-mid,9,0,6.11,.27,6.11);
  for(const s of [-1,1]){
    kit.rod(bronze,[-mid+s*2,13,0],[-mid+s*2,15.4,0],.08);
  }
  // Northeast service spine, inside the survey ring and beyond the east
  // rake (last block ends at |v|=18.21). Plan x=v, z=-u, +z west.
  // UC DAC lists six floors. Use a continuous stair beside the return
  // corridor, not a second elevator (Cal places the lift in the NW).
  const levels=[
    ['B','Equipment','Locker room'],
    ['1','East toilets','Court toilets'],
    ['2','Event office','Stewards'],
    ['3','North toilets','Officials'],
    ['4','Event supplies','Ushers'],
    ['5','Plant','Maintenance']
  ];
  const rise=3,steps=18,runStart=13,runEnd=20.2,flightX=-33.5;
  const windowGlass=new T.MeshPhongMaterial({color:0xb9d8df,transparent:true,
    opacity:.33,shininess:54,depthWrite:false});
  const pane=new T.BoxGeometry(.044,1.16,2.36);
  // Nine two-way manual sliders. Keep the effective opening, the meshes
  // and the pilot's smooth contacts on the same scalar travel.
  const privacy=[];
  function body(){
    const player=G.player,p=player?.pos;
    if(!p)return;
    const dx=p.x-group.position.x,dz=p.z-group.position.z;
    return {x:dx*Math.sin(yaw)+dz*Math.cos(yaw),z:dz*Math.sin(yaw)-dx*Math.cos(yaw),
      h:p.y-y,r:Math.max(.42,player.shape?.r||0)+.05,height:Math.max(1.85,player.shape?.height||0)};
  }
  function occupied(d,p){
    return p&&p.h+p.height>d.h&&p.h<d.h+d.height&&
      Math.abs(p.z-d.z)<p.r+.11&&Math.abs(p.x-d.x)<p.r+d.width/2;
  }
  function slider(f,x,z,width,stall,side){
    const h=f.y,height=stall?2.36:2.54;
    const d={id:f.id,x,z,h,width,height,stall,parts:[]};
    // At bind the only admissible position for a leaf crossing a body
    // is fully retracted. Its carriage sits inside a permanent return.
    d.t=d.target=occupied(d,body())?1:0;
    for(const sign of [-1,1]){
      const w=stall?.68:1,closed=x+sign*(width-w)/2;
      const open=stall?x-width/2-w/2:closed+sign;
      const track=stall?z+side*sign*.029:z;
      const leaf=miniature();
      leaf.box(stall?'#497175':navy,0,height/2,0,.048,height,w);
      for(const face of [-1,1]){
        leaf.box(bronze,face*.025,1.06,(stall?1:-sign)*(w/2-.115),.002,.34,.088);
        leaf.box(gold,face*.025,height-.16,0,.002,.026,w-.04);
      }
      const mesh=leaf.mesh(group);
      finish(mesh);
      const center=closed+(open-closed)*d.t;
      mesh.position.set(-track,h,center);
      const [X,Z]=site(-track,center);
      const q=store.add(box(origin.x+X,origin.z+Z,.026,w/2,yaw,y+h,y+h+height,
        'smooth',{noGrip:true,sweepRadius:w/2+Math.abs(open-closed)+.07}));
      d.parts.push({track,w,mesh,q,closed,open});
    }
    privacy.push(d);
  }
  function pose(d,t){
    d.t=t;
    for(const part of d.parts){
      const x=part.closed+(part.open-part.closed)*t;
      const [X,Z]=site(-part.track,x);
      part.mesh.position.z=x;
      part.q.x=origin.x+X;
      part.q.z=origin.z+Z;
    }
  }
  const liftId='cal-haas-nw',cx=-44.6,doorZ=63.4;
  const sheets=levels.map(([id,a,b],i)=>{
    const h=(i-1)*rise;
    const f={id,y:h,building:'cal-haas-east',revision:'haas-r11',partial:true,
      source:'https://calbears.com/sports/2026/9/14/haas-pavilion-accessibility',
      estimated:true,continuousHall:true,glazingLines:[],features:[],rooms:[],doors:[],furniture:[],footprints:[]};
    const area=(name,x,z,w,d)=>f.rooms.push({id:id+'.ne.'+f.rooms.length,kind:'hall',name,x,z,w,d});
    function slab(x,z,w,d){
      block('#a49987',-z,h-.09,x,d,.18,w);
    }
    // Shaft remains clear from the basement to the service ceiling.
    slab(-26,16.9,12,15.8);
    slab(flightX,11,3,4);
    slab(flightX,22.5,3,4.6);
    const clear=i===5?2.6:2.82;
    function panel(x,z,w,d,paint=stone){
      block(paint,-z,h+clear/2,x,d,clear,w);
      f.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
        [x+w/2,z+d/2],[x-w/2,z+d/2]]});
    }
    // The north spine sits outside the end stands, inside survey 66.
    // West landing opens sideways after the last riser, never onto it.
    panel(-34.9,14.95,.2,11.9,navy);
    panel(-34.9,24.45,.2,.7,navy);
    slab(-35.57,22.5,1.14,3.2);
    area('North link',-36.14,20.9,1.14,3.2);
    f.doors.push([-35,22.5,0,3.2],[-36.14,22.5,0,3.2]);
    for(const z of [20.8,24.2])panel(-35.57,z,1.14,.2,navy);
    slab(-42.57,41.8,12.86,43.2);
    panel(-48.9,41.8,.2,43.2);
    panel(-42.47,20.3,12.66,.2);
    // The retained bowl lining is the east wall of this corridor.
    for(const [z,d] of [[20.65,.5],[43.75,39.3]]){
      contact(-z,-36,d,.28,h,h+clear);
      if(i===0)draw(navy,-z,-1.55,-36,d,2.9,.28);
    }
    area('North concourse',-41,20.2,4.86,38);
    area('Northwest lift lobby',-49,58.2,12.86,5.2);
    for(let j=0;j<11;j++){
      const z=22.5+3.8*j;
      draw(bronze,-z,h+clear-.04,-38.67,.22,.08,3.96);
      draw('#ffe9bb',-z,h+clear-.095,-38.67,.14,.03,3.78);
      if(j>0){
        draw(gold,-z,h+1.22,-36.365,3.48,.085,.05);
        draw('#427194',-z,h+.57,-36.36,3.48,1.1,.04);
      }
    }
    const service=[
      ['Laundry','Kit storage','Training supplies','Team lockers'],
      ['Event operations','Volunteer room','Guest services','Northwest toilets'],
      ['Catering','Stewards office','Program sales','West toilets'],
      ['Northwest lounge','Team store','North toilets west','North toilets east'],
      ['Equipment store','Media workroom','Ushers office','Upper lounge'],
      ['Electrical','Ventilation','Building supplies','Service office']
    ][i];
    const seatAt=(x,z,facing)=>{
      fixed(navy,x,z,2.68,.74,.44);
      block(maple,-z,h+.48,x,.74,.08,2.68);
      block(navy,-z+facing*.33,h+.75,x,.08,.46,2.68);
      seats.push({x:-z,y:h,z:x,yaw:-facing*Math.PI/2,width:2.68,height:.52});
    };
    seatAt(-38.8,62.55,-1);
    panel(-44.9,39.2,7.8,.2);
    panel(-44.9,58.1,7.8,.2);
    for(const [j,name] of service.entries()){
      const side=j%2?1:-1,axis=j<2?29.7:48.7,entry=axis+side*1.5;
      const far=axis+side*9.5,edge=far-side*(j===0||j===3?.2:.1);
      const wc=name.includes('toilets');
      if(side<0){
        area('Service cross aisle '+(j/2+1),-49,axis-1.5,8,3);
        f.doors.push([-41,axis,0,3]);
      }
      area(name,-49,Math.min(entry,far),8,8);
      panel(-41.1,(entry+edge)/2,.2,Math.abs(edge-entry),navy);
      const plane=entry+side*.09;
      for(const s of [-1,1]){
        for(const face of [-1,1])panel(-45+s*1.5,plane+face*.062,1,.056,navy);
        panel(-45+s*2.4,plane,.8,.18,navy);
        block(navy,-plane,h+(clear+2.54)/2,-45+s*1.5,.068,clear-2.54,1);
      }
      block(maple,-plane,h+(clear+2.54)/2,-45,.18,clear-2.54,2);
      slider(f,-45,plane,2,false,side);
      for(const z of [entry+side*2,edge-side*2]){
        draw(bronze,-z,h+clear-.032,-45,.42,.064,3);
        draw('#fff5dc',-z,h+clear-.076,-45,.36,.024,2.82);
      }
      if(wc){
        f.features.push({id:'nw-wc-'+id+'-'+j,kind:'restroom',name,x:-45,z:entry+side*1.45,to:[],estimated:true});
        for(const x of [-46.78,-44.72])panel(x,edge-side*1.39,.08,2.78,'#91a6a6');
        for(const left of [-48.8,-46.74]){
          const x=left+.84,z=edge-side*.45,front=edge-side*2.69;
          fixed('#e4e0da',x,z,.58,.86,.43);
          draw('#fff9ea',-z,h+.45,x,.69,.04,.58);
          block('#f3ebdf',-z-side*.3,h+.68,x,.2,.5,.56);
          kit.rod(bronze,[-edge+side*.09,h+.84,x-.58],[-edge+side*.09,h+.84,x+.58],.032);
          for(const face of [-1,1])panel(left+.34,front+face*.076,.68,.028,'#91a6a6');
          block(bronze,-front,h+(clear+2.36)/2,left+.34,.124,clear-2.36,.68);
          block(bronze,-front,h+(clear+2.36)/2,left+1.33,.18,clear-2.36,1.3);
          slider(f,left+1.33,front,1.3,true,side);
        }
        const sink=entry+side*3.2;
        fixed('#687f82',-41.68,sink,.96,3.1,.87);
        draw('#bdd0ce',-sink,h+1.58,-41.23,3,.94,.06);
        for(const k of [-1,0,1]){
          kit.bead('#fff9ea',-sink+k,h+.89,-41.74,.38,.08,.3);
          draw(bronze,-sink+k,h+1,-41.43,.07,.26,.07);
          draw(bronze,-sink+k,h+1.13,-41.55,.07,.07,.31);
        }
      }else{
        const rack=edge-side*.42,metal=i===0||i===5;
        fixed(metal?'#435b6b':bronze,-45,rack,6.8,.84,1.92);
        for(let k=0;k<8;k++){
          const x=-47.975+k*.85;
          draw(metal?'#738794':maple,-rack+side*.44,h+.97,x,.04,1.84,.82);
          draw(gold,-rack+side*.478,h+.98,x+.29,.036,.18,.028);
          for(let n=0;n<3;n++)draw(navy,-rack+side*.466,h+1.62+n*.064,x,.012,.028,.5);
        }
        seatAt(-45,edge-side*2.75,-side);
        const desk=entry+side*2.32;
        fixed(bronze,-42,desk,1.16,2.72,.84);
        draw(maple,-desk,h+.88,-42,2.72,.08,1.16);
        draw(navy,-desk,h+1.17,-41.86,.88,.5,.09);
        draw('#537e89',-desk,h+1.17,-41.915,.78,.4,.02);
      }
    }
    panel(-47.6,63.3,2.4,.2);
    panel(-39.47,63.3,6.66,.2);
    f.features.push({id:liftId,kind:'lift',name:'Northwest elevator',x:cx,z:doorZ,
      to:levels.map(row=>row[0]).filter(k=>k!==id),shaftClear:true,liftDir:-1,estimated:true});
    f.doors.push([cx,doorZ,1.6,0]);
    panel(-27.4,9.1,14.8,.2);
    panel(-27.4,24.7,14.8,.2);
    if(id==='1'){
      panel(-20.1,11.4,.2,4.4);
      panel(-20.1,20.5,.2,8.2);
      f.doors.push([-20,15,0,2.8],[-14,15,0,2.8]);
      area('North passage',-20,13.6,6,2.8);
    }else panel(-20.1,16.9,.2,15.4);
    area('North landing',-35,9,7,4);
    area('Return aisle',-32,13,4,7.2);
    area('West landing',-35,runEnd,7,4.6);
    area('North lobby',-28,13.6,8,2.8);
    area('North stair',-35,13,3,7.2);
    // Continuous string wall in the thickness of the adjacent slab.
    panel(-32.09,16.6,.18,7.2,navy);
    if(i)block(navy,-16.6,h-.09,-32.09,7.2,.18,.18);
    if(!i)panel(-33.4,20.3,2.8,.2,navy);
    if(i===5)panel(-33.4,12.9,2.8,.2,navy);
    const link=(j,z)=>{
      const to=levels[j][0],up=j>i,key='ne-'+Math.min(i,j);
      const pin={kind:'stairs',id:key,connectionId:key,name:'North stair · '+to,
        x:flightX,z,to:[to],estimated:true};
      if(up)pin.flights=[{to,runs:[[flightX,13,flightX,runEnd,2.6,rise,steps]]}];
      f.features.push(pin);
      f.doors.push([flightX,up?13:runEnd,2.6,0]);
    };
    if(i)link(i-1,21);
    if(i<5){
      link(i+1,12.2);
      for(let j=0;j<steps;j++){
        const z=13+(j+.5)*.4,top=h+rise*(j+1)/steps;
        draw('#857e72',-z,top-.1,flightX,.4,.2,2.62);
        draw(gold,-z+.17,top+.002,flightX,.052,.004,2.6);
        const [X,Z]=site(-z,flightX);
        store.add(box(origin.x+X,origin.z+Z,.2,1.31,yaw,y+top-.2,y+top,'smooth',{stair:true,noGrip:true}));
      }
      for(const x of [-34.72,-32.27]){
        // Same swept handrail line supported by the end posts. The
        // full side walls stop a jump even above the handrail.
        for(let j=0;j<steps;j++){
          const z=13+(j+.5)*.4,base=h+j*rise/steps;
          contact(-z,x,.4,.09,base,base+1.11);
        }
        kit.rod(gold,[-13,h+.98,x],[-runEnd,h+3.98,x],.042);
        for(let j=0;j<6;j++){
          const z=13.2+j*1.36;
          draw(bronze,-z,h+.54+(z-13)/2.4,x,.045,.9,.045);
        }
      }
    }
    for(const [x,z] of [[-33.5,11],[-33.5,22],[-30,15],[-24,15],[-24,11],[-24,20]]){
      draw(bronze,-z,h+clear-.035,x,.32,.07,1.96);
      draw('#fff2cc',-z,h+clear-.082,x,.24,.024,1.8);
    }
    function fixed(color,x,z,w,d,t){
      block(color,-z,h+t/2,x,d,t,w);
      f.furniture.push([x,z,w,d]);
    }
    for(const side of [-1,1]){
      const name=side<0?a:b,entry=15+side*1.4;
      const wash=name.endsWith('toilets'),far=side<0?9.2:24.6;
      const start=side<0?9:16.4,length=side<0?4.6:8.4;
      area(name,-28,start,8,length);
      const end=side<0?9.2:24.6;
      panel(-27.9,(end+entry)/2,.2,Math.abs(end-entry));
      // Enclosed leaf pockets. Solid on both faces, continuous across
      // the rear jamb, clear for the entire travel behind the trim.
      const plane=entry+side*.09;
      if(wash){
        for(const sign of [-1,1]){
          panel(-24+sign*1.5,plane-.062,1,.056,navy);
          panel(-24+sign*1.5,plane+.062,1,.056,navy);
          panel(-24+sign*2.4,plane,.8,.18,navy);
          block(navy,-plane,h+(clear+2.54)/2,-24+sign*1.5,.068,clear-2.54,1);
        }
        slider(f,-24,plane,2,false,side);
      }else panel(-26.4,plane,2.8,.18,navy);
      if(!wash&&id!=='B'&&id!=='5'){
        const z=entry+side*.09;
        block(navy,-z,h+.49,-21.6,.18,.98,2.8);
        block(navy,-z,h+(clear+2.14)/2,-21.6,.18,clear-2.14,2.8);
        for(const x of [-22.89,-20.31])block(bronze,-z,h+1.56,x,.18,1.16,.22);
        const glass=new T.Mesh(pane,windowGlass);
        glass.position.set(-z,h+1.56,-21.6);
        group.add(glass);
        contact(-z,-21.6,.044,2.36,h+.98,h+2.14);
        f.glazingLines.push([-22.78,z,-20.42,z]);
        f.footprints.push({kind:'partition',points:[[-23,z-.09],[-20.2,z-.09],[-20.2,z+.09],[-23,z+.09]]});
      }else if(!wash)panel(-21.6,plane,2.8,.18,navy);
      block(maple,-entry-side*.09,h+(clear+2.54)/2,-24,.18,clear-2.54,2);
      if(!wash)f.doors.push([-24,plane,2,0]);
      if(wash){
        f.features.push({id:id+'-'+side,kind:'restroom',name,x:-24,z:entry+side*1.2,to:[],estimated:true});
        // Two tiled bays, a side-transfer space and a recessed vanity.
        const back=far-side*.45;
        for(const x of [-26.96,-25.05]){
          fixed('#dedbd1',x,back,.58,.86,.43);
          draw('#fbf5e6',-back,h+.446,x,.72,.032,.59);
          block('#faf2de',-back-side*.3,h+.68,x,.2,.5,.56);
          kit.rod(bronze,[-far+side*.08,h+.86,x-.53],[-far+side*.08,h+.86,x+.55],.034);
        }
        const front=far-side*2.19;
        for(const x of [-25.78,-23.72])panel(x,far-side*1.14,.08,2.28,'#91a6a6');
        // Each 1.98 m bay has a 680 mm stack beside a clear 1.30 m
        // opening. Both tracks telescope into a lined, stationary pocket.
        for(const left of [-27.8,-25.74]){
          for(const face of [-1,1])panel(left+.34,front+face*.076,.68,.028,'#91a6a6');
          block(bronze,-front,h+(clear+2.36)/2,left+.34,.124,clear-2.36,.68);
          block(bronze,-front,h+(clear+2.36)/2,left+1.33,.18,clear-2.36,1.30);
          slider(f,left+1.33,front,1.30,true,side);
        }
        const vz=entry+side*1.95;
        fixed('#687f82',-20.62,vz,.84,2.6,.84);
        draw('#c5d2cf',-vz,h+1.56,-20.23,2.48,.97,.048);
        for(const dz of [-.63,.63]){
          kit.bead('#fff6e6',-vz+dz,h+.86,-20.7,.42,.08,.3);
          draw(bronze,-vz+dz,h+1,-20.4,.08,.32,.08);
          draw(bronze,-vz+dz,h+1.13,-20.54,.08,.06,.2);
        }
      }else{
        const locker=name==='Locker room';
        const z=far-side*.4;
        fixed(locker?'#315477':bronze,-24,z,6.8,.8,1.98);
        for(let j=0;j<10;j++){
          const x=-27.06+j*.68;
          draw(locker?navy:maple,-z+side*.02+side*.4,h+1,x,.04,1.9,.65);
          draw(gold,-z+side*.457,h+1.08,x+.23,.074,.18,.038);
          for(let k=0;k<4;k++)draw(ink,-z+side*.445,h+1.62+k*.057,x,.01,.022,.38);
        }
        if(side>0){
          const benchZ=21.6;
          fixed(navy,-24,benchZ,2.68,.78,.44);
          block(maple,-benchZ,h+.48,-24,.78,.08,2.68);
          for(let k=-3;k<=3;k++)draw('#94653a',-benchZ+k*.102,h+.521,-24,.008,.002,2.67);
          seats.push({x:-benchZ,y:h,z:-24,yaw:Math.PI/2,width:2.68,height:.52});
          fixed(bronze,-21,18.95,1,2.56,.83);
          draw(maple,-18.95,h+.86,-21,2.56,.06,1);
          draw(navy,-18.95,h+1.11,-20.8,.8,.44,.08);
        }
      }
    }
    return f;
  });
  block('#c7bba5',-16.9,14.68,-27.5,15.8,.16,15);
  // Bridge the old concourse end to the north lobby, with no second
  // shell at the outer threshold. Its 2.8 m gap is continuous both ways.
  block('#a49987',-15,-.09,-17,2.8,.18,6);
  block('#e4d8c4',-15,2.73,-17,2.8,.18,6);
  for(const s of [-1,1])block(navy,-15-s*1.5,1.41,-17,.2,2.82,6);
  draw('#fff2cf',-15,2.61,-17,.22,.06,4);
  // The northwest bank has one car. Each section ends on the entrance
  // plane. Never continue a storey deck through the hoistway.
  const carZone=(x,z)=>Math.abs(x-cx)<=1.8&&z>doorZ&&z<=66.4;
  const wing=(x,z)=>x>=-49&&x<=-36.14&&z>=20.2&&z<=doorZ||
    x>=-36.14&&x<=-35&&z>=20.9&&z<=24.1||carZone(x,z);
  block('#c7bba5',-41.8,14.68,-42.57,43.2,.16,12.86);
  block('#c7bba5',-22.5,14.68,-35.57,3.2,.16,1.14);
  block(bronze,-64.9,14.99,cx,3,.18,3.6);
  block(bronze,-64.9,-3.59,cx,3,.18,3.6);
  for(const s of [-1,1]){
    block(bronze,-64.9,5.7,cx+s*1.7,3,18.4,.2);
    block(navy,-doorZ-.07,5.7,cx+s*1.2,.05,18.4,.8);
  }
  block(stone,-66.3,5.7,cx,.2,18.4,3.2);
  const p0=body(),retained=G.player&&haasCars.get(G.player);
  const rebound=p0&&Math.abs(p0.x-cx)<=1.8&&p0.z>=doorZ-p0.r-.22&&p0.z<66.4;
  const stopIndex=h=>Math.max(0,Math.min(5,Math.round(h/3)+1));
  const ridingAgain=rebound&&retained&&p0.z>doorZ+.28&&Math.abs(p0.h-retained.h)<.85;
  const car=ridingAgain?retained:{at:rebound?stopIndex(p0.h):1,target:null,rider:false,
    h:rebound?3*(stopIndex(p0.h)-1):0,t:rebound?1:0};
  if(G.player)haasCars.set(G.player,car);
  const hardware=[],moving=[];
  const cab=miniature();
  function movingBox(x,z,w,d,lo,hi){
    const [X,Z]=site(-z,x);
    const q=store.add(box(origin.x+X,origin.z+Z,d/2,w/2,yaw,y+car.h+lo,y+car.h+hi,
      'smooth',{noGrip:true}));
    moving.push({q,lo,hi});
    return q;
  }
  function cabin(color,x,h,z,w,t,d,solid=true){
    cab.box(color,-z,h,x,d,t,w);
    if(solid)movingBox(x,z,w,d,h-t/2,h+t/2);
  }
  cabin('#575c60',cx,-.08,64.85,3.16,.16,2.7);
  cabin('#f3e2c7',cx,2.64,64.85,3.16,.12,2.7);
  cabin('#ffefce',cx,2.56,64.85,1.6,.04,1.38,false);
  cabin(maple,cx,1.29,66.12,3.16,2.58,.16);
  for(const s of [-1,1]){
    cabin('#b8a686',cx+s*1.5,1.29,64.83,.16,2.58,2.42);
    cabin(gold,cx+s*1.36,1,64.86,.12,.08,1.98);
    cabin(bronze,cx+s*1.11,1.29,63.59,.62,2.58,.06);
  }
  cabin(navy,cx+.85,1.32,66,.6,.81,.08,false);
  for(let k=0;k<6;k++)cabin(gold,cx+.75+k%2*.2,1.11+.21*Math.floor(k/2),65.94,.1,.1,.04,false);
  const cabinMesh=cab.mesh(group);
  cabinMesh.position.y=car.h;
  finish(cabinMesh);hardware.push(cabinMesh);
  const lifts=[];
  function pair(z,idx){
    const inner=idx===-1,h=inner?car.h:sheets[idx].y;
    const t=inner||idx===car.at?car.t:0;
    const pair=[];
    for(const sign of [-1,1]){
      const leaf=miniature();
      leaf.box(inner?'#927857':'#7a8589',0,1.26,0,.05,2.52,.8);
      leaf.box(gold,.027,1.26,-sign*.375,.004,2.5,.034);
      const mesh=leaf.mesh(group);hardware.push(mesh);finish(mesh);
      const x=cx+sign*(.4+t*.8);
      mesh.position.set(-z,h,x);
      const [X,Z]=site(-z,x);
      const q=store.add(box(origin.x+X,origin.z+Z,.03,.4,yaw,y+h,y+h+2.52,'smooth',
        {noGrip:true,sweepRadius:1.26}));
      pair.push({mesh,q,sign,z});
    }
    return pair;
  }
  for(const [k,f] of sheets.entries()){
    const next=k===5?14.6:f.y+2.82;
    for(const s of [-1,1]){
      block(navy,-doorZ+.085,(next+f.y)/2,cx+s*1.2,.05,next-f.y,.8);
      block(bronze,-doorZ+.1,(next+f.y)/2,cx+s*1.7,.2,next-f.y,.2);
    }
    block(bronze,-doorZ-.05,f.y-.09,cx,.1,.18,1.6);
    block(navy,-doorZ+.05,(next+f.y+2.52)/2,cx,.1,next-f.y-2.52,1.6);
    draw(bronze,-doorZ+.13,f.y+1.18,cx+1.14,.04,.44,.22);
    draw(gold,-doorZ+.158,f.y+1.22,cx+1.14,.016,.1,.1);
    draw('#fff1cd',-61.28,f.y+(k===5?2.52:2.74),cx,.46,.08,2.7);
    lifts.push(pair(doorZ,k));
  }
  const insidePair=pair(doorZ+.13,-1);
  function syncCar(){
    cabinMesh.position.y=car.h;
    for(const {q,lo,hi} of moving){q.lo=y+car.h+lo;q.top=y+car.h+hi}
    for(const row of [insidePair,lifts[car.at]])for(const {mesh,q,sign,z} of row){
      const x=cx+sign*(.4+.8*car.t),h=row===insidePair?car.h:sheets[car.at].y;
      const [X,Z]=site(-z,x);
      mesh.position.set(-z,h,x);
      q.x=origin.x+X;q.z=origin.z+Z;q.lo=y+h;q.top=y+h+2.52;
    }
  }
  function liftStops(){
    return sheets.map((f,k)=>({id:liftId,floor:f.id,x:cx,z:doorZ,y:f.y,dir:-1,
      mounted:cabinMesh.parent===group&&lifts[k].every(l=>l.mesh.parent===group),
      gate:lifts[k].length===2&&lifts[k].every(l=>l.q.top>=y+f.y+2.5&&l.q.lo<=y+f.y),
      levels:sheets.map(row=>row.id)}));
  }
  let controls,offMode;
  const available=()=>G.mode==='play'&&!G.menu&&!G.uiHold&&!G.dialogue?.active;
  function hideLift(){
    if(!controls)return;
    controls.remove();controls=null;offMode?.();offMode=null;
    window.removeEventListener('keydown',liftKey,true);
  }
  function inCar(p){
    return p&&Math.abs(p.x-cx)<1.42&&p.z>doorZ+.16&&p.z<66.04&&Math.abs(p.h-car.h)<1.25;
  }
  function sweep(p){
    return p&&p.h<car.h+2.52&&p.h+p.height>car.h-.16&&
      Math.abs(p.x-cx)<1.61+p.r&&p.z>doorZ-.04-p.r&&p.z<doorZ+.17+p.r;
  }
  function choose(k){
    const p=body();
    if(!controls||!available()||car.target!==null||car.t!==1||!inCar(p)||sweep(p)||
       !G.player.grounded||Math.abs(p.h-car.h)>.14||k===car.at)return;
    car.target=k;car.rider=true;hideLift();
  }
  function liftKey(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.isComposing||!available()||
      e.target?.closest?.('input,textarea,[contenteditable]'))return;
    const k=sheets.findIndex(f=>f.id===e.key.toUpperCase());
    if(k<0)return;
    e.stopImmediatePropagation();e.preventDefault();choose(k);
  }
  function showLift(){
    if(controls)return;
    G.sys.input?.exitPointerLock?.();
    controls=document.createElement('div');
    controls.className='lift-stops';
    controls.setAttribute('role','group');controls.setAttribute('aria-label','Northwest elevator');
    controls.style.cssText='position:fixed;z-index:50;bottom:18%;left:50%;transform:translateX(-50%);display:grid;gap:6px;width:min(260px,88vw);max-height:66dvh;overflow-y:auto;overscroll-behavior:contain;pointer-events:auto;touch-action:pan-y';
    const labels=['Equipment','Spieker Plaza','Concourse','North lounge','Upper lounge','Maintenance'];
    for(let k=5;k>=0;k--){
      const b=document.createElement('button');
      b.className='dlg-choice';b.type='button';b.disabled=k===car.at;
      b.textContent=sheets[k].id+' · '+labels[k];b.style.minHeight='44px';
      b.setAttribute('aria-keyshortcuts',sheets[k].id);
      b.onclick=()=>choose(k);
      controls.append(b);
    }
    for(const name of ['pointerdown','touchstart','click'])controls.addEventListener(name,e=>e.stopPropagation());
    document.body.append(controls);
    window.addEventListener('keydown',liftKey,true);
    offMode=on('mode:changed',hideLift);
  }
  function drive(p,inside){
    if(!p||!inside||!available()){hideLift();return}
    if(firstBind&&!rebound&&Math.abs(p.x-cx)<1.61+p.r&&p.z>doorZ-.04-p.r&&p.z<66.04&&!car.rider){
      car.at=stopIndex(p.h);car.h=sheets[car.at].y;
      car.t=1;car.target=null;syncCar();refresh();
    }
    const dt=Math.min(.05,Math.max(0,G.time.dt||0));
    const near=Math.abs(p.x-cx)<1.62&&p.z>=doorZ-2.35&&p.z<66.04;
    const k=stopIndex(p.h),here=near&&Math.abs(p.h-sheets[k].y)<.92;
    const t=car.t,at=car.at,h=car.h;
    const parked=car.h===sheets[car.at].y;
    const held=parked&&car.t>0&&sweep(p);
    if(parked&&car.target!==null&&(held||car.rider&&(!inCar(p)||!G.player.grounded))){
      car.target=null;car.rider=false;
    }
    if(car.target===null&&here&&!held&&k!==car.at)car.target=k;
    const open=held||parked&&car.target===null&&(here&&k===car.at||inCar(p));
    car.t=Math.max(0,Math.min(1,car.t+(open?1:-1)*dt*1.9));
    if(car.target!==null&&car.t===0){
      const end=sheets[car.target].y,d=end-car.h;
      car.h=Math.abs(d)<=dt*2.2?end:car.h+Math.sign(d)*dt*2.2;
      if(car.rider){
        G.player.pos.y=y+car.h;
        G.player.vel.y=0;
      }
      if(car.h===end){car.at=car.target;car.target=null;car.rider=false}
    }
    if(t!==car.t||h!==car.h)syncCar();
    if(t!==car.t||at!==car.at||parked!==(car.h===sheets[car.at].y))refresh();
    if(car.t===1&&inCar(p)&&!held&&G.player.grounded)showLift();
    else hideLift();
  }
  function disposeLift(){
    hideLift();
    for(const part of hardware){part.geometry.dispose();part.material.dispose()}
  }
  const mesh=kit.mesh(group);
  finish(mesh);
  // One texture for all four scoreboard faces. Batch the faces in one draw.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=navy;ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#fff6de';ctx.textAlign='center';ctx.font='bold 44px sans-serif';
  ctx.fillText('HAAS PAVILION',256,58);
  ctx.fillStyle=gold;ctx.font='italic bold 84px serif';
  ctx.fillText('Cal',256,155);
  ctx.font='bold 32px sans-serif';ctx.fillText('GOLDEN BEARS',256,221);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const signs=new T.BoxGeometry(6.18,3.14,6.18);
  signs.setDrawRange(0,36);
  const sign=new T.Mesh(signs,new T.MeshBasicMaterial({map}));
  sign.position.set(-mid,11,0);
  group.add(sign);
  const lamp=new T.PointLight(0xffedce,60,15,2);
  lamp.position.set(-15,3.95,0);
  group.add(lamp);
  const rooms=[
    {id:'east.sill',kind:'hall',x:-jamb,z:0,w:2*jamb,d:reveal},
    {id:'east.foyer',name:'East foyer',kind:'hall',x:-6,z:reveal,w:12,d:12-reveal},
    {id:'east.concourse',name:'Lower concourse',kind:'hall',x:-14,z:12,w:28,d:6},
    ...[-1,1].map(s=>({id:'aisle'+s,kind:'hall',x:s*port-aisle,z:18,w:2*aisle,d:run})),
    {id:'lower',name:'Lower bowl',kind:'hall',x:-10,z:back,w:20,d:rail-back}
  ];
  const plans=[{id:'1',building:'cal-haas-east',revision:'haas-r11',y:0,partial:true,estimated:true,
    // No partition at the sill. Keep the z=12 walls and recessed grille returns.
    continuousHall:true,footprints:[-1,1].map(side=>({kind:'partition',points:[
      [side*gate,11.6],[side*4,11.6],[side*4,11.9],
      [side*14,11.9],[side*14,12.1],[side*gate,12.1]
    ]})),
    source:'https://calbears.com/sports/2022/8/17/2022-haas-gameday-a-to-z-guide',
    rooms,doors:[[0,0,2*jamb,0],[0,12,2*gate,0],
      ...[-1,1].flatMap(s=>[18,back].map(z=>[s*port,z,2*aisle,0]))],furniture,
    features:[{kind:'exit',id:'campus-edge-66',name:'Spieker Plaza',x:0,z:0,to:[],
      publicEntry:true,outdoors:true,estimated:true}]}];
  const main=plans[0];
  for(const key of ['rooms','doors','features','furniture','footprints'])main[key].push(...sheets[1][key]);
  sheets[1]=main;
  plans.splice(0,1,...sheets);
  // Expanded map uses actual obstruction for travel. Like Doe, supply
  // a separate operable-door pose to the static route reviewer.
  function blockers(open){
    const rows=obstacles.slice();
    for(const d of privacy)for(const part of d.parts)
      rows.push([open?part.open:part.mesh.position.z,d.h,part.track,part.w,d.height,.052]);
    return rows;
  }
  let livePlans,liveBlocks;
  function refresh(){
    liveBlocks=blockers(false);
    livePlans=plans.map(f=>{
      const gates=privacy.filter(d=>d.id===f.id);
      if(!gates.length)return f;
      // Both map renderers cache by floor identity. Publish a fresh
      // snapshot only when the visible threshold actually changes.
      const footprints=f.footprints.slice(),doors=f.doors.slice();
      for(const d of gates){
        for(const part of d.parts){
          const x=part.mesh.position.z,z=part.track,a=part.w/2;
          footprints.push({kind:'partition',points:[[x-a,z-.026],[x+a,z-.026],[x+a,z+.026],[x-a,z+.026]]});
        }
        // During opening the active edge of the telescope moves left.
        // Keep the line off an aperture too narrow for a walking body.
        const width=d.width*d.t;
        if(width>=.9)doors.push([d.x+(d.stall?(d.width-width)/2:0),d.z,width,0]);
      }
      const k=stopIndex(f.y);
      const opening=k===car.at&&car.h===f.y?car.t:0;
      for(const s of [-1,1]){
        const x=cx+s*(.4+.8*opening);
        footprints.push({kind:'partition',points:[[x-.4,63.44],[x+.4,63.44],[x+.4,63.56],[x-.4,63.56]]});
      }
      if(opening===1)footprints.push({kind:'step',points:[[cx-1.4,63.56],[cx+1.4,63.56],[cx+1.4,66],[cx-1.4,66]]});
      return {...f,footprints,doors};
    });
  }
  refresh();
  let activePanel,registered=false,firstBind=true;
  function near(d,p){
    return p&&Math.abs(p.h-d.h)<.85&&Math.abs(p.x-d.x)<=d.width/2+.06&&Math.abs(p.z-d.z)<1.42;
  }
  const action={id:'cal-haas-privacy',kind:'door',auto:false,enabled:false,radius:0,
    use(){
      const d=activePanel,p=body();
      if(!action.enabled||G.mode!=='play'||!d||!near(d,p))return false;
      if(d.target&&occupied(d,p))return false;
      d.target=1-d.target;
      return true;
    }};
  function track(u,v,feet,inside){
    const p=body();
    drive(p,inside);
    let changed=false,best=Infinity;
    activePanel=null;
    for(const d of privacy){
      // A reversing leaf only moves away from the clear slot. Test the
      // entire swept aperture, including the jamb edges, before closing.
      if(firstBind&&occupied(d,p)){
        d.target=1;
        if(d.t!==1){pose(d,1);changed=true}
      }
      if(!d.target&&d.t>0&&occupied(d,p))d.target=1;
      if(d.t!==d.target&&G.mode==='play'){
        const dt=Math.max(0,Math.min(.05,G.time.dt||0));
        const t=d.target?Math.min(1,d.t+dt*1.8):Math.max(0,d.t-dt*1.8);
        if(t!==d.t){pose(d,t);changed=true}
      }
      if(!inside||!near(d,p))continue;
      const dist=(p.x-d.x)**2+(p.z-d.z)**2;
      if(dist<best){best=dist;activePanel=d}
    }
    firstBind=false;
    if(changed)refresh();
    const d=activePanel;
    action.enabled=!!d&&(!d.target||!occupied(d,p));
    if(!action.enabled){
      if(G.focus===action)G.focus=null;
      return;
    }
    const [X,Z]=site(-d.z,d.x);
    action.x=origin.x+X;action.z=origin.z+Z;action.y=y+d.h;
    action.label=d.stall?'Stall door':'Restroom door';
    action.prompt=d.target?'Close':'Open';
    if(!registered){G.interactables.push(action);registered=true}
  }
  function releaseDoors(){
    action.enabled=false;
    if(G.focus===action)G.focus=null;
    const i=G.interactables.indexOf(action);
    if(i>=0)G.interactables.splice(i,1);
    for(const d of privacy)for(const {mesh} of d.parts){
      mesh.geometry.dispose();mesh.material.dispose();
    }
  }
  const north=(x,z)=>x>=-35&&x<=-20&&z>=9&&z<=24.8;
  const passage=(x,z)=>x>=-20&&x<=-14&&z>=13.6&&z<=16.4;
  const shaft=(x,z)=>x< -32&&z>=runStart&&z<runEnd;
  const index=h=>Math.max(0,Math.min(5,1+Math.round((h-y)/rise)));
  function floorAt(u,v,height){
    const z=-u;
    if(wing(v,z)){
      if(!carZone(v,z)||z<=doorZ+.1)return floor+sheets[index(height)].y;
      // The pit, never a storey plate, under an absent car. An occupied
      // car carries the same player through the closed landing gates.
      return floor+(car.rider||car.target===null&&Math.abs(height-y-car.h)<1.55?car.h:-3.5);
    }
    if(!north(v,z))return floor;
    if(!shaft(v,z))return floor+sheets[index(height)].y;
    // Resolve against the current run, not the nearest flat landing.
    // Adjacent runs are a full storey apart, even at the last riser.
    const k=Math.min(steps,1+Math.floor((z-runStart)/.4));
    const lift=k*rise/steps;
    return floor+sheets[Math.min(4,index(height-lift))].y+lift;
  }
  return {group,store,seats,track,floor,drop:3,totalHeight:15.475,sweepEntry:true,
    // The terrain plane reaches the northwest corner, but only actual
    // extensions can enlarge the original local collision region.
    contains:(u,v)=>u>=-29.1&&Math.abs(v)<=14.1,
    extendsRoom:(u,v)=>north(v,-u)||passage(v,-u)||wing(v,-u),
    floorAt,solids:createSolids([store]),mapAt(u,v,height){
    const cab=carZone(v,-u);
    const f=cab?sheets[car.at]:north(v,-u)||wing(v,-u)?sheets[index(y+floorAt(u,v,height)-floor)]:main;
    if(height<y-4||height>y+14.6)return;
    const room=cab?{name:"Northwest elevator"}:f.rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
    if(!room)return;
    return {liftStops,plans:livePlans,obstacles:liveBlocks,reviewObstacles:()=>blockers(true),id:f.id,x:v,z:-u,name:group.name,room:room.name||(u<=-18?'Lower aisle':'East foyer'),outline:true};
  },dispose(){
    group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
    disposeLift();releaseDoors();
    pane.dispose();windowGlass.dispose();
    signs.dispose();sign.material.dispose();map.dispose();lamp.dispose();
  }};
}
