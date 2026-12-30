import * as T from 'three';
import {miniature} from './miniatures.js';
import {addBench} from '../worlds/earth/benches.js';
import {box,round} from '../mechanics/climb/solids.js';
import {credit} from './artCredits.js';
import {artworks,registerCampusArt} from './publicArt.js';

// March 2025 Street View HPehjr8keVvvgOxfbzTBwg and 1IV0nmcsxRDpLU8AdD68qg.
// Photo bearings fitted outside the survey walk, with the west spur left open.
const seats=[[-204.6,-256],[-214.9,-255.1],[-219.9,-258.65],[-222.6,-266.15]];
const posts=[[-199.5,-260.2],[-225.9,-256.3]];
const X=-210.65,Z=-266.25;

function lantern(hardware,glass,x,y,z){
  const dark=0x232829,edge=0x393e3e;
  const shaft=(lo,hi,r,c=dark,taper=false)=>hardware.rod(c,[x,y+lo,z],[x,y+hi,z],r,taper);
  shaft(-.15,.08,.205);
  shaft(.08,.23,.173,edge,true);
  shaft(.22,.74,.116,dark,true);
  shaft(.71,.78,.10,edge);
  shaft(.77,3.64,.065,dark,true);
  shaft(3.56,3.65,.08,edge);
  shaft(3.76,3.64,.15,dark,true);
  shaft(3.74,3.79,.173,edge);
  glass.rod(0xf4edda,[x,y+4.24,z],[x,y+3.79,z],.194,true);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,u=Math.cos(a),v=Math.sin(a);
    hardware.rod(dark,[x+.132*u,y+3.78,z+.132*v],[x+.199*u,y+4.25,z+.199*v],.012);
  }
  shaft(4.23,4.28,.23);
  shaft(4.28,4.38,.216,edge,true);
  shaft(4.38,4.43,.14,dark,true);
  hardware.bead(dark,x,y+4.46,z,.055,.09,.055);
}

// Approximate plate outlines from the 2023 Stanford Daily photograph and
// the east and northeast approaches. The notch opens towards the circle.
function pyramid(city,ground,origin,lighting){
  const id='berkeley-outgrown-pyramid-1',x=-209.6,z=-250.17,y=ground(x,z);
  const work=new T.Group();
  work.name='Outgrown Pyramid, Number 1';
  work.position.set(x,y,z);
  city.add(work);
  const steel=new T.MeshStandardMaterial({color:0x654337,roughness:.78,metalness:.24});
  lighting?.receive(steel);
  function plate(path,depth,yaw,shift){
    const geo=new T.ExtrudeGeometry(path,{depth,bevelThickness:.009,bevelSize:.009,bevelSegments:1,curveSegments:8});
    geo.translate(0,0,-depth/2);
    const mesh=new T.Mesh(geo,steel);
    mesh.rotation.y=yaw;
    mesh.position.set(Math.sin(yaw)*shift,0,Math.cos(yaw)*shift);
    mesh.castShadow=mesh.receiveShadow=true;
    work.add(mesh);
  }
  const back=new T.Shape();
  back.moveTo(-1.41,-.23);back.lineTo(-1.41,0);back.lineTo(0,1.53);
  back.lineTo(1.42,.02);back.lineTo(1.42,-.23);back.closePath();
  plate(back,.19,1.22,0);
  const fin=new T.Shape();
  fin.moveTo(-.05,-.22);fin.lineTo(1.72,-.22);fin.lineTo(1.72,.02);
  fin.lineTo(.92,1.03);fin.bezierCurveTo(.73,1.2,.71,1.66,.38,1.21);
  fin.lineTo(.27,1.34);fin.lineTo(.35,1.06);fin.lineTo(.48,.96);
  fin.quadraticCurveTo(.94,.42,.75,.49);fin.lineTo(.37,.74);
  fin.lineTo(-.05,.68);fin.closePath();
  plate(fin,.22,1.22-Math.PI/2,0);
  const spur=new T.Shape();
  spur.moveTo(.48,.61);spur.lineTo(.45,.87);spur.lineTo(.4,.96);
  spur.quadraticCurveTo(.56,.94,.54,.85);spur.lineTo(.62,.56);spur.closePath();
  plate(spur,.07,1.22-Math.PI/2,.035);
  if(!origin)return;
  // Narrow contacts along the two plates keep the reentrant corners open.
  const store=city.userData.climb;
  for(const [a,start,span,steps] of [[1.22,-1.41,2.82,12],[1.22-Math.PI/2,0,1.72,8]]){
    for(let i=0;i<steps;i++){
      const u=start+(i+.5)*span/steps,h=start<0?1.53-1.06*Math.abs(u):u<.75?.68:1.23*(1.72-u);
      store?.add(box(origin.x+x+Math.cos(a)*u,origin.z+z-Math.sin(a)*u,span/steps/2,.11,a,
        origin.y+y-.23,origin.y+y+h,'smooth',{noGrip:true}));
    }
  }
  artworks[id]??={
    name:work.name,artist:'Richard Hunt',year:1973,material:'Steel',type:'sculpture',place:'North Gate, UC Berkeley',
    credits:[credit('richard-hunt','sculptor','https://www.richardhuntsculptor.org/public-commissions')],
    fact:'Richard Hunt gave this pyramid a second outline. Walk around the projecting steel edge and watch a curved shoot appear above the notch.',
    source:'https://publicartarchive.org/art/Outgrown-Pyramid-Number-1/6d35fd45',
    center:[37.8743073,-122.2602172],view:[37.8743273,-122.2601763],pitch:-.18,
    pose:[[4.1,1.65,-2.5],[.24,.98,0],49],tags:['North Gate','Hunt','pyramid']
  };
  registerCampusArt(work,id,[[x,z,1.45,y]]);
}

export function havilandPath(city,data,ground,origin,lighting,lanes,surface,colors,W){
  if(!data.paths.some(([w,p])=>w===2.1&&p[0]?.[0]===-216&&p[0][1]===-274.5))return;
  // Reserve the installed footprints when streamed furniture or roadside
  // surveys arrive later. Keep the original surveyed trees and lamp renderer.
  data.havilandClear=(x,z,r=0)=>{
    if(x< -230||x> -195||z< -270||z> -246)return true;
    return !posts.some(([u,v])=>(x-u)**2+(z-v)**2<(.85+r)**2)
      &&!seats.some(([u,v])=>(x-u)**2+(z-v)**2<(1+r)**2)
      &&(x+209.6)**2+(z+250.17)**2>(1.55+r)**2;
  };
  const hardware=miniature(true),glass=miniature(),matrices=[],store=origin&&city.userData.climb;
  for(const [x,z] of seats){
    const y=ground(x,z),yaw=Math.atan2(X-x,Z-z),width=1.9,depth=.66,height=.47;
    const foot=Math.min(...[-.89,.89].flatMap(u=>[-.29,.29].map(v=>
      ground(x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v))))-.09;
    hardware.box(0xd5cfc1,x,(foot+y+.38)/2,z,1.78,y+.38-foot,.58,0,yaw);
    hardware.box(0x716c63,x,y+.39,z,1.8,.02,.59,0,yaw);
    hardware.box(0x96968f,x,y+.435,z,width,.07,depth,0,yaw);
    matrices.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(width/2.78,height/.52,1)).setPosition(x,y,z));
    store?.add(box(x+origin.x,z+origin.z,width/2,depth/2,yaw,foot+origin.y,y+origin.y+height,'smooth',{noGrip:true}));
  }
  for(const [x,z] of posts){
    const y=ground(x,z);
    lantern(hardware,glass,x,y,z);
    lighting?.lantern(x,z,5.4);
    store?.add(round(x+origin.x,z+origin.z,.18,y+origin.y-.15,y+origin.y+4.55,'smooth',{noGrip:true}));
  }
  const fixtures=hardware.mesh(city);
  fixtures.name='Haviland Path • granite seats and lantern standards';
  fixtures.castShadow=true;
  lighting?.receive(fixtures.material);
  if(origin)for(const matrix of matrices)addBench(fixtures,matrix,origin);
  const lenses=glass.mesh(city);
  lenses.name='Haviland Path • frosted lanterns';
  if(lighting)lenses.material.onBeforeCompile=shader=>{
    shader.uniforms.havilandDusk=lighting.night;
    shader.fragmentShader='uniform float havilandDusk;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.3,.86,.41)*havilandDusk;');
  };
  pyramid(city,ground,origin,lighting);
  const concrete=colors.push('#bfbcb4')-1,mulch=colors.push('#94775b')-1,ivy=colors.push('#526041')-1;
  const index=(x,z)=>Math.round((z+445)*2)*W+Math.round((x+510)*2);
  for(let z=-278;z<=-239;z+=.5)for(let x=-227;x<=-198;x+=.5){
    const k=index(x,z);
    if(surface[k])continue;
    if(lanes[k]>=0){
      if(Math.abs(Math.hypot(x-X,z-Z)-9.9)<1.27)surface[k]=concrete;
    }else if(lanes[k]<-.22&&Math.hypot((x+211)/11,(z+249)/8)<1){
      surface[k]=z> -246+1.2*Math.sin(x*.66)?ivy:mulch;
    }
  }
  // Independent seed keeps campus trees and other artists' plantings stable.
  let seed=1954;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bed=miniature();
  for(let i=0;i<680;i++){
    const x=-222+22*rand(),z=-257+16*rand(),kind=surface[index(x,z)];
    if(kind!==mulch&&kind!==ivy)continue;
    const y=ground(x,z);
    if(kind===ivy){
      const r=.19+rand()*.28;
      bed.bead(rand()<.5?0x3f5633:0x526e3b,x,y+.035,z,r,r*.4,r*.79,rand()*6);
    }else{
      const r=.044+rand()*.055;
      bed.box([0xbf9057,0x805531,0xd0ac74,0xa86c3c][i%4],x,y+.014,z,r,.009,r*.55,.08,rand()*6,.11);
    }
  }
  const planting=bed.mesh(city);
  planting.name='North Gate • ivy and fallen leaves';
  lighting?.receive(planting.material);
}

