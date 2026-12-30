// OpenFreeMap 3827980302. Fit the yard southeast of the POI beside the walk.
// https://www.sfzoo.org/wp-content/uploads/2026/03/Sensory-Guide.pdf#page=20
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const location=[37.734656,-122.504776];
export function familyFarm(frame,key,k,sites){
  const [x,z]=frame.position(...location);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'familyFarm',draw:yard});
}
function yard({x,z},ground,{box,quad,tri},store,offset){
  const plank='#905f3d',cream='#ffe4b4',red='#9e4232';
  function timber(u,h,v,w,r,d,color,hard=false){
    const a=x+u,b=z+v,y=ground(a,b)+h;
    box(a,y,b,w,r,d,0,color);
    if(hard&&store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,0,y+offset.y-r/2,y+offset.y+r/2,'smooth',{noTraversal:true}));
  }
  for(const s of [-1,1])for(const across of [true,false]){
    for(let i=-2;i<=2;i++){
      const u=across?i*1.4:s*3.5,v=across?s*3.5:i*1.4;
      const a=x+u,b=z+v,y=ground(a,b);
      for(const h of [.26,.58,.9])timber(u,h,v,across?1.42:.09,.13,across?.09:1.42,s===1&&!across&&i===0?red:plank);
      timber(u-(across?.7:0),.5,v-(across?0:.7),.16,1.2,.16,plank);
      if(store)store.add(solid(a+offset.x,b+offset.z,across?.71:.07,across?.07:.71,0,y+offset.y-.15,y+offset.y+1,'smooth',{noTraversal:true}));
    }
  }
  for(const s of [-1,1])for(const d of [-1,1])timber(3.5*s,.5,3.5*d,.17,1.2,.17,plank);
  // Open-front stock shelter with a pitched roof and hay bales.
  const y=ground(x-2,z);
  timber(-3,1.04,0,.14,2.3,4.4,red,true);
  for(const s of [-1,1]){
    timber(-2,1.04,s*2.1,2.13,2.3,.14,red,true);
    for(let i=0;i<=8;i++)timber(-3+i*.25,1.04,s*2.19,.045,2.18,.04,'#763427');
    timber(-.91,1.06,s*2.1,.16,2.27,.2,cream,true);
    const p=(u,h,v)=>[x+u,y+h,z+s*v];
    quad(p(-3.36,2.09,2.52),p(-.56,2.09,2.52),p(-.56,3,0),p(-3.36,3,0),'#455350');
    quad(p(-3.36,3,0),p(-.56,3,0),p(-.56,2.09,2.52),p(-3.36,2.09,2.52),'#455350');
    tri(p(-.87,2.13,2.22),p(-.87,2.13,0),p(-.87,3,0),red);
    tri(p(-.87,3,0),p(-.87,2.13,0),p(-.87,2.13,2.22),red);
    timber(-2.4,.27,s*1.38,.8,.56,1,'#d4a74b',true);
    for(const t of [-1,1])timber(-2.4,.28,s*1.38+t*.29,.83,.58,.043,'#866936');
  }
  timber(-.88,2.12,0,.18,.19,4.42,cream);
  timber(-.85,2.5,0,.1,.51,.68,'#392c26');
  for(let i=-2;i<=2;i++)timber(-.78,2.5,i*.13,.06,.51,.045,cream);
  // Brush rack beside the central gate.
  timber(3.59,.74,-1.4,.13,.49,1.13,'#553d2b');
  for(let i=-2;i<=2;i++){
    timber(3.68,.76,-1.4+.2*i,.09,.23,.14,i%2?'#4a8a91':'#d6a94c');
    timber(3.73,.76,-1.4+.2*i,.06,.065,.11,cream);
  }
}

export function flock(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  const herd=[[1.96,-1.76,.18],[.35,.48,-1.25],[2.07,1.52,2.32],[-.38,-1.43,.83]];
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(x,z,t){
    const [a,b]=frame.position(...location);
    if(Math.hypot(x-a,z-b)>70){reset();return}
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial(),160);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.06)return;
    last=t;
    let count=0;
    for(const [i,[u,v,yaw]] of herd.entries()){
      const y=ground(a+u,b+v),c=Math.cos(yaw),s=Math.sin(yaw);
      if(!Number.isFinite(y))continue;
      function part(dx,h,dz,w,r,d,color,angle=0){
        pose.position.set(a+u+dx*c+dz*s,y+h,b+v+dz*c-dx*s);
        pose.rotation.set(angle,yaw,0,'YXZ');pose.scale.set(w,r,d);
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
      }
      const sheep=i>=2,fur=['#c68d55','#ebe2cb','#fff1d2','#d6c4a8'][i],dark='#302624',face=sheep?dark:fur;
      const phase=t*.82+i*1.78,graze=T.MathUtils.smoothstep(Math.sin(phase),-.28,.78);
      const h=.94-.67*graze,vh=.58+.18*graze;
      part(0,.59,0,.24,sheep?.32:.23,.53,fur);
      if(sheep)for(let j=0;j<5;j++)for(const k of [-1,0,1])
        part(.145*k,.72-.105*Math.abs(k),.17*(j-2),.16,.206,.18,fur);
      part(0,(h+.57)/2,(vh+.34)/2,.141,.15,.16+.5*Math.abs(h-.57),face,-Math.atan2(h-.57,vh-.34));
      part(0,h,vh,.145,.152,.193,face);
      part(0,h-.079,vh+.139,.105,.105,.14,sheep?'#594842':'#ede0c5');
      part(0,h-.088,vh+.253,.072,.05,.034,dark);
      part(0,.7,-.51,.063,.073,.121,fur,.52+.22*Math.sin(phase*5));
      for(const k of [-1,1]){
        for(const l of [-1,1]){
          part(.137*k,.28,.31*l,.058,.274,.063,face);
          part(.137*k,.058,.31*l+.017,.064,.061,.082,dark);
        }
        part(.167*k,h+.047,vh-.062,.108,.043,.061,face);
        part(.118*k,h+.03,vh+.101,.032,.032,.03,sheep?'#ddae69':'#231b16');
        part(.13*k,h+.03,vh+.118,.017,.021,.015,'#151314');
        if(!sheep)part(.082*k,h+.18,vh-.065,.029,.131,.033,'#887764',-.42);
      }
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
