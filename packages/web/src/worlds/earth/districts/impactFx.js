import {tireTracks} from './tireTracks.js';
import * as T from 'three';

const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const leaves=[0xdbfc48,0x96cf32,0xffdc56,0x3dca72];
const sparks=[0xff9944,0xffde75,0xfff1ce,0xffbd37];
const comic=[0xffbb45,0x7fdcd6,0xffe689,0xff9879];

// One pooled draw per driver. World-space fragments continue falling
// at the contact point even when the car slides or backs away.
function spray(scene){
  const count=42,mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),count);
  const piece=new T.Object3D(),tint=new T.Color(),pieces=[];
  mesh.frustumCulled=false;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  let tree,person,age=0,strength=0;
  function burst(q){
    age=0;strength=.55+.45*q.force;pieces.length=0;tree=q.kind==='tree';person=q.kind==='person';
    const palette=tree?leaves:person?comic:sparks;
    for(let i=0;i<count;i++){
      const theta=i*2.4,spread=3.6+q.force*3.9;
      const u=spread*Math.sin(theta),v=spread*(.3+.7*Math.random());
      const leaf=tree&&i>=12;
      pieces.push({x:q.x,y:q.y+(leaf?1.25+Math.random()*1.65:.22),z:q.z,
        vx:u*q.nz+v*q.nx,vz:v*q.nz-u*q.nx,vy:leaf?Math.random()*2.1:2.8+Math.random()*5.8,
        end:leaf?1.15+Math.random()*.62:.47+Math.random()*.44,leaf});
      mesh.setColorAt(i,tint.setHex((tree&&!leaf?sparks:palette)[i%4]));
    }
    mesh.instanceColor.needsUpdate=true;mesh.visible=true;
  }
  function tick(dt){
    if(!mesh.visible)return;
    age+=dt;
    let live=false;
    for(let i=0;i<count;i++){
      const p=pieces[i],k=age/p.end;
      const u=p.leaf?(1-Math.exp(-age*2))*.5:age;
      const y=p.y+p.vy*age-(p.leaf?1.9:6.8)*age*age;
      const size=strength*Math.min(1,Math.max(0,(1-k)*3));
      live||=size>0;
      piece.position.set(p.x+p.vx*u+(p.leaf?.26*Math.sin(age*9+i):0),y,p.z+p.vz*u);
      if(p.leaf||person){
        piece.scale.set(.206*size,.044*size,.115*size);
        piece.rotation.set(i+age*8,i*3+age*6,age*4);
      }else{
        piece.scale.set(.051*size,.051*size,.31*size);
        piece.rotation.set(-Math.atan2(p.vy-13.6*age,Math.hypot(p.vx,p.vz)),Math.atan2(p.vx,p.vz),0,'YXZ');
      }
      piece.updateMatrix();mesh.setMatrixAt(i,piece.matrix);
    }
    mesh.visible=live;mesh.instanceMatrix.needsUpdate=true;
  }
  return {burst,tick,dispose(){
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
  }};
}

export function chassisMotion(scene,ship,p,dt,camera){
  const r=p.ride,quiet=reduced?.matches;
  if(r.burst){
    if(!quiet)(r.fx??=spray(scene)).burst(r.burst);
    r.burst=null;
  }
  if(quiet&&r.fx){r.fx.dispose();r.fx=null}
  r.fx?.tick(dt);
  const kick=r.kick||0;
  // Fast compression followed by a softer rebound. Rotate toward
  // the struck corner, keeping the inside tyres close to the ground.
  const phase=r.kickTime||0;
  const spring=quiet?0:kick*Math.sin(phase*22)*Math.exp(-phase*5.4);
  if(kick){
    r.kickTime=phase+dt;
    if(phase>1)r.kick=0;
  }
  const pitch=(r.nose??1)*spring*.215;
  const roll=(r.flank||0)*spring*.26;
  ship.position.y+=Math.abs(pitch)*r.length*.77+Math.abs(roll)*r.width*.8;
  const dive=quiet?0:r.pitch||0;
  ship.rotation.set(pitch+dive-(r.grade||0),p.yaw,r.roll+roll,'YXZ');
  if(ship.userData.shade)ship.userData.shade.visible=p.grounded!==false&&Math.abs(spring)<.1;
  ship.userData.wheels?.(dt,r.forward||0,r.steer,r.braking,dive,r.roll,r.view,r.rpm/r.redline);
  if(quiet&&r.tracks){r.tracks.dispose();r.tracks=null}
  if(!quiet&&dt>0){
    if((r.scrub>.39||r.loose)&&Math.abs(r.forward)>4)r.tracks??=tireTracks(scene);
    r.tracks?.tick(p,dt,camera);
  }
}
