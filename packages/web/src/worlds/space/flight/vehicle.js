import {compileRoom} from '../../../characters/look/streamLighting.js';
import {exhaustJet} from './exhaust.js';
import {overlapsColumn} from '../../../mechanics/climb/solids.js';
import * as T from 'three';
import {enginePower} from '../../../pets/travel.js';
const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

// Integrate orientation in the flight frame. The nose follows thrust
// and coasting velocity. Looking around does not drag the hull with the lens.
function steering(){
  const forward=new T.Vector3(),nose=new T.Vector3(),turn=new T.Quaternion();
  const attitude=new T.Quaternion(),target=new T.Quaternion(),trim=new T.Quaternion();
  const Y=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0);
  const level=new T.Quaternion(),rest=new T.Quaternion().setFromAxisAngle(right,-Math.PI/2);
  const look=new T.Vector3();
  let ready=false;
  return (out,dt,view,velocity,bank,driving)=>{
    look.set(0,0,-1).applyQuaternion(view).normalize();forward.copy(look);
    if(velocity&&velocity.lengthSq()>1e-8&&driving)forward.copy(velocity).normalize();
    if(!ready){
      // Start looking along the flight line, even when a saved position
      // opens stationary. Never pin the craft to the viewport afterwards.
      attitude.copy(view).multiply(rest).normalize();
      ready=true;
    }
    else if(!driving){
      // The camera can orbit a stopped ship without towing its nose.
      out.copy(attitude).multiply(trim.setFromAxisAngle(Y,bank));
      return;
    }
    nose.copy(Y).applyQuaternion(attitude).normalize();
    target.copy(attitude).premultiply(turn.setFromUnitVectors(nose,forward)).normalize();
    // Re-establish an absolute roll reference in forward flight instead
    // of accumulating twist from thousands of tiny heading corrections.
    // Looking behind the hull keeps its previous roll through a reversal.
    const align=T.MathUtils.smoothstep(look.dot(forward),.05,.75);
    if(align){
      level.copy(view).multiply(rest).premultiply(turn.setFromUnitVectors(look,forward)).normalize();
      target.slerp(level,align).normalize();
    }
    attitude.slerp(target,1-Math.exp(-dt*6)).normalize();
    out.copy(attitude).multiply(trim.setFromAxisAngle(Y,bank));
  };
}

// Keep the equipment menu interactive while the driver links the hull,
// glass and exhaust against the same lighting and HDR target as takeoff.
export async function readyRocket({renderer,camera,scene}){
  const ship=rocket();
  if(renderer.extensions.has('KHR_parallel_shader_compile')){
    try{
      const materials=compileRoom(renderer,ship,camera,scene);
      const programs=Array.from(materials,m=>renderer.properties.get(m).currentProgram);
      const until=performance.now()+1600;
      while(performance.now()<until&&programs.some(p=>p?.isReady&&!p.isReady()))
        await new Promise(resolve=>requestAnimationFrame(resolve));
    }catch(error){console.warn('[space] rocket warmup',error);}
  }
  return ship;
}

// Metres. Extend the constant-diameter tank, keeping the crew deck,
// windows, nozzles and landing feet at their original physical scale.
const tank=8,halfHeight=(22+tank)/2,windowY=14+tank;
export function rocket(){
  const root=new T.Group(), hull=new T.Group();
  root.userData.halfHeight=halfHeight;
  hull.position.y=-halfHeight; root.add(hull);
  // Sweep the tilted hull against the collision grid, not the render
  // mesh. Use one spatial query, with bounded work for a long frame.
  const axis=new T.Vector3();
  root.userData.contact=(solids,from,x,y,z)=>{
    if(!solids?.each)return false;
    axis.set(0,1,0).applyQuaternion(root.quaternion);
    const dx=x-from.x,dz=z-from.z,span=Math.hypot(dx,dz);
    const steps=Math.min(48,Math.max(1,Math.ceil(span/1.6)));
    const flat=Math.hypot(axis.x,axis.z);
    const sections=Math.max(1,Math.ceil(2*(halfHeight-1)*flat/2.5));
    const lo=Math.min(from.y,y),hi=Math.max(from.y,y);
    let hit=false;
    solids.each(from.x+dx*.5,from.z+dz*.5,span*.5+halfHeight*flat+4.2,q=>{
      if(hit||q.lo>hi+2*halfHeight+1||!q.sampleTop&&!q.tilt&&!q.dome&&!q.ridge&&q.top<=lo+.08)return;
      for(let j=0;j<=sections;j++){
        const d=(halfHeight-1)*(2*j/sections-1);
        const cx=from.x+axis.x*d,cz=from.z+axis.z*d;
        const middle=halfHeight+axis.y*d;
        const half=Math.abs(axis.y)*(halfHeight-1)/sections+2*flat;
        const bottom=lo+Math.max(.08,middle-half),top=hi+Math.min(2*halfHeight,middle+half);
        const r=d<9-halfHeight?3.3:d>halfHeight-4?1.25:2;
        for(let i=1;i<=steps;i++){
          if(overlapsColumn(q,cx+dx*i/steps,cz+dz*i/steps,r,bottom,top)){hit=true;return;}
        }
      }
    },from.y);
    return hit;
  };
  const white=0xfbf3e4, navy=0x263556, orange=0x287b85, gold=0xf5b85f;
  function mesh(geometry,color,x,y,z,material={}) {
    const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.45,metalness:.28,...material}));
    part.position.set(x,y,z); hull.add(part); return part;
  }
  const tube=(top,bottom,h,y,color)=>mesh(new T.CylinderGeometry(top,bottom,h,48),color,0,y,0);
  tube(2,1.75,2,3,navy);
  // One continuous shell with eight true portholes. Split just the
  // window band into short arcs, keeping the original radius and bounds.
  const shell=[],step=Math.PI/4;
  function strip(a,b,y0,y1,h0,h1){
    const point=(u,y)=>[2*Math.sin(u),y,2*Math.cos(u)];
    const p=point(a,y0),q=point(b,y1),r=point(b,h1),s=point(a,h0);
    shell.push(...p,...q,...r,...p,...r,...s);
  }
  for(let i=0;i<8;i++){
    const angle=i*step;
    for(let j=0;j<20;j++){
      const a=Math.PI*j/20,b=Math.PI*(j+1)/20;
      const x=angle-.19*Math.cos(a),z=angle-.19*Math.cos(b);
      const u=.38*Math.sin(a),v=.38*Math.sin(b);
      strip(x,z,4,4,windowY-u,windowY-v);strip(x,z,windowY+u,windowY+v,16+tank,16+tank);
    }
    for(let j=0;j<4;j++){
      const gap=(step-.38)/4;
      strip(angle+.19+j*gap,angle+.19+(j+1)*gap,4,4,16+tank,16+tank);
    }
  }
  const wall=new T.BufferGeometry();
  wall.setAttribute('position',new T.Float32BufferAttribute(shell,3));
  const normal=[];
  for(let i=0;i<shell.length;i+=3)normal.push(shell[i]/2,0,shell[i+2]/2);
  wall.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  mesh(wall,white,0,0,0,{side:T.DoubleSide});
  tube(1.55,2,2,17+tank,white);
  tube(1.2,1.55,1,18.5+tank,navy);
  tube(.72,1.2,1.7,19.85+tank,orange);
  tube(0,.72,1.3,21.35+tank,gold);
  tube(1.57,1.62,.2,17.96+tank,gold);
  tube(2.04,2.04,.16,12.23+tank,gold);
  // A 46 cm seat on a sealed deck, facing the forward porthole.
  const deck=windowY-1.23;
  tube(1.99,1.99,.12,deck-.06,navy);
  tube(1.99,1.99,.12,windowY+1.65,navy);
  mesh(new T.BoxGeometry(.54,.38,.48),navy,0,deck+.19,.62);
  mesh(new T.BoxGeometry(.61,.08,.53),orange,0,deck+.42,.62);
  mesh(new T.BoxGeometry(.61,.91,.12),navy,0,deck+.86,.32);
  mesh(new T.BoxGeometry(.8,.2,.32),navy,0,deck+.77,1.46).rotation.x=.24;
  root.userData.seatOffset=new T.Vector3(0,deck-halfHeight,.62);
  // Copper engine nacelles, gilded seams and a compass insignia.
  for(const side of [-1,1]){
    const pod=mesh(new T.CylinderGeometry(.57,.84,6.4,24),white,side*2.42,5.22,0);
    mesh(new T.ConeGeometry(.57,2,24),orange,pod.position.x,9.42,0);
    mesh(new T.CylinderGeometry(.85,.78,.45,24),gold,pod.position.x,2.23,0);
    mesh(new T.CylinderGeometry(.67,.84,.94,24),navy,pod.position.x,1.56,0);
  }
  for(const side of [-1,1]){
    mesh(new T.TorusGeometry(.86,.08,8,40),gold,0,9,side*2.01);
    const rose=new T.Shape();
    for(let i=0;i<8;i++){
      const r=i%2?.29:i%4?.95:1.53;
      const x=r*Math.sin(i*Math.PI/4),y=r*Math.cos(i*Math.PI/4);
      if(i===0)rose.moveTo(x,y);else rose.lineTo(x,y);
    }
    mesh(new T.ExtrudeGeometry(rose,{depth:.02,bevelEnabled:false}),orange,0,9,side*2.04);
  }
  for(const [y,h,c] of [[4,.36,orange],[5,.12,navy],[5.3,.08,navy],[11.8,.12,navy],[12+tank,.085,navy],[15.7+tank,.45,orange]])
    tube(2.015,2.015,h,y,c);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const rim=mesh(new T.TorusGeometry(.4,.065,8,32),gold,1.99*Math.sin(a),windowY,1.99*Math.cos(a));
    rim.rotation.y=a;
    const glass=mesh(new T.SphereGeometry(.4,24,16),0x204467,1.99*Math.sin(a),windowY,1.99*Math.cos(a),
      {emissive:0x106b94,roughness:.08,transparent:true,opacity:.29,depthWrite:false});
    glass.scale.z=.3; glass.rotation.y=a;
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const fin=new T.Shape();
    fin.moveTo(1.65,1.8);fin.lineTo(4,.4);fin.lineTo(3.8,3.8);fin.lineTo(1.98,8.4);fin.lineTo(1.65,1.8);
    const blade=mesh(new T.ExtrudeGeometry(fin,{depth:.22,bevelSize:.08,bevelThickness:.08,bevelSegments:2}),orange,0,0,0);
    blade.rotation.y=a;
    const foot=mesh(new T.CylinderGeometry(.2,.54,.56,18),navy,3.65*Math.cos(a),.28,-3.65*Math.sin(a));
    foot.rotation.y=a;
    const strip=mesh(new T.BoxGeometry(.35,4.8,.08),navy,2*Math.sin(a),8.9,2*Math.cos(a));
    strip.rotation.y=a;
  }
  tube(.87,1.45,1.5,1.25,navy);
  tube(1.44,1.48,.15,.55,gold);
  const jet=exhaustJet([[0,.49,1.34,11],[-2.42,1.1,.59,5.4],[2.42,1.1,.59,5.4]]);
  hull.add(jet);root.userData.jet=jet;
  root.userData.burn=jet.userData.burn;
  const target=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ');
  const steer=steering(),view=new T.Quaternion(),velocity=new T.Vector3();
  let roll=0,throttle=0,time=0;
  root.userData.aim=(dt,yaw,pitch,bank,lift,burning,motion)=>{
    time+=dt;
    const animation=reduce?.matches?0:lift;
    roll+=(bank*animation-roll)*(1-Math.exp(-6*dt));
    throttle+=(burning*lift-throttle)*(1-Math.exp(-dt*(burning?7:5)));
    view.setFromEuler(turn.set(pitch,yaw,0));
    if(motion)velocity.copy(motion);else velocity.setScalar(0);
    steer(root.quaternion,dt,view,velocity,roll+.018*animation*Math.sin(time*1.3),
      burning||velocity.lengthSq()>4);
    target.setFromEuler(turn.set(0,yaw,0));
    root.quaternion.slerp(target,1-lift);
    root.position.y+=animation*.065*Math.sin(time*2.4);
    root.userData.burn(throttle,time);
  };
  return root;
}

// Mirror the outbound distance law for the approach. Exponential growth
// keeps the first and last few seconds local, even for very long trips.
export function advance(f,dt){
  f.t=Math.min(1,f.t+dt/f.duration);
  const u=2*Math.min(f.t,1-f.t),k=f.curve;
  const denom=Math.expm1(k)-k;
  const fraction=k?(Math.expm1(u*k)-u*k)/denom:u*u;
  f.rate=f.km/f.duration*(k?k*Math.expm1(u*k)/denom:2*u);
  f.halfKm=f.km*.5*fraction;
  f.progress=f.t<.5?fraction*.5:1-fraction*.5;
  f.thrust=u;
}

// One filtered pose shared by Earth flight, deep space and the last metres
// above a landing site. Camera input and physical velocity are never altered.
export function flightMotion(updateWake){
  const pose={position:new T.Vector3(),rotation:new T.Quaternion(),animal:new T.Quaternion(),
    saddle:new T.Vector3(),companion:new T.Vector3(),power:0,brake:0,time:0,bank:0,sway:0};
  // Rockets use +Y for the nose. A mount faces +Z with its saddle on +Y.
  // Convert axes once, then use the same inertial heading for both models.
  const animalAxes=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,Math.PI,0));
  const steer=steering(),hull=new T.Quaternion();
  let speed=0,bank=0,kick=0,previousRate;
  pose.update=(dt,motion,aspect,turn,landing,view,velocity)=>{
    const active=motion&&!landing;
    const rate=active?Math.max(0,motion.rate||0):0;
    const acceleration=dt&&previousRate!=null?(rate-previousRate)*1000/dt:0;
    previousRate=rate;
    const force=active&&motion.thrust>0?enginePower(acceleration):0;
    const amount=reduce?.matches?0:1;
    const pace=Math.min(1,.46*Math.log1p(rate*45)/10+.54*Math.log1p(rate)/23);
    pose.time+=dt;
    // The lead over the filtered speed is signed. Pull the chase rig
    // closer when braking, even if the pilot is holding Boost on a route.
    const change=T.MathUtils.clamp((pace-speed)*7,-1,1);
    const response=1-Math.exp(-dt*4);
    kick+=(Math.max(0,change)-kick)*response;
    pose.brake+=(Math.max(0,-change)-pose.brake)*response;
    const exhaust=force*(1-.72*pose.brake);
    pose.power+=(exhaust-pose.power)*(1-Math.exp(-dt*(exhaust>pose.power?4.8:3.6)));
    speed+=(pace-speed)*(1-Math.exp(-dt*2.8));
    bank+=(T.MathUtils.clamp(turn/Math.max(dt,.008)*.135,-.42,.42)-bank)*(1-Math.exp(-dt*5));
    const t=pose.time;
    pose.sway=amount*Math.sin(1.43*t)*.55;
    pose.bank=amount*(bank+.023*Math.sin(t*1.23));
    const chase=amount*(speed*.09+kick*.065-pose.brake*.072);
    const fit=Math.max(1,Math.sqrt(.88/aspect));
    const depth=76*(1+chase)*fit;
    pose.position.set(-depth*.113*Math.min(aspect,1)+pose.sway*.45,
      -depth*(.12+.026*(aspect<.8))+amount*.3*Math.sin(t*1.9),-depth);
    steer(hull,dt,view,velocity,pose.bank,active&&(motion.thrust>0||motion.free||rate>.002));
    pose.rotation.copy(view).invert().multiply(hull);
    pose.animal.copy(pose.rotation).multiply(animalAxes);
    const range=9.6*(1+chase*.7)*fit;
    pose.saddle.set(0,-1-range*.145+.06*pose.sway,-range);
    pose.companion.set(Math.min(2.4,aspect*3.65),-4.16+.11*pose.sway,-20);
    updateWake(dt,rate,aspect,pose,speed,kick,!landing&&!!amount);
  };
  return pose;
}

export function chaseView(){
  const stage=new T.Scene(),eye=new T.PerspectiveCamera(45,1,.1,1000);
  const sun=new T.DirectionalLight(0xfff4d8,2.25);sun.position.set(-5,8,4);
  const rim=new T.DirectionalLight(0x70caff,1.5);rim.position.set(5,1,-6);
  const fill=new T.HemisphereLight(0xe3f1ff,0x5d83aa,1.05),tint=new T.Color();
  stage.add(sun,rim,fill);
  // Share the highlight between the painted hull and the fur without
  // another mesh or render pass. Ink outlines keep their original colour.
  const towards={value:new T.Vector3()},shine={value:new T.Color()};
  function reflect(shader){
    shader.uniforms.stellarDirection=towards;
    shader.uniforms.stellarLight=shine;
    shader.fragmentShader='uniform vec3 stellarLight,stellarDirection;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float facing=abs(dot(normal,normalize(vViewPosition)));
        float edgeLight=1.-smoothstep(.02,.49,facing);
        float litSide=smoothstep(-.52,.36,dot(normal,stellarDirection));
        outgoingLight+=stellarLight*edgeLight*litSide;
        #include <opaque_fragment>`);
  }
  let prepared=false;
  function draw(renderer,aspect,pose,dt,bear,rider,glow=0,color,toStar){
    // The chase meshes get their final Lambert materials after creation.
    if(!prepared){
      stage.traverse(m=>{
        if(m.material?.isMeshLambertMaterial)m.material.onBeforeCompile=reflect;
      });
      prepared=true;
    }
    tint.set(color??0xffad56);
    shine.value.copy(tint).multiplyScalar(1.14*glow);
    fill.groundColor.setHex(0x5d83aa).lerp(tint,glow);
    fill.color.setHex(0xe3f1ff).lerp(tint,.22*glow);
    fill.intensity=1.05+1.4*glow;
    sun.intensity=2.25-.55*glow;
    rim.color.setHex(0x70caff).lerp(tint,glow);
    rim.intensity=1.5+1.65*glow;
    // The key light follows the star in the chase camera's own frame.
    towards.value.set(5,1,-6).normalize();
    if(toStar&&glow>0)towards.value.lerp(toStar,T.MathUtils.smoothstep(glow,0,.36)).normalize();
    rim.position.copy(towards.value);
    eye.aspect=aspect;eye.updateProjectionMatrix();
    if(bear){
      bear.position.copy(pose.saddle);
      bear.quaternion.copy(pose.animal);
      bear.userData.animate(pose.time,pose.power);
    }
    const clear=renderer.autoClear;
    try{
      renderer.autoClear=false;renderer.clearDepth();
      if(bear)rider(dt,()=>renderer.render(stage,eye));
      else renderer.render(stage,eye);
    }finally{renderer.autoClear=clear;}
  }
  return {stage,draw};
}
