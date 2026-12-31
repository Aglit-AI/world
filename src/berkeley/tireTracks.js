import * as T from 'three';

// One pair of bounded pools. Both follow the rear contact patches through
// corners, with a break at every jump, position reset or change of surface.
export function tireTracks(scene){
  const marks=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:0x241f24,transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide
  }),192);
  // A soft radial falloff keeps the contact smoke legible at low cost.
  const pixels=new Uint8Array(32*32*4);
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const t=Math.max(0,1-((i-15.5)**2+(j-15.5)**2)/240);
    pixels.set([255,255,255,Math.round(255*t*t)],(j*32+i)*4);
  }
  const map=new T.DataTexture(pixels,32,32);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const haze=new T.InstancedMesh(new T.PlaneGeometry(2.6,2.6),new T.MeshBasicMaterial({
    map,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide
  }),40);
  haze.material.forceSinglePass=true;
  for(const mesh of [marks,haze]){
    mesh.frustumCulled=false;mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
  }
  const pose=new T.Object3D(),color=new T.Color();
  const strips=Array.from({length:192},()=>({end:0})),puffs=Array.from({length:40},()=>({end:0}));
  const prev=[null,null];
  let ii=0,jj=0,time=0,next=0;
  function tick(p,dt,camera){
    const r=p.ride,gravel=r.loose,slip=r.scrub;
    time+=dt;
    const rolling=p.grounded!==false&&!r.lock&&Math.abs(r.forward)>4;
    const draw=rolling&&!gravel&&slip>.39;
    const smoke=rolling&&time>=next&&(gravel||slip>.46);
    if(smoke)next=time+.059;
    const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
    const axle=r.axle||r.length*.63,grade=r.grade||0;
    const floor=p.pos.y-axle*Math.sin(grade)+.11;
    for(let side=0;side<2;side++){
      const offset=(side?1:-1)*(r.width-.042);
      const x=p.pos.x-axle*dx+offset*dz,z=p.pos.z-axle*dz-offset*dx;
      if(smoke){
        const q=puffs[jj++%puffs.length];
        Object.assign(q,{x,z,y:floor+.09,t:time,end:time+(gravel?.76:.88),gravel,
          vx:p.vel.x*.09+Math.random()-.5,vz:p.vel.z*.09+Math.random()-.5});
      }
      const a=prev[side];
      if(!draw){prev[side]=null;continue}
      if(a){
        const len=Math.hypot(x-a.x,z-a.z);
        if(len<.23)continue;
        if(len<4&&Math.abs(floor-a.y)<.55*len+.04){
          const q=strips[ii++%strips.length];
          Object.assign(q,{x:(a.x+x)*.5,y:(a.y+floor)*.5,z:(a.z+z)*.5,
            length:Math.hypot(len,floor-a.y),yaw:Math.atan2(x-a.x,z-a.z),
            slope:Math.atan2(floor-a.y,len),width:.09+.125*slip,end:time+6});
        }
      }
      prev[side]={x,y:floor,z};
    }
    marks.count=haze.count=0;
    for(const q of strips)if(q.end>time){
      pose.position.set(q.x,q.y,q.z);
      pose.rotation.set(-Math.PI/2-q.slope,q.yaw,0,'YXZ');
      pose.scale.set(q.width*Math.min(1,q.end-time),q.length-.004,1);
      pose.updateMatrix();marks.setMatrixAt(marks.count++,pose.matrix);
    }
    for(const q of puffs)if(q.end>time){
      const age=time-q.t,k=age/(q.end-q.t),size=(.18+k*.82)*Math.min(1,(1-k)*2);
      pose.position.set(q.x+q.vx*age,q.y+age*.92,q.z+q.vz*age);
      if(camera)pose.quaternion.copy(camera.quaternion);else pose.rotation.set(0,p.yaw,0);
      pose.scale.set(size,size*.62,size);pose.updateMatrix();
      haze.setMatrixAt(haze.count,pose.matrix);haze.setColorAt(haze.count++,color.setHex(q.gravel?0xb19a74:0xe8ebef));
    }
    for(const mesh of [marks,haze]){
      mesh.visible=!!mesh.count;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
    if(haze.visible)haze.instanceColor.needsUpdate=true;
  }
  return {tick,dispose(){
    map.dispose();
    for(const mesh of [marks,haze]){
      mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
    }
  }};
}
