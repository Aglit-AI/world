import * as T from 'three';
import {box as solid,doorLeaf} from '../mechanics/climb/solids.js';
import {addBench} from '../worlds/earth/benches.js';
import {miniature} from './miniatures.js';
import {yaw,world,local,width,length,retail,back,sill,center,name,id,base,parcel} from './kashPlan.js';
import {furnish} from './kashInterior.js';

// 2482 Bancroft Way. The apartment and cafe share one shell. The terrace
// positions follow the March 2025 views, the shopfront follows Dec 2026.
export function kashCafe(city,offset,store,edgeEntries,edgeOutlines,points){
  const root=new T.Group(),kit=miniature(true),{box,rod}=kit;
  root.name=name;root.position.set(-159,base,388.6);root.rotation.y=yaw;city.add(root);
  const [x,z]=world(center,sill),normal=yaw-Math.PI;
  const entry={id,x,z,normal,primary:true,approach:3,pitch:-.08,length:1.2,side:'2482 Bancroft Way'};
  const [cx,cz]=world(-retail/2,8);
  edgeEntries.push([name,x,z,entry]);
  edgeOutlines.push({name,x:cx,z:cz,entry,rim:[parcel],publicEntrances:[entry]});
  points.push([name,...world(center,sill-3)]);
  const dark=0x282728,bone=0xe7e5da,stone=0x969695,brass=0xb78a50;
  function wall(u,v,w,d,lo=-1,top=4.45,kind='wall'){
    const [a,b]=world(u,v);
    store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,offset.y+base+lo,offset.y+base+top,kind));
  }
  const clear=new T.MeshStandardMaterial({color:0xc2e1df,transparent:true,opacity:.17,
    depthWrite:false,side:T.DoubleSide,roughness:.21});
  function glass(owner,u,h,v,w,t,angle=0){
    const pane=new T.Mesh(new T.PlaneGeometry(w,t),clear);
    pane.position.set(u,h,v);pane.rotation.y=angle;pane.userData.glass=true;owner.add(pane);
    return pane;
  }
  function sign(parent,label,u,h,v,w,t,angle){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.font='bold 98px Georgia, serif';ctx.textAlign='center';
    ctx.fillStyle=label==='2482'?'#fff8e5':'#e2b975';ctx.fillText(label,256,101);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const plate=new T.Mesh(new T.PlaneGeometry(w,t),new T.MeshBasicMaterial({map,alphaTest:.36,side:T.FrontSide}));
    plate.position.set(u,h,v);plate.rotation.y=angle;parent.add(plate);
  }
  // Opaque first-storey construction stops at the jambs. The restaurant
  // slab and the multi-storey structural ceiling stay independent.
  box(bone,-.065,1.78,back/2,.13,5,back);
  box(bone,-retail+.065,1.78,back/2,.13,5,back);
  box(bone,-retail/2,2.03,back-.08,retail,4.5,.16);
  box(0x46423e,-retail/2,4.29,back/2,retail,.17,back);
  box(0xada9a0,-retail/2,-.49,back/2,retail-.26,.96,back);
  wall(-.065,back/2,.13,back);wall(-retail+.065,back/2,.13,back);
  wall(-retail/2,back-.08,retail,.16);
  const west=width-retail;
  box(0x817c72,-retail-west/2,1.73,length/2+1.15,west,5,length-2.3);
  box(0x988c7b,-retail/2,1.73,(length+back)/2,retail,5,length-back);
  wall(-retail-west/2,length/2+1.15,west,length-2.3);
  wall(-retail/2,(length+back)/2,retail,length-back);
  // Private lobby behind fixed glazing. No public access through it.
  box(stone,-width+.15,1.81,1.21,.3,4.86,2.42);
  box(0x96928a,-retail-west/2,-.26,1.19,west,.51,2.38);
  for(let j=0;j<=5;j++)box(dark,-width+.3+j*(west-.36)/5,1.74,.45,.072,3.67,.13);
  for(let j=0;j<19;j++)box(0x865d43,-width+.48+j*.33,1.68,2.27,.22,3.3,.12);
  glass(root,-retail-west/2,1.74,.45,west-.36,3.5);
  wall(-retail-west/2,.43,west,.14);wall(-width+.15,1.21,.3,2.42);
  // Eight storeys, 95 ft overall. Recessed east loggias with glass rails.
  const roof=28.96,lift=(roof-4.45)/7;
  wall(-width/2,length/2,width,length,4.2,roof,'roof');
  for(let i=0;i<7;i++){
    const y=4.45+i*lift,recess=[.36,2.98,1.86,1.56,1.49,1.45,2.25][i];
    if(i)box(bone,-width/2,y-.32,length/2,width,.71,length);
    else box(bone,-width/2,4.37,length/2,width,.17,length);
    box(0xb2b2ac,-width/2,y+1.4,(length+recess)/2,width,2.9,length-recess);
    box(0x989a9b,-width+3.47,y+1.4,recess/2,6.94,2.82,recess);
    for(let j=0;j<5;j++){
      const u=-width+1.53+j*2.88,v=j<2?0:recess;
      box(dark,u,y+1.42,v-.055,1.94,2.69,.09);
      for(const side of [-1,1])box(side===1?0x4e6677:0x617685,u+side*.464,y+1.44,v-.116,.86,2.51,.038);
      box(dark,u,y+.92,v-.15,1.89,.05,.05);
    }
    for(const side of [0,-width])for(let j=0;j<7;j++){
      const v=5.6+4.22*j;
      box(0x343e45,side,y+1.36,v,.12,1.98,1.62);
      box(0x566d7e,side+(side?-.07:.07),y+1.36,v,.054,1.83,1.46);
    }
    box(bone,-width+.25,y+1.41,0,.5,2.9,.32);
    box(bone,-.18,y+1.41,recess,.36,2.94,.21);
    if(i){
      glass(root,-4.01,y+.54,.1,7.91,1.03);
      glass(root,-.055,y+.54,recess/2,recess,1.03,Math.PI/2);
      box(dark,-4.01,y+1.08,.09,8.01,.053,.059);
      box(dark,-.06,y+1.08,recess/2,.058,.053,recess);
      for(let j=0;j<=5;j++)box(dark,-.06-1.59*j,y+.54,.08,.04,1.08,.04);
    }
  }
  box(bone,-width/2,roof-.31,length/2,width,.62,length);
  // Narrow east single leaf and sidelight, paired centre lights, west return.
  const left=center-.6,right=center+.6;
  for(const [a,b] of [[-retail+.14,-5.62],[-5.31,-3.67],[-3.67,-2.11],[-2.11,left],[right,-.14]]){
    const u=(a+b)/2,w=b-a;
    glass(root,u,1.41,sill,w,2.58);
    box(dark,u,.068,sill,w,.135,.13);
    for(const at of [a,b])box(dark,at,1.79,sill,.053,3.58,.116);
    wall(u,sill,w,.12);
  }
  for(const [a,b] of [[-retail+.14,-5.62],[-5.31,-2.11],[-2.11,-.14]]){
    glass(root,(a+b)/2,3.12,sill,b-a,.79);
    box(dark,(a+b)/2,2.69,sill,b-a,.082,.13);
    box(dark,(a+b)/2,3.56,sill,b-a,.12,.13);
  }
  for(const u of [-5.47,-2.05]){
    box(bone,u,1.79,.29,.29,3.87,.61);
    wall(u,.29,.29,.61);
  }
  box(0x393a39,-width/2,3.94,.27,width,.68,.55);
  sign(root,'2482',center,3.06,sill-.029,1.26,.38,Math.PI);
  sign(root,'KASH',-3.73,3.1,sill-.029,1.73,.44,Math.PI);
  const leaf=new T.Group();leaf.name=id+' · hinged glass entrance';
  leaf.position.set(right,0,sill);root.add(leaf);
  const moving=miniature();
  for(const u of [-1.155,-.045])moving.box(dark,u,1.31,0,.081,2.59,.083);
  moving.box(dark,-.6,.128,0,1.08,.211,.083);
  moving.box(dark,-.6,2.56,0,1.08,.108,.083);
  moving.box(dark,-.6,1.01,.092,1.07,.064,.081);
  moving.box(dark,-1.055,1.13,-.096,.038,.48,.039);
  moving.box(0x575854,-.27,2.5,.096,.38,.092,.11);
  glass(leaf,-.6,1.37,0,1.043,2.29);moving.mesh(leaf);
  const [hx,hz]=world(right,sill);
  const contact=doorLeaf(store,hx+offset.x,base+offset.y-.19,hz+offset.z,yaw+Math.PI/2,-.6);
  contact(0,0);
  // Textured concrete, with warm falloff baked beneath the true fixture rows.
  function finish(parent,lamps){
    const data=new Uint8Array(128*128*4);
    let seed=2482;
    for(let i=0;i<128*128;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const n=(seed>>>28)-7-(i%128===0||i<128?21:0);
      data.set([190+n,180+n,163+n,255],4*i);
    }
    const map=new T.DataTexture(data,128,128);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
    const geo=new T.PlaneGeometry(retail,back,24,64);geo.rotateX(-Math.PI/2);geo.translate(-retail/2,0,back/2);
    const colors=[],pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i),b=pos.getZ(i);
      const h=lamps.reduce((sum,[u,y,v])=>sum+.51/(1+((u-a)**2+(v-b)**2)*.69),.46);
      colors.push(h,h*.94,h*.83);uv.setXY(i,a/1.45,b/1.45);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const floor=new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.55,emissive:0x34291e}));
    floor.receiveShadow=true;parent.add(floor);
  }
  const room=furnish(root,offset,wall,sign,finish);
  // A shallow continuous apron from the sidewalk, never a vertical step.
  const run=2.92,rise=.29,angle=Math.atan2(rise,run);
  box(0xb5aaa0,-retail/2,-rise/2-.067,-run/2,retail,.135,Math.hypot(run,rise),-angle);
  const outdoor={inside:false};
  for(const u of [-5.06,-3.22]){
    const y=-.076;
    box(0xdab67b,u,y+.45,-.76,.43,.05,.44);
    for(const dx of [-.18,.18]){
      box(0xdab67b,u+dx,y+.43,-.56,.033,.86,.034);
      box(0xdab67b,u+dx,y+.22,-.96,.033,.44,.034);
    }
    box(0xdab67b,u,y+.81,-.56,.42,.086,.03);
    const [a,b]=world(u,-.76);
    addBench(root,new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(.16,.89,1)).setPosition(a,base+y,b),offset,outdoor);
    wall(u,-.76,.44,.44,-.15,.4,'thing');
  }
  rod(0x563729,[-4.14,-.08,-.76],[-4.14,.59,-.76],.104,true);
  rod(0x624838,[-4.14,.59,-.76],[-4.14,.64,-.76],.316);
  wall(-4.14,-.76,.56,.56,-.15,.64,'thing');
  kit.mesh(root).castShadow=true;
  let progress=0,last=0,open=false;
  function tick(x,z,feet,now){
    const dt=Math.min(.08,(now-last)/1000);last=now;
    if(!progress&&!room.seatZone.inside&&!outdoor.inside&&(Math.abs(x+161)>16||Math.abs(z-398)>19))return;
    const [u,v]=local(x,z),here=Math.abs(feet-base)<1.92;
    room.seatZone.inside=here&&u> -retail&&u<0&&v>=sill&&v<back;
    outdoor.inside=here&&v<sill&&v> -3&&u> -retail&&u<0;
    open=here&&Math.abs(u-center)<(open?1.39:1.04)&&Math.abs(v-sill)<(open?3.38:2.75);
    const t=Math.max(0,Math.min(1,progress+(open?2.98:-1.69)*dt));
    if(t===progress)return;
    progress=t;leaf.rotation.y=-1.54*t*t*(3-2*t);
    contact(0,0,leaf.rotation.y);
  }
  function surface(x,z){
    if(Math.abs(x+161)>9||Math.abs(z-399)>15)return;
    const [u,v]=local(x,z);
    if(u> -retail&&u<0&&v>=-run&&v<=back)return base+Math.min(0,v)*rise/run;
  }
  function mapAt(x,z,y){
    if(y<base-.29||y>base+3.92||Math.abs(x+161)>9||Math.abs(z-399)>15)return;
    const [u,v]=local(x,z);
    if(v>=sill&&v<back&&u> -retail&&u<0)return room.mapAt(u,v);
  }
  return {tick,surface,mapAt};
}
