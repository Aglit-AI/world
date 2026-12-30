import * as T from 'three';
import {playerAppearance} from '../../../characters/appearance.js';
import {G} from '../../../core.js';
import {PAPER} from '../../../characters/look/palette.js';

// All scenery belongs to this site. The live hero only joins it for the draw.
export function walker(site,unit){
  const frame=new T.Group();
  frame.scale.setScalar(unit);site.add(frame);
  const drawHero=suitedHero(frame);
  let facing=0;
  function shade(w,d){
    const geo=new T.PlaneGeometry(w*unit,d*unit,5,5).rotateX(-Math.PI/2);
    const flat=geo.attributes.position.clone();
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 q;void main(){gl_FragColor=vec4(.1,.07,.21,.59*(1.-smoothstep(.04,1.,dot(q,q))));}'}));
    mesh.frustumCulled=false;site.add(mesh);
    return (x,z,visible=true)=>{
      mesh.visible=visible;if(!visible)return;
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const a=x+flat.getX(i),b=z+flat.getZ(i);
        p.setXYZ(i,a,site.userData.heightAt(a,b)+.026*unit,b);
      }
      p.needsUpdate=true;
    };
  }
  const shadow=shade(1.12,1.54),petShadow=shade(1.35,.94);
  return (x,z,yaw,forward,right,dt,bear,altitude,vertical,riding,cadence,render)=>{
    shadow(x,z);petShadow(bear.position.x,bear.position.z,bear.visible&&!riding);
    const h=G.player.hum;
    if(!h)return render();
    const speed=Math.hypot(forward,right);
    if(speed)facing=yaw+Math.atan2(right,-forward);
    if(riding){
      // Keep the heading the mount actually landed on. Looking around
      // while stopped must never swing the saddle around the camera.
      const q=bear.quaternion;
      facing=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y));
      // Clear the uphill end of the hull as well as the saddle.
      const dx=Math.sin(facing)*unit,dz=Math.cos(facing)*unit;
      const height=site.userData.heightAt;
      const floor=Math.max(height(x,z),height(x+1.52*dx,z+1.52*dz),height(x-1.24*dx,z-1.24*dz));
      bear.position.set(x,floor+unit*(altitude+.22),z);
      bear.rotation.set(0,facing,0);
      // The shared ride animation already positions the hips at ride.h.
      // Slide the rider behind the pilot without lifting the pose twice.
      x-=Math.sin(facing)*.24*unit;
      z-=Math.cos(facing)*.24*unit;
    }
    h.setAnim(riding?'ride':altitude>0?(vertical>0?'jump':'fall'):speed&&G.intent.sprint?'sprint':speed?'run':'idle');
    if(dt)h.update(dt*(speed&&!altitude&&!riding?cadence:1),Math.min(1,speed*.65));
    frame.position.set(x,riding?bear.position.y:site.userData.heightAt(x,z)+altitude*unit,z);
    frame.rotation.y=facing;
    drawHero(h,dt,render);
  };
}

// Use the same live avatar and pressure dome in the saddle and on foot.
export function flightRider(bear){
  const seat=new T.Group();
  seat.position.z=-.24;
  bear.add(seat);
  const drawHero=suitedHero(seat);
  return (dt,render)=>{
    const h=G.player.hum;
    if(!h)return render();
    h.setAnim('ride');
    if(dt)h.update(dt,0);
    seat.updateWorldMatrix(true,false);
    drawHero(h,dt,render);
  };
}

function suitedHero(frame){
  const helmet=new T.Group();frame.add(helmet);
  // Clear pressure dome and neck seal over the selected outfit.
  const glass=new T.Mesh(new T.SphereGeometry(1,32,20,0,Math.PI*2,0,2.23),
    new T.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 n;void main(){
        vec3 v=normalize(n);float edge=pow(1.-max(v.z,0.),3.);
        float shine=smoothstep(.978,.984,dot(v,normalize(vec3(-.53,.68,.56))));
        gl_FragColor=vec4(mix(vec3(.53,.90,1.),vec3(1.),shine),.035+.78*edge+.57*shine);
      }`}));
  const collar=new T.Mesh(new T.TorusGeometry(.79,.055,8,48),new T.MeshLambertMaterial({color:PAPER}));
  collar.rotation.x=Math.PI/2;collar.position.y=-.61;helmet.add(glass,collar);
  const head=new T.Vector3();
  helmet.visible=false;
  const original=new T.Object3D();
  return (h,dt,render)=>{
    const actor=playerAppearance(dt)||h.root;
    const parent=actor.parent,visible=actor.visible;
    original.position.copy(actor.position);
    original.quaternion.copy(actor.quaternion);
    helmet.visible=true;
    const height=h.height||1.7;
    helmet.scale.setScalar(height*.157);
    helmet.position.set(0,height*.89,0);
    try{
      frame.add(actor);actor.visible=true;
      actor.position.set(0,0,0);actor.quaternion.identity();
      if(actor===h.root&&h.headPos){
        h.headPos(head);helmet.position.copy(frame.worldToLocal(head));
      }
      render();
    }finally{
      helmet.visible=false;
      actor.removeFromParent();
      actor.visible=visible;actor.position.copy(original.position);actor.quaternion.copy(original.quaternion);
      if(parent)parent.add(actor);
      actor.updateWorldMatrix(true,true);
    }
  };
}
