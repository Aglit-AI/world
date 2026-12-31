import * as T from 'three';
import {rocket} from './vehicle.js';
import {expeditionGuide} from '../../../anime/expeditionGuide.js';
import {gate,ports,targetRadius,finishLine} from '../../../net/spaceRules.js';
import {t,number} from '../../../i18n.js';

const colors=[0x59ffda,0xffbc47,0xe185ff,0x64baff,0xff8383,0xcdff74];
function part(parent,geometry,color,x=0,y=0,z=0,lit=false){
  const Material=lit?T.MeshStandardMaterial:T.MeshBasicMaterial;
  const mesh=new T.Mesh(geometry,new Material({color}));
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function wreck(scene){
  const ship=rocket(), hull=ship.children[0], tail=new T.Group();
  ship.userData.jet.visible=false;
  // Split off the engine assembly, keeping the authored windows and emblem.
  for(const m of [...hull.children])if(m.position.y>0&&m.position.y<6)tail.add(m);
  tail.rotation.z=.35;tail.position.set(.5,-4.2,0);hull.add(tail);
  ship.rotation.z=-1.39;scene.add(ship);
  for(let i=0;i<12;i++){
    const pipe=part(hull,new T.CylinderGeometry(.08,.08,2+i%3,6),i%2?0x353342:0xff912c,
      Math.cos(i*2)*1.34,3,Math.sin(i*2)*1.34,true);
    pipe.rotation.z=Math.sin(i)*.69;
  }
  const sparks=[];
  for(let i=0;i<42;i++)sparks.push(part(hull,new T.BoxGeometry(.09,.34,.09),i%2?0xff7021:0xffef96));
  return time=>{
    ship.rotation.x=.18*Math.sin(time*.6);
    sparks.forEach((m,i)=>{
      const a=(time*1.28+i*.356)%1;
      m.position.set(Math.cos(i)*a*5,3-a*3,Math.sin(i)*a*4);
      m.rotation.z=Math.cos(i);m.scale.setScalar(1-a);
    });
  };
}
function sea(scene){
  const surface=new T.Mesh(new T.PlaneGeometry(180,240,80,130),new T.ShaderMaterial({
    uniforms:{travel:{value:0}},
    vertexShader:`uniform float travel; varying vec2 p;
    void main(){p=position.xy+vec2(0.,travel);vec3 q=position;
      q.z=.22*sin(.7*p.y+.2*p.x)+.17*cos(p.x+.42*p.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader:`varying vec2 p;
    float wave(vec2 v){return sin(v.x+sin(v.y))+cos(v.y*1.3+cos(v.x));}
    void main(){vec2 v=p*.68; float a=wave(v+wave(v*2.)*.6)+.5*wave(v*4.2)+.23*wave(v*11.);
      vec3 lava=mix(vec3(.34,.015,.05),vec3(1.,.38,.04),smoothstep(-2.,2.,a));
      lava+=vec3(.85,.54,.23)*smoothstep(1.2,2.55,a);
      gl_FragColor=vec4(mix(lava,vec3(1.,.72,.3),smoothstep(.91,1.,gl_FragCoord.z)*.2),1.);}`
  }));
  surface.rotation.x=-Math.PI/2;surface.position.z=-75;scene.add(surface);
  const arches=[];
  for(let i=1;i<=16;i++){
    const hoop=new T.Group();scene.add(hoop);arches.push(hoop);
    if(i===finishLine/40){
      for(const [r,c] of [[targetRadius,0xffda32],[2.5,0x532208],[1.7,0xffda32],[.8,0xffffff]]){
        const disc=part(hoop,new T.CircleGeometry(r,64),c,0,.46+(targetRadius-r)*.018);
        disc.rotation.x=-Math.PI/2;
      }
      part(hoop,new T.TorusGeometry(targetRadius,.16,8,56),0xffdc41,0,1.6);
      continue;
    }
    part(hoop,new T.TorusGeometry(3.4,.14,8,56),0x55fffc,0,1.6);

    for(const side of [-1,1])for(let k=0;k<7;k++){
      const arc=part(hoop,new T.TorusGeometry(2.25,.38,8,24,Math.PI),k%2?0xff4321:0xffcb52,side*(5.7+k*3),0,0);
      arc.scale.y=1.6+(k%3)*.52;arc.rotation.y=k*.08;
    }
  }
  return (time,g,d)=>{
    surface.material.uniforms.travel.value=d;
    arches.forEach((m,k)=>{
      m.position.set(gate(k+1,g.seed),0,d-(k+1)*40);
      m.visible=m.position.z<5 && m.position.z>-149;
      if(m.visible&&k<15)for(let j=1;j<m.children.length;j++)m.children[j].scale.y=2+.7*Math.sin(time*4+j);
    });
  };
}
export function distressSite(){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(45,1,.1,14000);
  const assembly=new T.Group();scene.add(assembly);
  const animate=wreck(assembly);
  const beacon=part(assembly,new T.SphereGeometry(.45,12,8),0xff3924,-6,3,2);
  const sun=new T.DirectionalLight(0xfff5de,3);
  sun.position.set(-8,12,6);scene.add(sun,new T.HemisphereLight(0xaddcff,0x70608c,1.6));
  return {
    draw(renderer,camera,offset,distance){
      const time=performance.now()*.001;
      assembly.position.copy(offset);
      assembly.rotation.z=.18*Math.sin(time*.3);
      animate(time);
      beacon.scale.setScalar(Math.max(1,distance/55)*(.52+.48*Math.sin(time*6)));
      eye.aspect=camera.aspect;eye.fov=camera.fov;eye.updateProjectionMatrix();
      const old=renderer.autoClear;
      try{renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,eye);}
      finally{renderer.autoClear=old;}
    },
    dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
  };
}

export function challengeScene(){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.1,400);
  const key=new T.DirectionalLight(0xffedce,3);key.position.set(-5,8,7);
  scene.add(new T.HemisphereLight(0xfff8ec,0x8e8abc,1.65),key);
  scene.background=new T.Color(0x070e24);
  const points=[];
  for(let i=0;i<1600;i++)points.push(Math.sin(32*i)*140,Math.cos(i*1.71)*89,-10-Math.random()*90);
  scene.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),
    new T.PointsMaterial({color:0xfff8dc,size:.22})));
  let ship,course,kind,stamp=0;
  const pilots=[],nodes=[];
  const banner=document.createElement('div');
  banner.style.cssText='position:fixed;z-index:13;pointer-events:none;top:15%;left:50%;transform:translateX(-50%);font:700 15px/1.5 system-ui;background:#071227dd;color:#fff;border-radius:16px;padding:7px 14px;text-align:center;max-width:85vw;white-space:pre-line';
  function render(renderer,g,you,name){
    const now=performance.now(),time=now*.001,dt=Math.min(.1,(now-stamp)*.001);stamp=now;
    const surf=g?.kind==='surf';
    cam.aspect=renderer.domElement.width/renderer.domElement.height;
    cam.updateProjectionMatrix();
    if(!kind){
      kind=surf?'surf':'wreck';
      if(surf)course=sea(scene);
      else {
        ship=wreck(scene);
        for(const [x,y] of ports){
          const ring=part(scene,new T.TorusGeometry(2,.15,8,40),0xff7e41,x,y,3);
          const bar=part(scene,new T.BoxGeometry(4,.34,.14),0x5cffe0,x,y-2.45,3);
          nodes.push({ring,bar});
        }
      }
    }
    if(ship)ship(time);
    {
      const me=g.crew.find(q=>q.slot===you);
      const d=me.d;
      if(!banner.isConnected)document.body.append(banner);
      if(surf){
        cam.position.set(me.x*.66,7,Math.max(16,17/cam.aspect));cam.lookAt(me.x*.34,1,-13);
        course(time,g,d);
      }else{
        cam.position.set(0,0,Math.max(29,34/cam.aspect));cam.lookAt(0,0,0);
        nodes.forEach(({ring,bar},i)=>{
          ring.visible=bar.visible=true;
          ring.material.color.setHex(g.repairs[i]>=1?0x49ffac:0xff7733);
          bar.scale.x=Math.max(.02,g.repairs[i]);
        });
      }
      const line=g.turn===2?t('crew.identify','Who sabotaged the rocket?'):g.ticks<30?number(Math.ceil((30-g.ticks)/10)):surf?
        t('crew.track','{distance} / 640 m · {hits} burns',{distance:Math.floor(d),hits:me.hits}):
        t('crew.repair','{n}/3 systems · {s} s',{n:g.repairs.filter(v=>v>=1).length,s:Math.ceil((430-g.ticks)/10)});
      const timer=surf&&g.ticks>=30?' · '+((g.ticks-30)/10).toFixed(1)+' s':'';
      const steer=me.slowed?t('crew.slow','Flare hit · Slowed'):d>600?t('crew.aim','Steer onto the gold target'):
        t('crew.steer','Dodge flares · Boost forward · Hit the gold target');
      banner.textContent=g.turn===2?line:line+timer+'\n'+(surf?steer:
        g.imposter?t('crew.sabotage','Imposter · Hover in the rings to sabotage'):t('crew.fix','Crew · Hover in the rings to repair'));
      g.crew.forEach((q,i)=>{
        if(!pilots[i]){
          const rig=expeditionGuide('crew'+q.slot,true),root=new T.Group();
          scene.add(root);root.add(rig.body);
          const color=colors[i],pad=part(root,new T.CylinderGeometry(.82,.74,.14,20),color);
          if(surf)pad.scale.z=2.3;
          else {pad.rotation.x=Math.PI/2;pad.position.z=-.7;pad.position.y=.88;}
          if(q.ghost)root.traverse(m=>{
            if(!m.isMesh)return;
            m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.36;m.material.depthWrite=false;
          });
          const canvas=document.createElement('canvas');canvas.width=384;canvas.height=72;
          const ctx=canvas.getContext('2d');ctx.fillStyle='#09152de6';ctx.fillRect(0,0,384,72);
          ctx.font='bold 44px system-ui';ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.textAlign='center';
          ctx.fillText((q.slot===you?'◆ ':'')+name(q.slot),192,51,370);
          const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:false}));
          label.scale.set(4,.75,1);label.position.y=2.65;root.add(label);
          pilots.push({root,rig});
        }
        const {root,rig}=pilots[i];
        const x=q.x,y=surf?1.15+.12*Math.sin(time*4+i):q.y-.9,z=surf?Math.min(5,(d-q.d)*.48):4;
        const mix=1-Math.exp(-dt*23);
        root.rotation.z=T.MathUtils.clamp((root.position.x-x)*.24,-.44,.44);
        root.position.lerp(new T.Vector3(x,y,z),mix);
        rig.body.rotation.y=surf?Math.PI:0;rig.update(dt,false);
      });
    }
    const auto=renderer.autoClear;
    try{
      renderer.autoClear=true;renderer.render(scene,cam);
    }finally{renderer.autoClear=auto;}
  }
  function dispose(){
    banner.remove();
    for(const a of pilots)a.rig.dispose();
    scene.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
  }
  return {render,dispose};
}
