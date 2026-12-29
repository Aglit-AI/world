// map-ref: campus-slot-55
// East portal F2. The historical O'Brien link is a separate entrance.
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
import * as T from 'three';
import {box as solid,createSolids,createStore} from '../climb/solids.js';
import {publicRooms,reception320} from './mclaughlin.js';

export function mclaughlinLobby(origin,floor,site,yaw,pair){
  const group=new T.Group(),store=createStore(),base=origin.y+floor,obstacles=[];
  const [a,b]=site(0);
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=yaw;
  group.name='McLaughlin Hall · east';
  for(const q of pair.contacts)store.add(q);
  // The permanent district batch owns all visible geometry. Replay the
  // same plan in the visit's frame for physical contacts and seat prompts.
  function stop(x,y,z,w,h,d){
    const [px,pz]=site(-z,x);
    store.add(solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
    obstacles.push([x,y,z,w,h,d]);
  }
  const {plans,turns,seats,circulation,rise}=publicRooms(floor,pair.opening.w/2,()=>{},stop);
  // The campus batch carries the casing. Only the moving leaf and
  // its sign are part of this lobby's lifecycle. No second doorway.
  const {x:doorX,z:line,width,head}=reception320,doorZ=line-.175;
  const leaf=new T.Group(),cube=new T.BoxGeometry(1,1,1);
  group.add(leaf);
  const oak=new T.MeshStandardMaterial({color:0x906543,roughness:.72});
  const brass=new T.MeshStandardMaterial({color:0xb89560,metalness:.35});
  const pane=new T.MeshStandardMaterial({color:0xb2ced2,transparent:true,
    opacity:.27,depthWrite:false,roughness:.19});
  function part(x,h,w,H,d,paint){
    const m=new T.Mesh(cube,paint);
    m.scale.set(d,H,w);m.position.set(0,h,x);leaf.add(m);
  }
  for(const k of [-1,1])part(k*(width/2-.07),head/2,.12,head-.05,.066,oak);
  part(0,.44,width-.26,.83,.062,oak);
  part(0,head-.122,width-.26,.194,.062,oak);
  part(0,(.855+head-.219)/2,width-.26,head-.219-.855,.019,pane);
  part(width/2-.16,1.1,.038,.33,.113,brass);
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=144;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#163955';ctx.fillRect(0,0,512,144);
  ctx.fillStyle='#e6bf64';ctx.fillRect(0,0,12,144);
  ctx.fillStyle='#fff8e8';ctx.textAlign='center';ctx.font='bold 61px sans-serif';
  ctx.fillText('320',256,62);ctx.font='39px sans-serif';ctx.fillText('Dean’s Office',256,116);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(.92,.26),new T.MeshBasicMaterial({map:texture}));
  plaque.rotation.y=-Math.PI/2;
  plaque.position.set(-line-.103,rise+1.56,doorX+width/2+.76);
  group.add(plaque);
  const [X,Z]=site(-doorZ,doorX);
  const contact=store.add(solid(origin.x+X,origin.z+Z,.058,width/2,yaw,
    base+rise,base+rise+head,'smooth',{noGrip:true,sweepRadius:width*1.6}));
  const obstacle=[doorX,rise,doorZ,width,head,.116];
  obstacles.push(obstacle);
  let progress=0,last=performance.now();
  function position(){
    const x=doorX-(width+.05)*progress;
    const [u,v]=site(-doorZ,x);
    leaf.position.set(-doorZ,rise,x);
    contact.x=origin.x+u;contact.z=origin.z+v;obstacle[0]=x;
  }
  position();
  function track(u,v,h){
    const now=performance.now(),step=Math.min(.08,(now-last)/1000)*2.8;
    last=now;
    const near=Math.abs(h-base-rise)<1.65&&Math.abs(v-doorX)<1.86&&Math.abs(-u-doorZ)<2.48;
    const next=Math.max(0,Math.min(1,progress+(near?step:-step)));
    if(next!==progress){progress=next;position()}
  }
  const closest=y=>plans.reduce((a,b)=>Math.abs(y-a.y)<Math.abs(y-b.y)?a:b);
  const covers=(r,x,z)=>x>=r.x-.001&&x<=r.x+r.w+.001&&z>=r.z-.001&&z<=r.z+r.d+.001;
  const contains=(u,v)=>u<=0&&plans.some(f=>f.rooms.some(r=>covers(r,v,-u)));
  function height(x,z,y){
    const stair=circulation.surface(x,z,y);
    if(stair!=null)return stair;
    for(const t of turns){
      if(Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2&&Math.abs(y-t.y)<1.5)return t.y;
    }
    return closest(y).y;
  }
  return {group,store,seats,floor,track,solids:createSolids([store]),sweepEntry:true,
    dimensions:{depth:46.9,half:13,portico:true,glazedEntry:true,ceiling:rise-.18,ordinaryShell:false},
    totalHeight:rise*2+3.58,contains,
    floorAt:(u,v,h=base)=>floor+height(v,-u,h-base),
    bindShopDoor(){return ()=>{}},
    mapAt(u,v,h=base){
      if(!contains(u,v))return;
      const f=closest(h-base),r=f.rooms.find(r=>covers(r,v,-u));
      return {plans,id:f.id,name:'McLaughlin Hall',room:r?.name||f.floorLabel,
        x:v,z:-u,planAngle:Math.PI/2-yaw,circulation,obstacles};
    },
    dispose(){
      group.removeFromParent();
      cube.dispose();oak.dispose();brass.dispose();pane.dispose();
      plaque.geometry.dispose();plaque.material.dispose();texture.dispose();
    }
  };
}
