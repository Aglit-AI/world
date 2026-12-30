// MLK/Cal Store. Permanent exterior owns the glazing, moving pair and contacts.
// OSM 24025428 segment 10→11. +u outside on Bancroft, +v west.
// https://thecalstudentstore.com/ · 2495 Bancroft Way.
// https://odac.berkeley.edu/wayfinding/campus-buildings/martin-luther-king-jr-student-union
// Fitted bay center, sill, leaf motion and sales-floor excerpt are estimates.
import * as T from 'three';
import {box,doorLeaf,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {unionSite,unionYaw,unionRim} from './sproulFootprints.js';
const [[ax,az],[bx,bz]]=unionRim.slice(10,12);
const angle=Math.atan2(az-bz,bx-ax)-Math.PI/2;
const C=Math.cos(angle),S=Math.sin(angle);
export const storeYaw=unionYaw+angle;
export const storeSite=(u,v=0)=>unionSite((ax+bx)/2+C*u+S*v,(az+bz)/2-S*u+C*v);
const bronze=0x364349;
export function mountPair(group,world,origin,id,site,yaw,floor){
  const [x,z]=site(0),Y=origin.y+floor;
  const entry=new T.Group(),contacts=[];
  entry.name=id+'/threshold';
  entry.position.set(x,floor,z);entry.rotation.y=yaw;
  group.add(entry);
  const track={add(q){contacts.push(q);return world.add(q)}};
  const frame=miniature();
  // Stop at the header underside so the bronze faces share only an edge.
  const clearHeight=2.76;
  for(const s of [-1,1])frame.box(bronze,0,clearHeight/2,1.24*s,.19,clearHeight,.08);
  frame.box(bronze,0,2.81,0,.19,.1,2.56);
  frame.mesh(entry);
  const swing=[-1,1].map(s=>{
    const leaf=new T.Group(),metal=miniature(),lite=miniature();
    entry.add(leaf);
    for(const v of [-.547,.547])metal.box(bronze,0,1.38,v,.084,2.72,.078);
    metal.box(bronze,0,.16,0,.084,.28,1.016);
    metal.box(bronze,0,2.68,0,.084,.12,1.016);
    metal.box(0xc2b08b,0,1.19,-s*.438,.182,.49,.04);
    metal.mesh(leaf);
    lite.surface(1,1,(i,j)=>[0,.30+j*2.32,(i-.5)*1.016,0xa4c3ca],false);
    sheet(lite,leaf,[{id:id+'/leaf/'+s,first:0,count:6,collision:'moving'}]);
    const contact=doorLeaf(track,origin.x+x,Y,origin.z+z,yaw);
    return t=>{
      const a=-s*t*Math.PI/2,u=-s*.59*Math.sin(a),v=s*(1.18-.59*Math.cos(a));
      leaf.position.set(u,0,v);leaf.rotation.y=a;contact(u,v,a);
    };
  });
  const pair={id,site,floor,yaw,contacts,setEntranceProgress(t){for(const pose of swing)pose(t)}};
  pair.setEntranceProgress(0);
  Object.defineProperty(entry,'unionEntry',{value:pair});
  return pair;
}
export function joinRoom(room,pair){
  for(const q of pair.contacts)room.store.add(q);
  room.setEntranceProgress=pair.setEntranceProgress;
  room.bindShopDoor=()=>()=>{};
  return room;
}
// One permanent display, even before the walkable floor is requested.
export function salesFloor(parent,pair,origin){
  const [x,z]=storeSite(0),floor=pair.floor,y=origin.y+floor;
  const group=new T.Group(),stock=miniature(),light=miniature(),store=createStore();
  group.position.set(x,floor,z);group.rotation.y=storeYaw;parent.add(group);
  const depth=8,half=7.15,top=3.3,furniture=[];
  const draw=(c,d,h,v,w,t,l)=>stock.box(c,-d,h,v,w,t,l);
  function solid(d,v,w,l,h){
    const [a,b]=storeSite(-d,v);
    store.add(box(origin.x+a,origin.z+b,w/2,l/2,storeYaw,y,y+h,'smooth',{noGrip:true}));
  }
  draw(0xbab4a5,4,-.09,0,8,.18,15.52);
  draw(0xebe8de,4,top+.08,0,8,.16,15.52);
  draw(0xb39870,8.09,top/2,0,.18,top,15.5);solid(8.09,0,.18,15.5,top);
  for(let n=-6;n<=6;n++)draw(0x847a6e,4,.002,n,8,.004,.012);
  for(const s of [-1,1]){
    draw(0xe0d9c7,4,top/2,s*(half+.08),8,top,.16);
    solid(4,s*(half+.08),8,.16,top);solid(.04,s*(half+1.2)/2,.08,half-1.2,top);
    for(const d of [1.15,4.3,6.9]){
      const v=s*(d<2?4.4:4),l=d<2?4:4.8;
      solid(d,v,.85,l,1.68);furniture.push([v-l/2,d-.425,l,.85]);
      draw(0xa57e50,d,.16,v,.85,.32,l);
      if(d>6){
        for(let j=0;j<4;j++){
          draw(0xc2a474,d,.35+j*.38,v,.82,.045,l);
          for(let k=0;k<21;k++){
            const h=.21+(k*7+j)%5*.026;
            draw([0x1d385a,0xb56745,0xe1bb65,0x475f66][(k+j)%4],d-.15,.38+j*.38+h/2,v+(k-10)*.22,.32,h,.202);
          }
        }
      }else{
        for(const q of [-1,1])draw(bronze,d,1.03,v+q*(l/2-.08),.05,1.46,.05);
        draw(bronze,d,1.73,v,.05,.05,l-.12);
        for(let k=-2;k<=2;k++){
          const p=v+k*.7,c=[0x17365a,0xdaad46,0xbbb8b1][(k+(s>0?2:4))%3];
          draw(0xc9ac7b,d,1.64,p,.045,.18,.035);
          draw(c,d,1.23,p,.19,.68,.42);
          for(const q of [-1,1])draw(c,d,1.43,p+q*.258,.16,.21,.105);
          draw(0xe4d9b7,d-.102,1.36,p,.022,.055,.22);
        }
      }
    }
    for(const d of [1.6,4.1,6.6])light.box(0xffefd4,-d,top-.044,s*3,.14,.08,4.5);
  }
  stock.mesh(group);
  const lights=light.mesh(group);lights.material.emissive.setHex(0xffe9cc);
  lights.userData={lightSource:true,estimated:true};
  const plans=[{id:'bancroft',floorLabel:'Bancroft',building:pair.id,revision:1,estimated:true,
    source:'https://thecalstudentstore.com/',trainingEligible:false,excerpt:true,y:0,
    rooms:[{id:'sales',name:'Cal Student Store',kind:'shop',x:-half,z:0,w:2*half,d:depth}],
    doors:[[0,0,2.4,0]],features:[{id:'exit',kind:'exit',name:'Bancroft Way',x:0,z:0,outdoors:true,to:[]}],furniture}];
  for(const q of pair.contacts)store.add(q);
  const contains=(u,v)=>u<=0&&u>=-depth&&Math.abs(v)<=half;
  pair.create=()=>({group:new T.Group(),store,solids:createSolids([store]),floor,contains,sweepEntry:true,
    setEntranceProgress:pair.setEntranceProgress,bindShopDoor:()=>()=>{},floorAt:()=>floor,
    mapAt(u,v){if(contains(u,v))return {plans,id:'bancroft',name:'Cal Student Store',room:'Sales floor',x:v,z:-u,planAngle:Math.PI/2-storeYaw}},
    dispose(){this.group.removeFromParent()}});
}

