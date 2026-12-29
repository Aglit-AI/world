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
// estimated. No access to court, other sectors, lifts, toilets or team areas.
import * as T from 'three';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {box,createStore,createSolids} from '../climb/solids.js';

export function haasEntry(district){
  const entry=district.roads?.campusEntries?.find(([name,,,d])=>
    name==='Haas Pavilion'&&d?.id==='campus-edge-66');
  if(!entry)return [];
  const door=entry[3],{x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
  if(!Number.isFinite(x+z+normal)||nx<.95||door.length<2.4)return [];
  return [{...handmade,id:'cal-haas-east',name:'Haas Pavilion · Lower bowl',
    site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],yaw:normal-Math.PI/2,
    threshold:door,doorType:door.doorType??'unknown',floor:door.y,
    offset:.78,radius:1.75,depth:29,half:14,ceiling:4.6,exit:'Spieker Plaza',create:foyer}];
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
  Object.assign(group.userData,handmade,{revision:'haas-r7',confidence:1,trainingEligible:false});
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
    wall(15,s*14,6,.24);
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
    draw(ink,-mid,7.7,s*36,64,15.6,.28);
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
  const plans=[{id:'1',building:'cal-haas-east',revision:'haas-r8',y:0,partial:true,estimated:true,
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
  return {group,store,seats,floor,totalHeight:15.475,solids:createSolids([store]),mapAt(u,v,height){
    if(height<y-1||height>y+4.6)return;
    const room=rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
    if(!room)return;
    return {plans,obstacles,id:'1',x:v,z:-u,name:group.name,room:room.name||(u<=-18?'Lower aisle':'East foyer'),outline:true};
  },dispose(){
    group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
    signs.dispose();sign.material.dispose();map.dispose();lamp.dispose();
  }};
}
