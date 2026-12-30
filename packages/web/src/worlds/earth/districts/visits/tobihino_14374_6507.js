import * as T from 'three';
import {G,C} from '../../../../core.js';
import {t} from '../../../../i18n.js';

import {meadow} from '../tourOrigins.js';
export {meadow};
// Local metres, south positive. Keep the approach between the grazing pairs.
const herd=[[0,2.05,Math.PI],[-3,4.6,2.1],[3.7,3.2,-1.8],[-5.4,6,.5],[6,7,-2.6]];

// One instanced mesh for the herd. The neck pivots from the withers and
// the ears turn independently. The spotted coat follows the rib cage.
function buildHerd(root){
  const mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({roughness:.89}),400);
  mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.name='Tobihino · Cervus nippon';
  root.add(mesh);
  const part=new T.Object3D(),body=new T.Object3D(),head=new T.Object3D(),matrix=new T.Matrix4();
  const color=new T.Color();
  let i=0;
  function oval(parent,c,x,y,z,w,h,d,rx=0,rz=0){
    part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(rx,0,rz);
    part.updateMatrix();
    mesh.setMatrixAt(i,matrix.multiplyMatrices(parent,part.matrix));
    mesh.setColorAt(i++,color.setHex(c));
  }
  function draw(x,y,z,yaw,scale,time,bow,bite){
    body.position.set(x,y,z);body.rotation.y=yaw;body.scale.setScalar(scale);body.updateMatrix();
    const b=body.matrix,coat=0xab6032,cream=0xffedce,dark=0x342421;
    oval(b,coat,0,.72,0,.21,.255,.54);
    oval(b,0xe1b481,0,.6,.04,.174,.166,.413);
    oval(b,0x71402a,0,.935,-.04,.07,.052,.34);
    oval(b,cream,0,.74,-.46,.157,.176,.093);
    oval(b,0x643924,0,.804,-.548,.053,.104,.046,-.25);
    for(const s of [-1,1]){
      for(const end of [-1,1]){
        const fore=end>0,a=s*.122,d=end*.309;
        oval(b,coat,a,.606,d,fore?.071:.092,.233,fore?.1:.159,fore?-.06:.31);
        oval(b,0x884727,a,.415,d-.026,.045,.18,.047,fore?.14:-.49);
        oval(b,0xa87449,a,.191,d-(fore?.035:.077),.029,.179,.032,fore?-.08:.18);
        oval(b,dark,a,.035,d-.035,.042,.043,.065);
      }
      for(let row=0;row<3;row++)for(let j=0;j<6;j++){
        const u=.046+row*.062,v=-.368+j*.124+row*.026;
        const side=.21*Math.sqrt(1-(u/.255)**2-(v/.54)**2);
        oval(b,cream,s*side,.72+u,v,.009,.015,.021);
      }
    }
    head.position.set(0,.788,.329);head.rotation.set(.36+bow*1.36,.095*Math.sin(time),0);
    head.updateMatrix();head.matrix.premultiply(b);
    const m=head.matrix;
    oval(m,coat,0,.19,0,.119,.319,.139);
    oval(m,0xd39054,0,.426,.055,.122,.139,.167);
    oval(m,cream,0,.373,.19,.083,.064,.139,.18);
    oval(m,0x986040,0,.419,.169,.09,.072,.138,.24);
    oval(m,dark,0,.385,.298,.066,.041,.045);
    for(const s of [-1,1]){
      const flick=s*(.85+.13*Math.sin(time*3));
      oval(m,coat,s*.143,.564,-.022,.053,.134,.042,0,-flick);
      oval(m,0xe6b497,s*.143,.564,.005,.035,.108,.022,0,-flick);
      oval(m,0x1b1513,s*.106,.458,.12,.023,.026,.028);
      oval(m,cream,s*.121,.468,.136,.006,.007,.006);
    }
    if(bite>0)oval(m,0xe8b464,0,.34,.34,.073*bite,.009,.073*bite);
  }
  return {mesh,begin(){i=0},draw,end(){
    mesh.count=i;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }};
}

export function tobihino(root,frame,origin,ground){
  let model;
  const visitors=herd.map(([dx,dz,yaw],i)=>({
    dx,dz,yaw,heading:yaw,last:-Infinity,
    id:'tobihino-senbei-'+i,kind:'wildlife',auto:false,enabled:false,radius:.43,
    label:t('tour.sika','Sika deer'),prompt:t('tour.offer','Offer a deer cracker'),
    use(){
      const {player:p}=G;
      if(!this.enabled||!p.grounded||p.deck||p.ride||G.uiHold||Math.abs(p.pos.y-this.y)>1.6||
        Math.hypot(p.pos.x-this.x,p.pos.z-this.z)>C.INTERACT_RANGE+this.radius)return false;
      this.last=G.time.now;this.enabled=false;
      if(G.focus===this)G.focus=null;
      return true;
    }
  }));
  function clear(){
    if(model)model.mesh.visible=false;
    for(const q of visitors){
      q.enabled=false;q.last=-Infinity;q.heading=q.yaw;
      if(G.focus===q)G.focus=null;
      const i=G.interactables.indexOf(q);
      if(i>=0)G.interactables.splice(i,1);
    }
  }
  function update(x,z){
    const [a,b]=frame.position(...meadow);
    if(Math.hypot(x-a,z-b)>82){if(model?.mesh.visible)clear();return}
    model??=buildHerd(root);
    model.mesh.visible=true;model.begin();
    const now=G.time.now;
    for(let j=0;j<visitors.length;j++){
      const q=visitors[j],u=a+q.dx,v=b+q.dz,y=ground(u,v,true);
      if(!G.interactables.includes(q))G.interactables.push(q);
      const elapsed=now-q.last,phase=now*.85+j*3.7,scale=j===3?.76:1;
      const close=Math.hypot(x-u,z-v)<3.85;
      const angle=close?Math.atan2(x-u,z-v):q.yaw;
      const delta=angle-q.heading;
      q.heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-G.time.dt*3.6));
      const bow=elapsed<2.4?.59*Math.sin(Math.PI*elapsed/2.4):close?.04*Math.sin(phase):.41+.39*Math.sin(phase);
      const bite=elapsed>.47&&elapsed<1.92?Math.min(1,(1.92-elapsed)*2):0;
      model.draw(u,y,v,q.heading,scale,phase,bow,bite);
      q.x=origin.x+u+.54*scale*Math.sin(q.heading);
      q.z=origin.z+v+.54*scale*Math.cos(q.heading);
      q.y=origin.y+y;
      q.enabled=elapsed>4&&close&&G.player.grounded&&!G.player.ride&&!G.player.deck&&Math.abs(G.player.pos.y-q.y)<1.6;
    }
    model.end();
  }
  return {update,clear};
}
