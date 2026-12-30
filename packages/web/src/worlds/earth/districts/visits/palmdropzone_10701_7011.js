import * as T from 'three';
import {G,emit} from '../../../../core.js';
import {t} from '../../../../i18n.js';

import {palm} from '../tourOrigins.js';
export {palm};

function canopy(){
  const rig=new T.Group(),lines=[];
  const colors=[0x103954,0x09b8b5,0xf8f4df,0xef5b33];
  const fabric=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.76}));
  const cell=new T.SphereGeometry(1,16,10);
  for(let j=-4;j<=4;j++){
    const x=j*.77,y=5.85-.063*j*j;
    const panel=new T.Mesh(cell,fabric[[3,2,1,1,0][Math.abs(j)]]);
    panel.position.set(x,y,0);panel.scale.set(.52,.39,1.68-.025*j*j);
    panel.rotation.z=-.16*j;panel.castShadow=true;rig.add(panel);
    if(j!==0)for(const end of [-1,1])lines.push(Math.sign(j)*.19,1.26,.02,x,y-.15,end*.93);
  }
  const wire=new T.BufferGeometry();
  wire.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  rig.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:0x344046})));
  return rig;
}

// A practice target on the grass south of the swoop pond. Drape each
// ring over the current terrain, including when elevation detail arrives.
function target(){
  const group=new T.Group();
  for(const [r,R,color] of [[0,1.6,0xef522d],[1.6,2.2,0xfff9df],[5.45,6,0xfff9df],[9.6,10,0xef522d]]){
    const ring=new T.Mesh(new T.RingGeometry(r,R,64,3).rotateX(-Math.PI/2),
      new T.MeshStandardMaterial({color,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    ring.receiveShadow=true;group.add(ring);
  }
  return group;
}
export function palmTour(root,frame,ground,origin){
  let rig,pad,revision,ax,az,jumping=false,opening=0;
  function hide(){
    jumping=false;opening=0;
    if(rig)rig.visible=false;
    if(pad)pad.visible=false;
  }
  function update(x,z,rev){
    const p=G.player;
    if(p.skydiving&&!jumping){
      jumping=true;
      emit('toast',{text:t('tour.chute','Steer toward the rings. Press Jump to open the canopy.'),kind:'info'});
    }
    if(p.chuteOpen){
      opening=Math.min(1,opening+G.time.dt*1.38);
      if(!rig){rig=canopy();root.add(rig)}
      rig.visible=true;rig.position.set(x,p.pos.y-origin.y,z);
      const fill=T.MathUtils.smoothstep(opening,0,1);
      rig.scale.set(.06+.94*fill,.55+.45*fill,.12+.88*fill);
      rig.rotation.set(.035*Math.cos(G.time.now),p.yaw,.038*Math.sin(G.time.now*1.7)+.12*G.intent.moveX,'YXZ');
    }else if(rig)rig.visible=false;
    const [a,b]=frame.position(...palm);
    if(jumping&&!p.skydiving){
      jumping=false;opening=0;
      const distance=Math.hypot(x-a,z-b);
      if(p.grounded&&distance<700)emit('toast',{text:distance<1.6?t('tour.bull','Bullseye!'):
        t('tour.distance','Landed {m} m from the center',{m:distance.toFixed(1)}),kind:'info'});
    }
    if(Math.hypot(x-a,z-b)>750){if(pad)pad.visible=false;return}
    if(!pad){pad=target();root.add(pad)}
    pad.visible=true;
    if(revision===rev&&a===ax&&b===az)return;
    revision=rev;ax=a;az=b;
    pad.position.set(a,0,b);
    for(const ring of pad.children){
      const pos=ring.geometry.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setY(i,ground(a+pos.getX(i),b+pos.getZ(i),true)+.045);
      pos.needsUpdate=true;ring.geometry.computeBoundingSphere();
    }
  }
  return {update,hide};
}
