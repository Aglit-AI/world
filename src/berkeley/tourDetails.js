import * as T from 'three';
import {parts} from './tourModels.js';

const tau=Math.PI*2,steel=0x414847,brass=0xe5a749,rope=0xebe0c4;
export function detail(scene,site,art,height,path){
  const {type,length}=site;
  const a=parts(scene),m=parts(art.moving);
  const {box,rod,oval,rock}=a;
  const pivot=()=>{const g=new T.Group();art.moving.add(g);return g};
  const gears=[],ripples=[],wheels=[];
  let flame,cord,bridge,falls;
  // Offsets are relative to the seat or footrest, in metres.
  if(type==='jet'){
    const red=0xcd241e;
    m.box(red,0,-.11,0,2.35,.38,5.58);
    m.oval(red,0,-.025,2.52,1.17,.29,1.41);
    for(const side of [-1,1]){
      m.box(red,side*1.08,.29,0,.24,.66,5.78);
      m.box(0xfff1d2,side*1.208,.32,0,.03,.091,5.42);
      for(let i=0;i<3;i++){
        m.box(steel,side*.47,.3,-i*.89,.87,.17,.68);
        m.box(steel,side*.47,.57,-i*.89-.3,.86,.72,.14,-.11);
        m.rod(rope,[side*.86,.76,-i*.89+.4],[side*.14,.76,-i*.89+.4],.03);
      }
      m.rod(steel,[side*.5,-.15,-2.53],[side*.5,-.15,-3.03],.21);
    }
    m.box(red,0,.57,1.26,2,.59,.7);
    m.box(0x567889,0,1,1.38,2.14,.5,.09,.5);
    for(let i=0;i<66;i++){
      const z=length*i/65,x=path(z),y=height(x,z);
      for(const s of [-1,1]){
        const h=3.7+2.6*Math.sin(i*.32+s)+1.4*Math.cos(i*7);
        rock(i%2?0x736f64:0x8b8274,x+s*10,y+h*.22,z,3.2,h+2,3.8,.35,i*.12);
        rock(0xada689,x+s*8.1,y+.21,z,1.66,.88,1.99,0,i);
      }
    }
  }
  if(type==='bungy'){
    // Orient the span from the NW approach to the SE bank. The jump
    // happens off the side. A compressed canyon must not cause a fall
    // through solid terrain, even when a new elevation tile arrives.
    bridge=height(0,0)+.18;
    for(let i=0;i<103;i++){
      box(i%3?0x966341:0xa8764b,0,bridge-.13,i+.5,3.38,.24,.985);
      for(const side of [-1,1]){
        const x=side*1.55,level=k=>bridge+1.5+8.4*((k-51.5)/51.5)**2;
        rod(steel,[x,level(i),i],[x,level(i+1),i+1],.071);
        if(i%3===0)rod(steel,[x,bridge,i],[x,level(i),i],.032);
        if(side<0||Math.abs(i-51)>2)for(const h of [.53,1.04])box(0x773e2b,x,bridge+h,i+.5,.1,.1,1.01);
      }
    }
    for(const z of [0,103]){
      for(const s of [-1,1])for(let j=0;j<17;j++)
        box(j%2?0x938475:0xa99b8b,s*2.18,bridge+.58*j,z,1.17,.565,1.83);
      box(steel,0,bridge+9.95,z,5.93,.48,1.26);
    }
    box(steel,2.94,bridge-.12,51.5,3.1,.25,3.84);
    for(let i=0;i<12;i++)box(i%2?0xffcd32:0x242c30,4.35,bridge+.014,49.87+i*.29,.26,.03,.284);
    for(const s of [-1,1])rod(steel,[1.61,bridge-1.42,51.5+s*1.4],[4.35,bridge-.12,51.5+s*1.4],.1);
    cord=new T.Mesh(new T.CylinderGeometry(.046,.046,1,10),new T.MeshStandardMaterial({color:0xffb222}));
    cord.visible=false;scene.add(cord);
    const up=new T.Vector3(0,1,0),axis=new T.Vector3();
    falls=(x,y,z)=>{
      const anchor=new T.Vector3(4.35,bridge+.08,51.5);
      axis.set(x,y+.87,z).sub(anchor);
      cord.position.copy(anchor).addScaledVector(axis,.5);
      cord.scale.y=axis.length();cord.visible=cord.scale.y>.08;
      if(cord.visible)cord.quaternion.setFromUnitVectors(up,axis.normalize());
    };
    m.box(steel,0,.91,0,.45,.14,.34);
    for(const s of [-1,1])m.rod(brass,[s*.15,.83,-.12],[s*.19,1.37,.11],.027);
  }
  if(type==='balloon'){
    for(const s of [-1,1]){
      m.rod(steel,[s*.36,2.34,0],[s*.36,2.73,0],.16);
      for(let i=0;i<7;i++)m.rod(brass,[s*.36,2.31+i*.06,0],[s*.36,2.33+i*.06,0],.18);
      for(let i=-5;i<=5;i++)m.box(0x775133,i*.144,.44,s*.735,.026,.88,.025);
      m.rod(steel,[s*.72,.1,.54],[s*.72,2.51,.54],.026);
    }
    flame=pivot();
    const f=parts(flame);
    for(const s of [-1,1]){
      f.light(0xffad36,s*.36,.54,0,.148,.65,.148);
      f.light(0x87ccff,s*.36,.19,0,.166,.27,.166);
    }
    f.finish();flame.position.y=2.69;
  }
  if(type==='safari'||type==='buggy'||type==='jet'){
    for(const s of [-1,1]){
      m.box(steel,s*.44,.93,.61,.51,.18,.24);
      for(let j=0;j<3;j++)m.oval(j===0?0xf38f38:0xd6e9db,s*.44+(j-1)*.13,.94,.477,.05,.053,.018);
      m.rod(steel,[s*.81,.52,.34],[s*1.06,1.25,.55],.024);
      m.box(0xaacace,s*1.07,1.24,.55,.2,.14,.044);
      if(type!=='jet')for(const d of [-1,1]){
        const w=pivot();w.position.set(s*.945,-.13,d*1.1);
        const b=parts(w);
        for(let j=0;j<20;j++){
          const q=tau*j/20;
          b.box(0x292929,0,.39*Math.cos(q),.39*Math.sin(q),.4,.036,.071,q);
          if(j%4===0)b.oval(brass,s*.222,.113*Math.cos(q),.113*Math.sin(q),.022,.021,.021);
        }
        b.finish();wheels.push(w);
      }
    }
    const wheel=new T.Mesh(new T.TorusGeometry(.196,.024,8,26),new T.MeshStandardMaterial({color:steel}));
    wheel.position.set(0,.99,.44);wheel.rotation.x=-.44;art.moving.add(wheel);
  }
  if(type==='zip'){
    for(const s of [-1,1]){
      m.rod(brass,[.28*s,.34,0],[s*.34,1.23,.02],.028);
      m.rod(steel,[0,2.18,s*.115],[0,2.34,s*.115],.064);
      m.rod(rope,[.14*s,1.11,0],[0,1.7,0],.019);
    }
    for(const z of [0,length]){
      const y=art.cable(z)-2.26;
      for(let i=-5;i<=5;i++)box(i%2?0x8b5832:0x9f6b41,0,y-.11,z+i*.24,2.86,.16,.23);
      for(const s of [-1,1]){
        rod(steel,[s*1.25,y,z],[s*1.25,y+1.13,z],.039);
        rod(rope,[s*1.25,y+1.13,z-1.22],[s*1.25,y+1.13,z+1.22],.03);
      }
    }
  }
  if(type==='canal'||type==='cave'||type==='jet'||type==='silfra'){
    const w=type==='silfra'?1.49:type==='jet'?7.1:type==='cave'?3.09:3.84;
    const geo=new T.PlaneGeometry(2*w,length+5,10,length*2+10).rotateX(-Math.PI/2);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i)+length/2,x=pos.getX(i)+path(z);
      pos.setXYZ(i,x,height(path(z),z)+.09,z);
    }
    geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:type==='cave'?0x173542:type==='canal'?0x326c60:0x188eaa,roughness:.25,metalness:.22,side:T.DoubleSide});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.waves={value:0};mat.userData.phase=shader.uniforms.waves;
      shader.vertexShader='uniform float waves;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.y+=.021*sin(position.z*3.+waves)*cos(position.x*5.-waves*.6);');
      shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\n objectNormal.x+=.09*sin(position.x*6.+waves);objectNormal.z+=.11*cos(position.z*4.-waves);');
    };
    const water=new T.Mesh(geo,mat);water.receiveShadow=true;scene.add(water);
    gears.push(time=>{if(mat.userData.phase)mat.userData.phase.value=time*2.17});
    const wake=pivot(),foam=parts(wake);
    for(let j=0;j<45;j++)for(const side of [-1,1]){
      const t=j/45,r=type==='silfra'?.4:1;
      foam.oval(0xb6e2e3,side*(r+t*1.4),type==='silfra'?.35:-.01,-t*4,.019+.067*t,.017,.13+.08*Math.sin(j));
    }
    foam.finish();ripples.push(wake);
  }
  if(type==='cave'){
    for(let i=0;i<140;i++){
      const z=4+(i*17.13)%(length-4),x=path(z)+2.24*Math.sin(i*7.61),y=height(path(z),z);
      const d=.22+Math.abs(Math.sin(i*3.93))*.56;
      rod(0x4a4038,[x,y+5.18,z],[x,y+4.99-d*.61,z],.085);
      rock(0x584f45,x,y+4.93-d*.6,z,.09,.34*d,.095);
      for(let j=0;j<5;j++)a.light(0x72d5eb,x+.021*j,y+4.89-d-j*.044,z,.009,.013,.009);
    }
  }
  if(type==='canal'){
    for(let i=-7;i<=7;i++){
      const u=i*.182,x=Math.sin(u),y=.61+1.53*Math.cos(u);
      for(let j=0;j<6;j++)m.oval(i%2?0xe23868:0xffc429,x+.069*Math.sin(j*tau/6),y+.069*Math.cos(j*tau/6),2.44,.041,.05,.04);
      m.oval(0x922842,x,y,2.48,.047,.047,.033);
    }
  }
  a.finish();m.finish();
  return {bridge,falls,update(time,velocity,lift){
    for(const tick of gears)tick(time);
    for(const w of wheels)w.rotation.x+=velocity/.398;
    for(const wake of ripples)wake.visible=Math.abs(velocity)>.001;
    if(flame)flame.scale.y=(.32+Math.max(0,lift))*(.92+.08*Math.sin(time*29));
    if(cord&&velocity===null)cord.visible=false;
  }};
}
