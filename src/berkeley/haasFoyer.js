// Q5636556 • public side of ticket control. See cal-walks/production/Recreation+Health/haas-r3.json.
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
  return [{...handmade,id:'cal-haas-east',name:'Haas Pavilion · Estimated foyer',
    site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],yaw:normal-Math.PI/2,
    threshold:door,doorType:door.doorType??'unknown',floor:door.y,
    offset:.78,radius:1.75,depth:12,half:6,ceiling:4.6,exit:'Spieker Plaza',create:foyer}];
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
  group.name='Haas Pavilion · East foyer · Estimated';
  Object.assign(group.userData,handmade,{revision:'haas-r3',confidence:1,trainingEligible:false});
  const furniture=[];
  function block(color,u,h,v,w,t,d,prop=false,onPlan=false){
    if(onPlan)furniture.push([v,-u,d,w]);
    draw(color,u,h,v,w,t,d);
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+h-t/2,y+h+t/2,
      prop?'thing':'smooth',{noGrip:!prop}));
  }
  const navy='#183752',gold='#e3ac40',bronze='#53463b',stone='#cfb693',maple='#bf8851';
  draw('#a59a8c',-6,-.09,0,12,.18,12);
  block('#e4d8c4',-6,4.7,0,12,.2,12);
  block(navy,-12.1,2.3,0,.2,4.6,12);
  // Lining remains behind the baked exterior. The pilot owns the moving leaves.
  block(stone,-.38,3.68,0,.18,1.84,2.4);
  for(const s of [-1,1]){
    block(stone,-.38,2.3,s*3.6,.18,4.6,4.8);
    block(stone,-6,2.3,s*6.1,12,4.6,.2);
    draw(navy,-6,.31,s*5.965,12,.62,.065);
    draw(gold,-6,.66,s*5.96,12,.045,.07);
    draw(navy,-6,.002,s*1.65,12,.004,.18);
    draw(gold,-6,.003,s*1.51,12,.006,.055);
    for(let i=0;i<5;i++){
      const u=-1.5-2.3*i;
      draw(bronze,u,4.38,s*3,.15,.43,6);
      draw('#fff2cf',u,4.14,s*2.8,.11,.05,4.65);
      // Split pennants in the arena colours above the circulation lane.
      draw(navy,u,3.21,s*5.93,1.12,1.55,.06);
      for(let j=-2;j<=2;j++)draw(gold,u+j*.2,2.68+.12*Math.abs(j),s*5.885,.2,.12,.04);
    }
  }
  // Will-call desk and two waiting benches facing it.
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
  // Closed grille. No route onto the court or into team areas.
  block(bronze,-11.8,1.68,0,.4,3.36,8,false,true);
  for(let i=-16;i<=16;i++)draw('#938777',-11.56,1.65,i*.24,.08,3.3,.042);
  for(let i=0;i<4;i++)draw(gold,-11.52,3.46,(i-1.5)*2,.12,.12,1.9);
  const mesh=kit.mesh(group);
  finish(mesh);
  // One public level. Map +Z goes into the pavilion, away from the plaza.
  const plans=[{id:'1',building:'cal-haas-east',revision:'haas-r3-map1',y:0,
    rooms:[{id:'east.foyer',kind:'hall',x:-6,z:0,w:12,d:12}],
    doors:[[0,0,2.4,0]],furniture,features:[
      {kind:'exit',name:'Spieker Plaza',x:0,z:0,to:[],estimated:true},
      {kind:'service',name:'Will call',x:-3.2,z:5.2,to:[],estimated:true,planOnly:true}
    ]}];
  return {group,store,seats,floor,solids:createSolids([store]),mapAt(u,v,height){
    if(u>0||u< -12||Math.abs(v)>6||height<y-1||height>y+4.6)return;
    return {plans,id:'1',x:v,z:-u,name:group.name,room:group.name,outline:true};
  },dispose(){
    group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }};
}
