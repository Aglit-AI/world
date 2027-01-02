import {getLook,updateVisible} from '../../../rendering/environment/stage.js';
import {regions,terrainShader} from '../maps/regions.js';
import * as T from 'three';
import {position,sightline,solar,orient} from '../objects/models.js';
import {horizon} from './sky.js';
import {airRetention,flightClearance,rocketLift,flightPitch,descentSpeed} from '../../../pets/travel.js';

const smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp;
// Finish blending before paying for another full city pass. Distances in km.
const districtEnd=.95;
const rad=Math.PI/180, Y=new T.Vector3(0,1,0);

// World space is east/up/south in metres. Astronomy uses equatorial km.
// Keep a floating origin at the rider: the near lens and the catalog lens
// have identical orientation and projection, differing only in depth range.
export function atmosphere(G,earth,observer,pilot,layers=skyLayers()){
  const p=G.player,rotation=new T.Object3D(),origin=new T.Vector3(),up=new T.Vector3();
  const offset=new T.Vector3(),local=new T.Quaternion(),inv=new T.Quaternion();
  const previous=new T.Quaternion(),spin=new T.Quaternion(),center=new T.Vector3();
  const eye=new T.PerspectiveCamera(),arm=new T.Vector3(),lens=new T.Vector3();
  const point=new T.Vector3(),angles=new T.Euler(0,0,0,'YXZ');
  let projected=false,streamAt=0,approaching=false,arrived=false,active=false,height=Infinity,base=0,lat=0,lon=0;
  const framing=new T.Vector3(),attitude=new T.Quaternion();
  let yaw=0,pitch=0,roll=0,dist=0,fov=0,eyeBase=0,focus=0,shoulder=0;
  const R=earth.radius;
  function frame(date){
    center.copy(position(earth,date));orient(rotation,'Earth',date);
  }
  function anchor(a,b){
    lat=a;lon=b;
    inv.copy(horizon(rotation,a,b));
    local.copy(inv).invert();
    base=Math.max(0,G.sys.real?.landElevation?.()||0)/1000;
    if(!Number.isFinite(base))base=0;
  }
  function start(view,date){
    frame(date);
    const site=G.sys.real?.surveyPoint?.()||{lat:0,lon:0};
    anchor(site.lat,site.lon);
    height=flightClearance(G)/1000;
    up.copy(Y).applyQuaternion(local);
    observer.copy(center).addScaledVector(up,R+base+height);
    pilot.state.free=dropped=!!p.ride?.descending;
    pilot.velocity.copy(p.vel).multiplyScalar(.001).applyQuaternion(local);
    origin.copy(center);previous.copy(rotation.quaternion);
    angles.setFromQuaternion(view.quaternion,'YXZ');
    yaw=angles.y;pitch=angles.x;eyeBase=fov=view.fov;
    arm.copy(view.position).sub(p.pos);
    dist=Math.max(1,Math.hypot(arm.x,arm.z)/Math.max(.001,Math.cos(pitch)));
    focus=arm.y+dist*Math.sin(pitch);
    roll=angles.z;shoulder=0;approaching=false;active=true;
  }
  function arrive(view,date){
    frame(date);
    point.subVectors(observer,center).normalize().applyQuaternion(rotation.quaternion.clone().invert());
    const a=Math.asin(clamp(point.y,-1,1))/rad,b=Math.atan2(-point.z,point.x)/rad;
    anchor(a,b);
    base=0; // The old district may be continents away.
    height=observer.distanceTo(center)-R;
    previous.copy(rotation.quaternion);origin.copy(center);
    angles.setFromQuaternion(inv.clone().multiply(view.quaternion),'YXZ');
    yaw=angles.y;pitch=angles.x;eyeBase=fov=view.fov;
    roll=angles.z;shoulder=smooth(Math.log1p(Math.max(0,height)),.22,2.8);
    eyeBase=G.cam.fov||65;
    eye.quaternion.copy(inv).multiply(view.quaternion);
    focus=p.ride?.rocket?15:1.8;dist=p.ride?.rocket?43:7;
    dropped=ballistic=pilot.state.free;active=arrived=approaching=true;
  }
  let lifting=false;
  const riseAxis=new T.Vector3();
  function steer(it,canDescend){
    // The shared input already supplies ground look sensitivity in radians.
    // Crossing into Earth flight must not change the turn rate with the lens.
    if(it.lookX||it.lookY){
      // The incoming horizon can be upside down. Keep right and down
      // relative to the screen as the surface frame levels out.
      const c=Math.cos(roll),s=Math.sin(roll);
      yaw-=c*it.lookX+s*it.lookY;
      pitch=clamp(pitch+s*it.lookX-c*it.lookY,-flightPitch,flightPitch);
    }
    fov=clamp(fov*Math.exp(it.zoom*.07),9,85);
    const steering=Math.hypot(it.moveZ,it.moveX)>.05;
    lifting=rocketLift(p.ride,it,height*1000);
    const rising=lifting||it.jumpHeld;
    if(height<100){
      if(it.drop&&canDescend)dropped=true;
      else if(rising||it.boost||it.moveZ>.05)dropped=false;
      pilot.state.free=!rising&&(dropped||!steering);
    }else{
      if(rising||steering)pilot.state.free=false;
      if(it.drop&&canDescend)pilot.state.free=!pilot.state.free;
      dropped=pilot.state.free;
    }
  }
  const carried=new T.Vector3(),relative=new T.Vector3();
  let ballistic=false,dropped=false;
  function airVelocity(){
    return ballistic&&height<100?relative.copy(pilot.velocity).sub(groundVelocity()):pilot.velocity;
  }
  // In free fall the velocity is inertial relative to Earth's centre.
  // A stationary launch still carries the eastward speed of the ground.
  function groundVelocity(){
    return carried.copy(Y).applyQuaternion(rotation.quaternion)
      .cross(offset.subVectors(observer,center)).multiplyScalar(7.292115e-5);
  }
  function follow(date){
    frame(date);
    // Transport position, momentum and attitude together with the moving
    // Earth. Follow its rotation only inside the planet's neighbourhood.
    const weight=1-smooth(height,20000,90000);
    if(weight&&!ballistic){
      spin.copy(rotation.quaternion).multiply(previous.invert());
      spin.slerp(new T.Quaternion(),1-weight);
      observer.sub(origin).applyQuaternion(spin).add(origin).addScaledVector(offset.subVectors(center,origin),weight);
      pilot.velocity.applyQuaternion(spin);
      local.premultiply(spin).normalize();inv.copy(local).invert();
    }
    if(ballistic&&height<90000)observer.add(offset.subVectors(center,origin));
    if(pilot.state.free!==ballistic){
      ballistic=pilot.state.free;
      if(height<90000)pilot.velocity.addScaledVector(groundVelocity(),ballistic?weight:-weight);
    }
    previous.copy(rotation.quaternion);origin.copy(center);
  }
  function guide(camera,input,dt,date){
    follow(date);
    up.subVectors(observer,center).normalize();
    const it=G.intent;
    if(height<4&&dt>0){
      // Recover the local lens without steering the pilot out of a dive.
      const k=(1-smooth(height,.08,4))*(1-Math.exp(-dt*2.2));
      if(!p.ride?.space)pitch+=(clamp(pitch,-1.2,1.25)-pitch)*k;
      fov+=(G.cam.fov-fov)*k;
    }
    roll*=Math.exp(-dt*.95);
    eye.rotation.set(pitch,yaw,roll,'YXZ');
    camera.quaternion.copy(local).multiply(eye.quaternion).normalize();
    camera.fov=fov;camera.near=clamp(height*.025,.002,.28);camera.updateProjectionMatrix();
    input.set(it.moveX,0,-it.moveZ).applyQuaternion(camera.quaternion);
    // Outside Earth's neighbourhood, Rise uses the same camera frame
    // as interstellar flight. Crossing the solar system cannot steer us.
    if(lifting||it.jumpHeld){
      const far=smooth(height,20000,90000);
      riseAxis.copy(Y).applyQuaternion(camera.quaternion).lerp(up,1-far);
      if(riseAxis.lengthSq()<.00001)riseAxis.copy(up);
      input.add(riseAxis.normalize());
    }
    input.clampLength(0,1).multiplyScalar(it.sprint?1.6:1);
    if(input.lengthSq()<.0004)input.setScalar(0);
    if(ballistic&&height<100){
      // Match local flight. Steer along the horizontal plane in free fall.
      // Drag acts relative to rotating air, while the pilot integrates gravity.
      input.addScaledVector(up,-input.dot(up));
      pilot.velocity.addScaledVector(input,.012*dt);
      input.setScalar(0);
      const wind=groundVelocity();
      pilot.velocity.sub(wind);
      pilot.velocity.multiplyScalar(airRetention((height+base)*1000,pilot.velocity.length()*1000,dt,!!p.ride?.space)).add(wind);
    }
    // Near Earth use actual clearance, independent of map elevation.
    pilot.state.up=up;
    pilot.state.inwardLimit=height<1600?descentSpeed(height*1000)*.001:Infinity;
    input.applyQuaternion(axisQuaternion.copy(camera.quaternion).invert());
  }
  const axisQuaternion=new T.Quaternion();
  // Conservative frustum cone. When even the corners are underground,
  // no celestial catalog needs to stream or draw for this view.
  const forward=new T.Vector3();
  function belowHorizon(camera){
    if(!active||height>4000)return false;
    const r=observer.distanceTo(center);
    const edge=Math.atan(Math.hypot(1,camera.aspect)*Math.tan(camera.fov*rad/2));
    const margin=Math.asin(Math.min(1,R/r))-edge-.04;
    return margin>0&&forward.set(0,0,-1).applyQuaternion(camera.quaternion).dot(up)<-Math.cos(margin);
  }
  function locate(){
    offset.subVectors(observer,center);
    height=offset.length()-R-base;
    if(height<10){
      point.copy(offset).applyQuaternion(axisQuaternion.copy(rotation.quaternion).invert()).normalize();
      const a=Math.asin(clamp(point.y,-1,1))/rad,b=Math.atan2(-point.z,point.x)/rad;
      const horizontal=offset.clone().applyQuaternion(inv);
      if(arrived||Math.hypot(horizontal.x,horizontal.z)>3.5||horizontal.y<0){
        arrived=false;approaching=true;
        G.sys.real?.spaceArrival?.(a,b,yaw+Math.PI,height*1000);
        const old=local.clone();
        const previousBase=base;
        anchor(a,b);
        // Preserve clearance across a change of reference elevation.
        observer.addScaledVector(up,base-previousBase);
        offset.subVectors(observer,center);
        angles.setFromQuaternion(inv.clone().multiply(old).multiply(eye.quaternion),'YXZ');
        yaw=angles.y;pitch=angles.x;roll=angles.z;
        eye.quaternion.setFromEuler(angles);
      }
      if(G.sys.real?.flightPosition){
        G.sys.real.flightPosition(a,b,height*1000);
        projected=true;
      }
      // A vertical launch already has a populated district. Rebuilding its
      // road and scenery batches during ascent competes with first sky draws.
      if(pilot.velocity.dot(up)<-.001||Math.hypot(horizontal.x,horizontal.z)>.045)approaching=true;
      if(approaching&&height<3&&performance.now()>=streamAt){
        G.sys.real?.streamApproach?.();streamAt=performance.now()+120;
      }
    }
    return height;
  }
  function exit(){
    const floor=G.sys.real?.footHeight?.(p.pos.x,p.pos.z)??0;
    p.pos.y=Math.max(0,floor)+Math.max(1,height*1000);
    point.copy(pilot.velocity);
    if(ballistic)point.sub(groundVelocity());
    point.applyQuaternion(inv).multiplyScalar(1000);
    Object.assign(p.vel,{x:point.x,y:point.y,z:point.z});
    if(p.ride?.space)p.ride.descending=dropped;
    G.cam.yaw=yaw+Math.PI;G.cam.pitch=-pitch-(p.ride?.flight ? .245 : 0);
    G.cam.fov=fov;G.sys.player?.resumeFlightCamera?.(dist,focus);
    G.sys.mount?.syncRocket?.();
  }
  function render(renderer,world,view,scene,camera,dt,date,moon,pose,direct,earthMesh){
    // Project the actual mounted actor with the original camera boom.
    // The world origin remains close even when the observer is light years away.
    shoulder+=(smooth(Math.log1p(height),.22,2.8)-shoulder)*(1-Math.exp(-dt*3));
    if(approaching)shoulder=Math.min(shoulder,smooth(height,.18,1.45));
    if(p.ride?.space){
      const adapt=1-Math.exp(-dt*5);
      dist+=((G.cam.dist+(p.ride.rocket?39.4:2.4))-dist)*adapt;
      focus+=((p.ride.rocket?15:1.8)-focus)*adapt;
    }
    const normal=dist*(1+.85*shoulder),lensScale=Math.tan(fov*rad/2);
    // Zoom changes depth only. Scaling the shoulder offsets too pushed
    // the whole vehicle beyond the short edge of a portrait viewport.
    const range=normal*Math.tan(eyeBase*rad/2)/lensScale;
    lens.set(normal*.113*Math.min(1,camera.aspect)*shoulder,.09*normal*shoulder,range)
      .applyQuaternion(eye.quaternion);
    lens.y+=focus;
    eye.aspect=camera.aspect;eye.fov=fov;eye.near=.45;eye.far=6000;eye.updateProjectionMatrix();
    eye.position.copy(p.pos).add(lens);
    const roots=G.sys.mount?.flightRoots?.()||[];
    const mount=roots.find(root=>root?.visible&&root.parent===world);
    if(!p.ride?.rocket&&p.model&&(mount||direct))roots.push(p.model);
    const painted=!!mount||!!(direct&&!p.ride&&p.model?.visible&&p.model.parent===world);
    arm.copy(airVelocity()).applyQuaternion(inv).multiplyScalar(1000);
    G.sys.mount?.syncRocket?.(dt,yaw,pitch,clamp(G.intent.lookX*5,-.45,.45),arm,pose.power);
    const floor=height<districtEnd?(G.sys.real?.footHeight?.(p.pos.x,p.pos.z)??0):0;
    if(height<districtEnd){
      const localEye=point.copy(offset).applyQuaternion(inv);
      if(!projected){eye.position.x+=localEye.x*1000;eye.position.z+=localEye.z*1000;}
      eye.position.y+=height*1000+Math.max(0,floor)-p.pos.y;
      // Preserve the actual World post-processing and camera on the way
      // out. Small props leave with the district, before orbital scales.
      view.position.copy(eye.position);view.quaternion.copy(eye.quaternion);
      view.fov=fov;view.updateProjectionMatrix();
      if(height<=.18){
        layers.globe(earthMesh?.geometry);
        const look=getLook();
        if(look)look.render(dt,updateVisible);else renderer.render(world,view);
        return painted;
      }
      layers.district(renderer,world,view,roots,dt);
      // Retain the streets already visible below us as the district fades.
      if(projected&&pitch<-.12&&height>.33&&height<.95)layers.bake(renderer,world,view,roots,p.pos,floor,
        G.sys.real?.horizon||760,offset,rotation.quaternion,local,height,approaching);
      eye.position.copy(p.pos).add(lens);
    }else layers.release();
    // The close globe is ray projected. A coarse triangle at these
    // distances can span the camera near plane and reveal the sky below.
    if(height<500)layers.globe(earthMesh?.geometry);
    if(height<85&&earthMesh)earthMesh.visible=false;
    // At low altitude every ray in a downward view hits opaque ground.
    // Avoid drawing a second sky and the orbital scene behind that ground.
    if(height<80&&belowHorizon(camera))renderer.clear();
    else renderer.render(scene,camera);
    const eyeOffset=point.copy(lens).multiplyScalar(.001).applyQuaternion(local).add(offset);
    layers.sky(renderer,camera,eyeOffset,rotation.quaternion,height,center,date,moon);
    if(!painted)return false;
    if(mount&&p.ride?.space&&shoulder>0){
      const rocket=p.ride.rocket;
      framing.copy(rocket?pose.position:pose.saddle).multiplyScalar(-Math.tan(Math.PI/8)/lensScale)
        .applyQuaternion(eye.quaternion).add(mount.position);
      eye.position.lerp(framing,shoulder);
      mount.quaternion.slerp(attitude.copy(eye.quaternion).multiply(rocket?pose.rotation:pose.animal),shoulder);
      if(rocket)mount.userData.burn(pose.power,pose.time);
      else if(p.model)p.model.quaternion.copy(mount.quaternion);
    }
    const hidden=[],bg=world.background,clear=renderer.autoClear,shadows=renderer.shadowMap.autoUpdate;
    const automatic=world.matrixWorldAutoUpdate;
    try{
      renderer.shadowMap.autoUpdate=false;
      for(const child of world.children){
        if(!child.visible||child.isLight||roots.includes(child))continue;
        child.visible=false;hidden.push(child);
      }
      world.background=null;
      // The world still contains the whole district. Only update visible
      // actors and lights for the isolated foreground, including their bones.
      if(automatic){updateVisible(world);world.matrixWorldAutoUpdate=false;}
      renderer.autoClear=false;renderer.clearDepth();renderer.render(world,eye);
    }finally{
      for(const o of hidden)o.visible=true;
      world.matrixWorldAutoUpdate=automatic;
      world.background=bg;renderer.autoClear=clear;renderer.shadowMap.autoUpdate=shadows;
    }
    return true;
  }
  return {up,belowHorizon,start,arrive,steer,guide,locate,exit,render,
    stop(){active=ballistic=lifting=false;layers.release();layers.clear();},
    get velocity(){return airVelocity();},
    get elevation(){return (height+base)*1000;},get height(){return height;},get active(){return active;},
    get ground(){return R+base+.002;},dispose:layers.dispose};
}

// Graded district detail and two spherical cloud decks. The view ray
// is common to the ground, atmospheric shells and distant sky.
export function skyLayers(){
  const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const size=new T.Vector2(),rot=new T.Quaternion();
  const viewer=new T.Vector3(),sun={id:'Sun',radius:solar.Sun};
  const dem=regions(),matrix=new T.Matrix4(),direction=new T.Vector3();
  const districtCenter=new T.Vector3(),basis=new T.Quaternion();
  let tile,groundRadius=0;
  const u={...dem.uniforms,dir:{value:new T.Matrix3()},at:{value:new T.Vector3()},span:{value:new T.Vector2()},
    town:{value:null},east:{value:new T.Vector3()},south:{value:new T.Vector3()},
    district:{value:new T.Vector4()},detail:{value:0},
    moon:{value:new T.Vector4()},sunRay:{value:new T.Vector4()},
    h:{value:0},terrain:{value:null},day:{value:new T.Vector3()},skyDepth:{value:-1},
    globalMap:{value:null},hasMap:{value:false}};
  function globe(geometry){
    const pigment=geometry?.attributes?.color;
    if(u.hasMap.value||!pigment||!geometry.userData.heights)return;
    // Reuse the orbital mesh's generated colours in geographical order.
    // No second download, no gaps while finer elevation tiles are streaming.
    const w=geometry.parameters.widthSegments,h=geometry.parameters.heightSegments+1;
    const pixels=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const k=(y*w+x)*4,i=y*(w+1)+x;
      for(let c=0;c<3;c++)pixels[k+c]=Math.round(255*clamp(pigment.array[i*3+c],0,1));
      pixels[k+3]=255;
    }
    const texture=new T.DataTexture(pixels,w,h);
    texture.wrapS=T.RepeatWrapping;texture.magFilter=texture.minFilter=T.LinearFilter;
    texture.needsUpdate=true;u.globalMap.value=texture;u.hasMap.value=true;
  }
  const mat=new T.ShaderMaterial({uniforms:u,depthTest:true,depthWrite:false,transparent:true,
    vertexShader:`uniform float skyDepth;varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,skyDepth,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform mat3 dir;
    uniform vec3 at;
    uniform vec2 span;uniform vec3 day;
    uniform float h;
    uniform vec3 east,south;
    uniform vec4 district,moon,sunRay;
    uniform float detail;
    uniform sampler2D terrain,town,globalMap;
    uniform bool hasMap;
    ${terrainShader}
    // Three-dimensional value noise on each spherical shell. A planar
    // projection collapses to parallel stripes at grazing latitudes.
    vec4 corners(vec3 p){
      // Adjacent cells must agree exactly at a shared lattice vertex,
      // including at the largest octave. Use integer offsets before mixing.
      vec4 index=dot(p,vec3(1.,157.,113.))+vec4(0.,1.,157.,158.);
      vec4 q=fract(mod(index,65521.)*.1031);
      q*=q+33.33;
      return fract(q*(q+17.17));
    }
    float noise(vec3 p){
      vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 h=mix(corners(a),corners(a+vec3(0,0,1)),f.z);
      vec2 y=mix(h.xz,h.yw,f.x);
      return mix(y.x,y.y,f.y);
    }
    float disk(vec3 d,vec4 body,float aa){
      return 1.-smoothstep(body.w-aa,body.w+aa,length(d-body.xyz));
    }
    void main(){
      vec3 d=normalize(dir*vec3((v*2.-1.)*span,-1.));
      float b=dot(d,at),r=length(at),cosine=b/r;
      // The centre of a close downward view already contains the full
      // district colour. Skip relief and clouds where their weight is zero.
      if(h<=.38&&cosine<=-.32&&h*sqrt(max(0.,1.-cosine*cosine))<=-.32*cosine){
        gl_FragColor=vec4(texture2D(terrain,v).rgb,1.);
        return;
      }
      float land=b*b-max(0.,r-6371.)*(r+6371.);
      float stop=b<0.&&land>=0.?-b-sqrt(land):1.e9;
      float haze=exp(-max(h,0.)*.064);
      float light=dot(at/r,day);
      float daylit=smoothstep(-.16,.13,light);
      float horizon=1.-smoothstep(.014,.32,abs(cosine));
      vec3 sky=mix(vec3(.18,.49,.88),vec3(.79,.89,.97),exp(-abs(cosine)*4.));
      sky=mix(vec3(.012,.021,.066)+horizon*vec3(.036,.049,.085),sky,daylit);
      sky+=vec3(.46,.13,.047)*horizon*(1.-smoothstep(0.,.18,abs(light)));
      float aa=max(.00001,.6*length(fwidth(d)));
      float a=haze*(stop<1.e8?mix(.12,.96,horizon):mix(.18+.55*horizon,.995,daylit));
      // Scattering transmits the very same lit discs as in orbit. Keep
      // clouds in front and never punch through the solid Earth.
      if(stop>1.e8&&h<100.){
        float transmission=max(disk(d,moon,aa)*mix(.98,.66,daylit),disk(d,sunRay,aa));
        a*=1.-transmission;
      }
      vec3 col=sky*a;
      if(stop<3000.||h<300.&&stop<1.e8){
        vec3 p=normalize(at+stop*d);
        vec4 paint=terrainColor(p,stop);
        float sun=.16+.84*smoothstep(-.18,.45,dot(p,day));
        vec2 uv=vec2(atan(-p.z,p.x)/6.2831853,.0-asin(clamp(p.y,-1.,1.))/3.14159265)+.5;
        vec3 coarse=hasMap?texture2D(globalMap,uv).rgb:vec3(.035,.16,.35);
        float cover=1.-smoothstep(95.,300.,h);
        float value=paint.a*smoothstep(.015,.25,-cosine);
        vec3 surface=mix(coarse,paint.rgb,value);
        float opacity=max(cover,value);
        col+=surface*sun*opacity*(1.-a);a+=opacity*(1.-a);
      }
      if(detail>0.&&cosine<-.04){
        vec3 q=district.xyz-d*district.w/cosine;
        vec2 cell=vec2(dot(q,east),-dot(q,south))*detail;
        float w=(1.-smoothstep(.09,.74,length(cell)))*(1.-smoothstep(.8,7.,h));
        if(w>0.){
          vec2 uv=.5+.5*cell;
          vec4 block=texture2D(town,uv);
          // Keep streets and roofs, but inherit the low frequencies from
          // regional relief. A separate lighting grade must not reveal a tile.
          vec3 average=textureLod(town,uv,5.).rgb;
          vec3 contrast=clamp((block.rgb+.018)/(average+.018),.35,1.85);
          vec3 base=col/max(.15,a);
          float match=smoothstep(.35,1.45,h)*smoothstep(.08,.8,a);
          vec3 pigment=mix(block.rgb,base*contrast,match);
          w*=block.a;
          col=mix(col,pigment,w);a=mix(a,1.,w);
        }
      }
      for(int i=0;i<2;i++){
        float alt=i==0?7.6:2.1;
        float k=6371.+alt;
        float disc=b*b-(r-k)*(r+k);
        if(disc<=0.)continue;
        float t=-b+(r<k?1.:-1.)*sqrt(disc);
        if(t<0.||t>stop||t>1800.)continue;
        vec3 p=at+t*d;
        float frequency=i==0?.09:.29;
        vec3 q=p*frequency;
        float n=.53*noise(q)+.28*noise(q*2.13)+.13*noise(q*5.)+.06*noise(q*13.);
        // Keep the larger cloud systems and retire sub-pixel wisps.
        float footprint=t*frequency*aa/max(.12,sqrt(disc)/k);
        float banks=noise(q*.032)+.38*noise(q*.009);
        float fine=1.-smoothstep(.08,1.4,footprint);
        float w=smoothstep(.48,.69,n*fine+(.44+.14*noise(q*.15))*(1.-fine));
        w*=smoothstep(.39,.75,banks)*(1.-smoothstep(180.,780.,t))*(i==0?.63:.9);
        w*=smoothstep(0.,.28,abs(r-k))*smoothstep(.18,1.3,h);
        w*=1.-smoothstep(24.,460.,h);
        vec3 cloud=mix(vec3(.56,.69,.87),vec3(1.,.975,.9),smoothstep(.45,.71,n));
        cloud*=.14+.86*smoothstep(-.22,.32,dot(normalize(p),day));
        col=mix(col,cloud,w);a=mix(a,1.,w);
      }
      if(h<${districtEnd}){
        // The World composite is already graded and sRGB encoded.
        vec3 local=pow(texture2D(terrain,v).rgb,vec3(2.2));
        float skyMix=smoothstep(.19,.84,h);
        float horizontal=h*sqrt(max(0.,1.-cosine*cosine))/max(.01,-cosine);
        float groundMix=max(smoothstep(.38,${districtEnd},h),smoothstep(.32,1.05,horizontal)*smoothstep(.18,.62,h));
        float localWeight=1.-mix(skyMix,groundMix,smoothstep(.02,.32,-cosine));
        col=mix(col,local,localWeight);a=mix(a,1.,localWeight);
      }
      gl_FragColor=vec4(col/max(a,.00001),a);
      #include <colorspace_fragment>
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);screen.add(quad);
  // Reproject the existing, actor-free district frame into a small ground
  // tile. This avoids drawing the whole city and its shadows a second time.
  const groundPass=new T.Scene();
  const capture={sourceFrame:{value:null},clipFromGround:{value:new T.Matrix4()},radius:{value:0}};
  const reproject=new T.ShaderMaterial({uniforms:capture,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 ground;
      void main(){ground=position.xy;gl_Position=vec4(ground,0.,1.);}`,
    fragmentShader:`varying vec2 ground;
      uniform mat4 clipFromGround;uniform sampler2D sourceFrame;uniform float radius;
      void main(){
        vec4 p=clipFromGround*vec4(ground.x*radius,0.,-ground.y*radius,1.);
        vec2 uv=p.xy/max(p.w,.0001);
        float fade=(1.-smoothstep(.38,1.,abs(uv.x)))*(1.-smoothstep(.38,1.,abs(uv.y)));
        vec3 rgb=texture2D(sourceFrame,.5+.5*clamp(uv,-1.,1.)).rgb;
        gl_FragColor=vec4(pow(rgb,vec3(2.2)),p.w>0.?fade:0.);
      }`});
  groundPass.add(new T.Mesh(quad.geometry,reproject));
  let target;
  const zero=new T.Vector2();
  function district(renderer,world,eye,roots,dt){
    renderer.getDrawingBufferSize(size);
    const look=getLook();
    // The graded pass already produces display RGB. Send it straight to
    // the blend texture instead of copying the canvas back every frame.
    if(!target||!!target.isWebGLRenderTarget!==!!look||
       u.terrain.value.image.width!==size.x||u.terrain.value.image.height!==size.y){
      release();
      target=look?new T.WebGLRenderTarget(size.x,size.y,{depthBuffer:false}):new T.FramebufferTexture(size.x,size.y);
      u.terrain.value=target.texture||target;
    }
    const visible=roots.filter(o=>o.visible);
    try{
      for(const o of visible)o.visible=false;
      if(look)look.render(dt,updateVisible,target);
      else{
        renderer.render(world,eye);
        renderer.copyFramebufferToTexture(zero,target);
      }
    }finally{for(const o of visible)o.visible=true;}
  }
  // Loading the orbital relief can take us straight past the normal
  // transition altitude. Prepare while World still owns physics and draw.
  async function prepare(G,signal){
    const {renderer,scene:world,camera}=G.three;
    if(!renderer?.compileAsync||!world||!camera)return;
    const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const roots=G.sys.mount?.flightRoots?.()||[];
    if(!G.player.ride?.rocket&&G.player.model)roots.push(G.player.model);
    for(const actor of roots){
      await nextFrame();if(signal?.aborted)return;
      if(actor.parent!==world)continue;
      // Match the lighting of the isolated foreground pass exactly.
      const hidden=[];
      let ready;
      try{
        for(const child of world.children){
          if(!child.visible||child.isLight||roots.includes(child))continue;
          child.visible=false;hidden.push(child);
        }
        ready=renderer.compileAsync(actor,camera,world);
      }finally{for(const child of hidden)child.visible=true;}
      await ready;
    }
    await nextFrame();if(signal?.aborted)return;
    await getLook()?.prepareCapture?.();
    await nextFrame();if(signal?.aborted)return;
    await renderer.compileAsync(screen,lens);
    await nextFrame();if(signal?.aborted)return;
    await renderer.compileAsync(groundPass,lens);
  }
  function dropTile(){
    tile?.dispose();tile=null;u.town.value=null;u.detail.value=0;
  }
  function bake(renderer,world,view,roots,pos,floor,radius,offset,orientation,local,height,approach){
    if(tile||!target)return;
    tile=new T.WebGLRenderTarget(384,384,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    capture.sourceFrame.value=u.terrain.value;
    capture.radius.value=radius;
    capture.clipFromGround.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
      .multiply(matrix.makeTranslation(pos.x,Math.max(0,floor),pos.z));
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(tile);
      if(approach)for(const actor of roots){
        if(actor.parent===world)renderer.compileAsync?.(actor,view,world).catch(()=>{});
      }
      renderer.render(groundPass,lens);
    }finally{
      renderer.setRenderTarget(previous);
      capture.sourceFrame.value=null;
    }
    rot.copy(orientation).invert();
    basis.copy(rot).multiply(local);
    districtCenter.copy(offset).applyQuaternion(rot);
    u.east.value.set(1,0,0).applyQuaternion(basis);
    u.south.value.set(0,0,1).applyQuaternion(basis);
    groundRadius=offset.length()-height;u.town.value=tile.texture;u.detail.value=1000/radius;
  }
  function sky(renderer,camera,offset,orientation,height,center,date,moon){
    if(height>13||height<.15)dropTile();
    if(height>2800){dem.dispose();return;}
    const slope=Math.tan(camera.fov*rad/2);
    u.span.value.set(camera.aspect*slope,slope);
    u.at.value.copy(offset).applyQuaternion(rot.copy(orientation).invert());
    dem.update(u.at.value,height);
    u.day.value.copy(center).normalize().negate().applyQuaternion(rot);
    if(height<100){
      viewer.addVectors(center,offset);
      direction.copy(sightline(moon,date,viewer)).sub(viewer).applyQuaternion(rot);
      const r=direction.length();
      u.moon.value.set(direction.x/r,direction.y/r,direction.z/r,moon.radius/r);
      direction.copy(sightline(sun,date,viewer)).sub(viewer).applyQuaternion(rot);
      const d=direction.length();
      u.sunRay.value.set(direction.x/d,direction.y/d,direction.z/d,solar.Sun/d);
    }
    if(tile){
      direction.subVectors(u.at.value,districtCenter);
      u.district.value.set(direction.x,direction.y,direction.z,offset.length()-groundRadius);
    }
    u.dir.value.setFromMatrix4(matrix.makeRotationFromQuaternion(rot.multiply(camera.quaternion)));
    u.h.value=height;
    // At station altitude the pilot places near spacecraft at depth 5,
    // ahead of the much larger globe. Keep their pixels in the same
    // depth buffer when compositing Earth, without a second station draw.
    const clip=camera.projectionMatrix.elements;
    u.skyDepth.value=height>=300?-clip[10]+clip[14]/8:-1;
    const clear=renderer.autoClear;
    try{renderer.autoClear=false;renderer.render(screen,lens);}finally{renderer.autoClear=clear;}
  }
  function release(){target?.dispose();target=null;u.terrain.value=null;}
  function clear(){
    dropTile();dem.dispose();
    u.globalMap.value?.dispose();u.globalMap.value=null;u.hasMap.value=false;
  }
  return {prepare,district,bake,sky,globe,release,clear,dispose(){release();clear();reproject.dispose();mat.dispose();quad.geometry.dispose();}};
}
