import {diveMinimum} from '../inlandWater.js';
import {G} from '../../core.js';
import {seabedWindow} from './seabed.js';
import {outcrops} from '../../worlds/ocean/seafloor/outcrops.js';
import {swell,waveGLSL} from '../../worlds/ocean/water/swell.js';
import {scatterGLSL} from '../../worlds/ocean/water/sunlight.js';
import {bubbleTrail} from '../../worlds/ocean/water/bubbles.js';
import {habitats} from '../../worlds/ocean/life/habitats.js';
import {shoalSculpt} from '../../worlds/ocean/life/shoalSculpt.js';
import {surfaceView,swimmer} from '../../worlds/ocean/water/surface.js';
import {submarine,companion} from '../../worlds/ocean/navigation/craft.js';


// One coloured mesh per species. Ring sections run from the tail to the nose.
function shoal(T,{species,color,family},count,clock){
  const vertices=[],colors=[],rgb=new T.Color();
  shoalSculpt(species,family,Number.parseInt(color.slice(1),16),(a,b,c,tint)=>{
    rgb.setHex(tint);
    vertices.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b);
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),count);
  // Bend only the tail and rear body. The phase varies without a skeleton per fish.
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.swimTime=clock;
    shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float rear = 1.0 - smoothstep(-0.52,0.18,position.x);
      transformed.z += rear*rear*0.115*sin(swimTime*8.0 + position.x*5.0 + instanceMatrix[0][0]*23.0);
    `);
  };
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return mesh;
}

export function ocean(T,{depth,schools},site,mobile=false){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.04,3800);
  const dz=111195/240,dx=dz*Math.cos(site.loc[0]*Math.PI/180);
  const reef=['reef','raja'].includes(site.dive),start=site.dive==='reef'?2:4;
  const clamp=T.MathUtils.clamp;
  const stride=Math.sqrt(depth.length),scaleGrid=(stride-1)/8;
  function bottom(x,z){
    if(site.inland)return site.inland.depth(x,z);
    const u=clamp(x/dx+4,0,7.99999)*scaleGrid,v=clamp(z/dz+4,0,7.99999)*scaleGrid;
    const i=Math.floor(u)+stride*Math.floor(v),f=u%1;
    return T.MathUtils.lerp(T.MathUtils.lerp(depth[i],depth[i+1],f),
      T.MathUtils.lerp(depth[i+stride],depth[i+stride+1],f),v%1);
  }
  const {floor,center:centerBed,depth:bedHeight}=seabedWindow(T,site,bottom,reef);
  // Repeat one small ripple texture in metres. No image requests or per-frame painting.
  const grains=new Uint8Array(128*128*4);
  for(let i=0;i<128*128;i++){
    const u=(i%128)*Math.PI/64,v=Math.floor(i/128)*Math.PI/64;
    const ripple=Math.sin(12*v+1.7*Math.sin(2*u)+.5*Math.cos(5*u+v));
    const patches=Math.sin(2*u+1.5*Math.sin(v))+Math.cos(3*v-Math.sin(u));
    const light=186+9*ripple+20*Math.sin(i*17)+15*patches+10*Math.cos(6*u+5*v);
    grains.fill(Math.min(255,light),4*i,4*i+3);grains[4*i+3]=255;
  }
  const sand=new T.DataTexture(grains,128,128);
  sand.wrapS=sand.wrapT=T.RepeatWrapping;
  sand.generateMipmaps=true;sand.minFilter=T.LinearMipmapLinearFilter;sand.magFilter=T.LinearFilter;sand.needsUpdate=true;
  const seabed=new T.Mesh(floor,new T.MeshLambertMaterial({vertexColors:true,map:sand}));
  // Shallow moving light fades out before deep water. Reuse the sand pass.
  seabed.material.onBeforeCompile=shader=>{
    shader.uniforms.surfaceTime=waterClock;
    shader.vertexShader='varying vec3 bedPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bedPoint=position;');
    shader.fragmentShader='uniform float surfaceTime; varying vec3 bedPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      if(bedPoint.y > -45.){
        vec2 p=bedPoint.xz*2.4;
        float t=surfaceTime*.54;
        float net=sin(p.x+.7*sin(p.y+t)+t)+cos(p.y+.8*cos(p.x-t)-.56*t);
        float glint=1.-smoothstep(.0,.26,abs(net));
        diffuseColor.rgb*=1.+(.47*glint-.06)*(1.-smoothstep(6.,45.,-bedPoint.y));
      }
    `);
  };
  seabed.visible=false;scene.add(seabed);
  // Preserve the chart profile without invented marine outcrops.
  const rocks=site.fresh?Object.assign(()=>{},{top:()=>-Infinity,blocked:()=>false}):
    outcrops(T,scene,bedHeight,site,mobile);
  scene.add(new T.HemisphereLight(0xc8ffff,0x5c92b3,1.7));
  const sun=new T.DirectionalLight(0xfff6db,2);sun.position.set(-2,5,3);scene.add(sun);
  // A local grid follows the camera, with wave phase fixed in world metres.
  const segments=mobile?32:56;
  const surface=new T.PlaneGeometry(200,200,segments,segments);
  surface.rotateX(Math.PI/2);
  const waterClock={value:0};
  const bubbles=bubbleTrail(T,scene,mobile);
  const waterColor={value:new T.Color()};
  const underside=new T.Mesh(surface,new T.ShaderMaterial({
    uniforms:{clock:waterClock,waterColor},
    vertexShader:waveGLSL+`uniform float clock; varying vec3 ray;
      void main(){
        vec3 p=position;
        p.xz+=cameraPosition.xz;
        p.y=swellY(p.xz,clock);
        ray=p-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:scatterGLSL+`uniform float clock; varying vec3 ray;
      void main(){
        vec3 dir=normalize(ray);
        vec2 p=(cameraPosition.xz+ray.xz)*1.4;
        float a=sin(p.x+sin(p.y*1.5+clock)+clock*.6);
        float b=sin(p.y+sin(p.x*.78-clock*.7)-clock*.5);
        float crest=pow(max(0.,a*b),4.);
        float sun=pow(max(dot(dir,normalize(vec3(-.4,1.,.6))),0.),12.);
        float glow=exp(-length(ray)*.042)*(1.-smoothstep(35.,90.,-cameraPosition.y));
        vec3 light=vec3(.16,.63,.74)+vec3(.43,.35,.24)*(crest+sun);
        float edge=smoothstep(55.,94.,length(ray.xz));
        gl_FragColor=vec4(mix(waterLight(dir),light,glow*(1.-edge)),1.);
      }`
  }));
  underside.frustumCulled=false;
  // Give every view ray the same water scattering, even when no bottom
  // geometry is in range. The shell never follows the geographic horizon.
  const volume=new T.Mesh(new T.SphereGeometry(100,24,12),
    new T.ShaderMaterial({
      uniforms:{waterColor},side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:scatterGLSL+`varying vec3 ray;
        void main(){gl_FragColor=vec4(waterLight(normalize(ray)),1.);}`
    }));
  volume.renderOrder=-2;
  scene.add(underside,volume);
  const horizon=surfaceView(T,scene);
  horizon.sea.visible=false;
  const blue=new T.Color(site.dive==='kelp'?'#17635d':site.dive==='keys'?'#168d96':reef?'#138e9a':site.dive==='kona'?'#09508b':'#176779');
  const deep=new T.Color('#031627');
  scene.background=blue.clone();scene.fog=new T.FogExp2(blue,0.063);
  const clock={value:0};
  const habitat=site.fresh?{clear(){},update(){},pick(){},driftAt:()=>0,ready:()=>[]}:
    habitats(T,scene,site,bedHeight,clock,mobile,rocks);
  function entryDepth(floor){
    if(site.continuous)return 0;
    if(site.dive==='ross')return 1200;
    if(site.dive==='davidson')return Math.min(850,floor-clearance);
    if(site.dive==='epr')return floor-clearance;
    return Math.min(8,floor*.55,floor-clearance);
  }
  // Snow and local plankton share one point batch. The second range stays
  // out of the draw until a regional depth envelope supports it.
  const snow=mobile?390:900,patches=mobile?96:192;
  const specks=new T.BufferGeometry(),xyz=[],kinds=[];
  for(let i=0;i<snow+patches;i++){
    const patch=i>=snow;
    kinds.push(patch?(i-snow)%4+1:0);
    for(let j=0;j<3;j++){
      const n=Math.sin(i*137+j*37)*25473;
      const spread=patch?Math.sin(Math.floor((i-snow)/8)*73+j*5.8)*3.6:0;
      xyz.push(spread+(patch?1.15:24)*(n-Math.floor(n)-.5));
    }
  }
  specks.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  specks.setAttribute('kind',new T.Float32BufferAttribute(kinds,1));
  const plankton=new T.Points(specks,new T.PointsMaterial({color:0xcbfffe,size:.024,transparent:true,opacity:.45,depthWrite:false}));
  plankton.frustumCulled=false;
  const driftCenter=new T.Vector3(),mixLife=new T.Vector4(0,0,0,0);
  plankton.material.onBeforeCompile=shader=>{
    shader.uniforms.driftTime=clock;
    shader.uniforms.driftCenter={value:driftCenter};
    shader.uniforms.life={value:mixLife};
    shader.vertexShader=`uniform float driftTime; uniform vec3 driftCenter;
      uniform vec4 life; attribute float kind; varying vec4 mote;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      float seed=fract(position.x*27.13+position.z*3.71);
      float phase=seed*6.28+driftTime*.34;
      bool living=kind>.5;
      // Mix finer suspended particles with nearer, slowly tumbling flakes.
      float extent=living?5.:mix(6.,13.,seed);
      vec3 offset=vec3(driftTime*.105+.36*sin(phase),-driftTime*(.025+.065*seed),.25*cos(phase));
      float strength=.77+.38*sin(phase*2.3+position.y);
      vec3 pigment=vec3(1.);
      if(living){
        strength=kind<1.5?life.x:kind<2.5?life.y:kind<3.5?life.z:life.w;
        pigment=kind<1.5?vec3(1.6,1.1,.72):kind<2.5?vec3(1.3,.92,1.2):kind<3.5?vec3(1.,1.25,.47):vec3(.72,1.2,1.3);
        offset=vec3(.096*driftTime+.12*sin(phase),.13*cos(phase),.055*driftTime);
        if(kind<1.5)offset.y+=.065*pow(max(0.,sin(phase*5.)),6.);
      }
      vec3 center=living?driftCenter:cameraPosition;
      vec3 local=mod(position+offset-center+extent,2.*extent)-extent;
      vec3 transformed=local+center;
      strength*=smoothstep(.24,1.25,length(transformed-cameraPosition))*smoothstep(.05,.4,-transformed.y);
      mote=vec4(pigment,strength*(1.-smoothstep(.72,1.,length(local)/extent)));
    `).replace('gl_PointSize = size;', 'gl_PointSize=size*(.82+seed)*(living?.55:1.);');
    shader.fragmentShader='varying vec4 mote;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      diffuseColor*=mote;
      diffuseColor.a*=1.-smoothstep(.28,.51,length(gl_PointCoord-.5));
    `);
  };
  scene.add(plankton);
  const groups=new Map();
  const order=schools.map((_,i)=>i);
  // Keep offshore candidates behind observed schools. A shallow record
  // must not suppress all other depth bands throughout the dive.
  const observed=schools.length;
  function addRoaming(rows){
    if(!rows.length)return;
    const start=(site.seed>>>0)%rows.length;
    const known=new Set(schools.map(s=>s.id));
    for(let i=0;i<rows.length;i++){
      const s=rows[(start+i)%rows.length];
      if(known.has(s.id))continue;
      known.add(s.id);
      order.push(schools.length);
      schools.push(s);
    }
  }
  const rotation=(site.seed||0)%628/100;
  let cycle=55;
  function drop(j){
    const mesh=groups.get(j);
    if(!mesh)return;
    scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();groups.delete(j);
  }
  const fish=new T.Object3D();
  camera.rotation.order='YXZ';
  let sub,cat;
  const pets=new Map();
  const lamp=new T.SpotLight(0xc8faff,35,23,.79,.86,1.5);
  scene.add(lamp,lamp.target);
  function companions(choice){
    if(site.fresh)return;
    if(choice==='auto')choice=site.dive==='ross'?'none':reef||site.dive==='keys'?'turtle':'dolphin';
    for(const kind of ['turtle','dolphin']){
      const enabled=choice===kind||choice==='both';
      if(enabled&&!pets.has(kind)){
        const pet=companion(T,kind);
        pets.set(kind,pet);scene.add(pet.body);
      }
      if(pets.has(kind))pets.get(kind).enabled=enabled;
    }
  }
  let x=0,z=0,y=0,yaw=0,pitch=0,time=0,pilot=false,thrust=0,strafe=0,lift=0;
  let mode='dive',hero=null,height=0;
  const minDepth=diveMinimum,clearance=2.55,footOffset=1;
  let walking=false,footDepthMix=0;
  // Positive-down support depth. Resolve the same triangles and nearby rock
  // proxies used by the benthic residents, never the coarser chart surface.
  function support(px,pz){
    return Math.min(bedHeight(px,pz),-rocks.top(px,pz));
  }
  // The shared controller owns yaw, pitch and zoom. Shorten the boom for
  // clearance along that same bearing, without steering toward a second pivot.
  const boom=new T.Vector3();
  function cameraFloor(t){
    return -support(x+boom.x*t,z+boom.z*t)+.3;
  }
  function followCamera(follow){
    const pod=follow.sub;
    const pivot=-y+(pod ? .32 : .18);
    const range=follow.dist+(pod ? 2.4+Math.max(0,1-camera.aspect)*3 : 0);
    // Keep the submarine's chase framing, including room for its propellers.
    const offset=pod?Math.min(2.8*camera.aspect,.29*range*camera.aspect,4.6):0;
    camera.rotation.set(pitch,yaw,0,'YXZ');
    boom.set(offset,pod?range*.14:0,range).applyQuaternion(camera.quaternion);
    const min=Math.min(1,(pod ? 2.55 : .6)/range);
    let t=boom.y>0?clamp((-.25-pivot)/boom.y,min,1):1;
    let floor=cameraFloor(t);
    if(pivot+boom.y*t<floor){
      // Only pay for extra bottom samples when the full boom is obstructed.
      let low=min,high=t;
      for(let i=0;i<5;i++){
        const mid=(low+high)/2;
        if(pivot+boom.y*mid<cameraFloor(mid))high=mid;
        else low=mid;
      }
      t=low;floor=cameraFloor(t);
    }
    camera.position.set(x,pivot,z).addScaledVector(boom,t);
    camera.position.y=clamp(camera.position.y,floor,-.25);
  }
  const airborne=new T.FogExp2(horizon.sky,.0026),waterFog=scene.fog;
  function switchMode(next){
    mode=next;walking=false;
    const wet=mode==='dive';
    if(wet)y=entryDepth(bottom(x,z));
    else{
      habitat.clear();
      if(sub){
        scene.remove(sub.body);
        sub.body.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
        sub=null;
      }
    }
    height=next==='fly'?2:0;
    lift=strafe=thrust=0;pitch=-.06;pilot=false;
    horizon.sea.visible=!wet;
    lamp.visible=underside.visible=plankton.visible=wet;
    scene.fog=wet?waterFog:airborne;
  }
  function jump(u,v){
    const destX=clamp(u,-3.8,3.8)*dx,destZ=clamp(v,-3.8,3.8)*dz;
    const floor=bottom(destX,destZ);
    if(floor<minDepth)return false;
    x=destX;z=destZ;walking=false;
    y=entryDepth(floor);yaw=0;pitch=pilot?.14:-.06;time=thrust=strafe=lift=0;
    return true;
  }
  jump(4-start,start-4);
  function tick(dt,forward,side,down,follow){
    time+=dt;waterClock.value=clock.value=time;
    const k=1-Math.exp(-3*dt),scale=1/Math.max(1,Math.hypot(forward,side));
    const flying=mode==='fly',maxSpeed=flying?20:mode==='swim'?1.8:2.3;
    thrust+=(forward*scale*maxSpeed-thrust)*k;
    strafe+=(side*scale*(flying?12:1.3)-strafe)*k;
    lift+=(down*1.6-lift)*(follow?1-Math.exp(-(follow.sub?20:13)*dt):k);
    if(follow){
      yaw=follow.yaw-Math.PI;pitch=-follow.pitch;
      x=follow.x;z=follow.z;
    }
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const nx=clamp(x+dt*(strafe*cos-thrust*sin),-3.8*dx,3.8*dx);
    const nz=clamp(z-dt*(thrust*cos+strafe*sin),-3.8*dz,3.8*dz);
    if(!follow&&bottom(nx,nz)>=minDepth){x=nx;z=nz}
    // Surveyed walls can be close even above a deep canyon. Centre the
    // window on approach and avoid mesh updates in the open water column.
    seabed.visible=mode==='dive'&&!site.unmapped&&(walking||bottom(x,z)-y<70||
      bottom(x+36,z)-y<60||bottom(x-36,z)-y<60||bottom(x,z+36)-y<60||bottom(x,z-36)-y<60);
    if(seabed.visible)centerBed(x,z);
    const d=bedHeight(x,z);
    rocks(x,z,mode==='dive'&&!site.unmapped?Math.abs(d-y):Infinity);
    const onFoot=follow&&!follow.sub&&!follow.cat&&mode==='dive'&&!site.unmapped;
    const limit=Math.max(0,onFoot?support(x,z)-footOffset:d-clearance);
    // Once planted, follow both uphill and downhill. Only an explicit rise
    // releases the feet, so looking around never pushes the player off a ledge.
    const planted=walking;
    walking=!!onFoot&&!follow.rise&&(planted||y+lift*dt>=limit-.015);
    if(walking){
      y=limit;lift=0;
    }else{
      y=clamp(y+lift*dt,follow?0:1.55,limit);
      if(y===limit&&lift>0)lift=0;
    }
    // Ease the chart reference from the swimming centre to the soles over
    // the last two metres. Both the camera and swim physics keep their anchor.
    footDepthMix=onFoot?clamp(1-(limit-y)/2,0,1):0;
    if(mode==='dive'&&!sub&&(!follow||follow.sub)){sub=submarine(T);scene.add(sub.body)}
    if(follow?.cat&&(!cat||cat.style!==G.world?.outfits?.dolphin_cat)){
      cat?.dispose();cat=site.dolphinCat(G.world?.outfits?.dolphin_cat);scene.add(cat.body);
    }
    if(cat){
      cat.body.visible=!!follow?.cat;
      if(cat.body.visible){
        cat.body.position.set(x,-y,z);
        cat.body.rotation.y=follow.heading+Math.PI;
        cat.follow(dt,follow.speed);
      }
    }
    if(sub)sub.body.visible=mode==='dive'&&!pilot&&(!follow||follow.sub);
    if(sub?.body.visible){
      sub.body.position.set(x,-y,z);
      sub.body.rotation.set(clamp(-lift*.038,-.68,.68),yaw,-strafe*.04,'YXZ');
      sub.spin(dt,1.5+Math.abs(follow?.speed??thrust)*9);
    }
    // Keep the lamp above rising terrain and spread the pool over the slope.
    const lx=x-.7*sin,lz=z-.7*cos;
    lamp.position.set(lx,Math.max(-y+.55,1.1-support(lx,lz)),lz);
    const tx=x-6*sin,tz=z-6*cos;
    lamp.target.position.set(tx,Math.max(-y-3.4,-support(tx,tz)),tz);
    lamp.intensity=10+Math.min(29,y*.32);
    const pace=Math.min(1,Math.hypot(thrust,strafe)/maxSpeed);
    if(mode!=='dive'){
      if(flying)height=clamp(height+dt*(down?-down*9:Math.sin(pitch)*thrust),1.8,120);
      const up=flying?height:swell(x,z,time)-.95,back=flying?6:3.65;
      horizon.update(x,z,time,pace);
      hero?.update(mode,x,up,z,yaw,time,dt,pace);
      camera.position.set(x+sin*back,Math.max(.54,up+2.6-Math.sin(pitch)*back),z+cos*back);
      camera.lookAt(x-.85*sin,up+1.07,z-.85*cos);
    }else if(follow&&(!pilot||!follow.sub)){
      followCamera(follow);
    }else if(pilot){
      camera.position.set(x-1.3*sin,-y+.12,z-1.3*cos);
      camera.rotation.set(pitch,yaw,0);
    }else{
      const orbit=clamp(pitch,-.93,.62);
      const back=(7.6+Math.max(0,1-camera.aspect)*3)*Math.cos(orbit),offset=Math.min(4.6,2.8*camera.aspect);
      const cx=x+sin*back+cos*offset,cz=z+cos*back-sin*offset;
      camera.position.set(cx,clamp(-y+2.12-Math.sin(orbit)*5.8,-bottom(cx,cz)+.45,-.32),cz);
      camera.lookAt(x-3.5*sin,-y+.32,z-3.5*cos);
    }
    if(mode==='dive'&&hero)hero.update(mode,x,0,z,yaw,time,dt,0);
    for(const [kind,pet] of pets){
      pet.body.visible=pet.enabled&&(mode!=='dive'||y<(kind==='turtle'?38:70));
      if(!pet.body.visible)continue;
      const turtle=kind==='turtle',along=(turtle?3.15:4.45)+.44*Math.sin(time*.64);
      const across=(turtle?-1:1)*(Math.min(pilot?1.45:2.55,camera.aspect*(pilot?.94:1.8))+.29*Math.cos(time*.62));
      const px=x-along*sin+across*cos,pz=z-along*cos-across*sin;
      const py=mode==='dive'?-clamp(y-1.15+.35*Math.sin(time*.9),.48,bottom(px,pz)-.58):swell(px,pz,time)-.14+.11*Math.sin(time*1.7);
      pet.body.position.set(px,py,pz);
      pet.body.rotation.y=yaw+(turtle?-.8:.7)*Math.cos(time*.62);
      pet.follow(time);
    }
    const powered=!!sub?.body.visible;
    bubbles(time,x,y,z,powered?yaw+Math.PI:(follow?.heading??yaw+Math.PI),
      Math.hypot(follow?.speed??thrust,lift),powered,mode==='dive'&&!pilot);
    driftCenter.set(x,-y,z);
    if(mode==='dive')scene.background.copy(blue).lerp(deep,Math.min(1,y/180));
    else scene.background.copy(horizon.sky);
    scene.fog.color.copy(scene.background);
    waterColor.value.copy(scene.background).convertLinearToSRGB();
    volume.visible=mode==='dive';
    volume.position.copy(camera.position);
    underside.visible=volume.visible&&y<100;
    sun.intensity=2*Math.exp(-y/48);
    if(mode==='dive'){
      habitat.update(x,y,z);
      const mask=habitat.driftAt(y),blend=1-Math.exp(-dt*2);
      for(let k=0;k<4;k++){
        const weight=mixLife.getComponent(k),target=(mask>>k)&1;
        mixLife.setComponent(k,weight+(target-weight)*blend);
      }
      specks.setDrawRange(0,snow+(mixLife.lengthSq()>.0001?patches:0));
    }
    const budget=mobile?2:4;
    // Rotate at most one species, only after its nearby fish have moved
    // out of reach. Keep the remaining groups and their animation phase.
    if(time>cycle&&observed>budget){
      cycle=time+12;
      const slot=order.findIndex(j=>j<observed&&groups.has(j)&&!groups.get(j).userData.close);
      if(slot>=0)order.splice(observed-1,0,...order.splice(slot,1));
    }
    let remaining=budget;
    for(const j of order){
      const school=schools[j],len=school.length;
      // OBIS central 90% of available point-depth samples. Fallback is a
      // deliberately narrow simulated band for shallow reef and coastal fish.
      const [low,high]=school.sample||[3,school.family==='Carangidae'?40:16];
      const small=len<=.38&&!school.roaming;
      const spacing=small?6:follow?12:22,origin=small?0:follow?3:8;
      const layer=clamp(origin+spacing*Math.round((y-origin)/spacing),low,high);
      if(mode!=='dive'||Math.abs(y-layer)>(groups.has(j)?24:15)||d<=low+.5||!remaining||
         (school.family==='Osmeridae'&&d>260)){drop(j);continue}
      // Inference fills a gap only. Render at most one such school.
      if(school.roaming&&remaining!==budget){drop(j);continue}
      remaining--;
      const count=school.roaming?18:len>1?9:mobile?20:36;
      if(!groups.has(j)){
        const group=shoal(T,school,count,clock);
        group.userData.levels=new Float32Array(count).fill(NaN);
        scene.add(group);groups.set(j,group);
      }
      const mesh=groups.get(j),radius=Math.max(1.25,len*4.7);
      // Address each cell by a stable slot. Only the trailing strip recycles
      // when crossing a boundary, so fish still in reach keep their poses.
      const side=3,slots=9,span=school.roaming?8:small?6:Math.max(11,radius+6);
      const ax=Math.round(x/span-.21)-1,az=Math.round(z/span-.25)-1;
      const levels=mesh.userData.levels;
      mesh.userData.close=false;
      let visible=0;
      for(let i=0;i<count;i++){
        const phase=i*2.399,timePhase=rotation+time*.31+phase*.017+Math.PI;
        const slot=i%slots;
        const a=timePhase+(slot%6-2.5)*.21+j*.74-.37+(slot%4)*1.57;
        const r=radius*(1+.32*Math.cos(phase));
        const cellX=ax+((slot%side-ax)%side+side)%side;
        const cellZ=az+((Math.floor(slot/side)-az)%side+side)%side;
        const fx=(cellX+.21)*span+r*Math.sin(a)+.55*Math.cos(phase);
        const fz=(cellZ+.25)*span-r*Math.cos(a)+.38*Math.sin(phase);
        // Fixed vertical strata: reassign only the most distant layer.
        const step=Math.floor(i/slots);
        // Interleave two stable strata so one stays close during descent.
        if(school.roaming){
          const target=clamp(16*Math.round((y-step*8)/16)+step*8,low,high);
          if(!Number.isFinite(levels[i])||Math.abs(y-levels[i])>9+Math.sin(phase))levels[i]=target;
        }else if(!Number.isFinite(levels[i])||Math.abs(y-levels[i])>(small?7:21)+1.5*Math.sin(phase)){
          // Keep pairs of fish together instead of isolating each member
          // ten metres above or below its neighbours in the same cell.
          const offset=small?(step<2?-1.8:1.8):step<2?0:step===2?8:-8;
          levels[i]=clamp(layer+offset,low,high);
        }
        const band=levels[i];
        const fy=band+((j%3)-.5)*radius*.32+radius*(.37*Math.sin(phase)+.12*Math.sin(time*2+phase));
        const bed=Math.min(high,bedHeight(fx,fz)-.45);
        if(bed<low)continue;
        fish.position.set(fx,-clamp(fy,low,bed),fz);
        if((fx-x)**2+(fz-z)**2+(fish.position.y+y)**2<12**2)mesh.userData.close=true;
        fish.rotation.set(0,-a+.105*Math.sin(time*6+phase),.065*Math.cos(time*3+phase));
        fish.scale.setScalar(len*(.92+.14*Math.sin(phase)));
        fish.updateMatrix();mesh.setMatrixAt(visible++,fish.matrix);
      }
      mesh.count=visible;mesh.visible=visible>0;mesh.instanceMatrix.needsUpdate=true;
    }
    return d;
  }
  const point=new T.Vector3(),matrix=new T.Matrix4();
  const sightingRows=[];
  function subjects(test){
    habitat.pick(test);
    for(const pet of pets.values())if(pet.body.visible)test(pet.body.position,pet.row,true,pet.row[0]===39659?1.4:2.76);
    for(const [j,mesh] of groups.entries()){
      if(!mesh.visible)continue;
      const s=schools[j],row=sightingRows[j]??=[s.id,s.species,s.name,s.es,'animal','Actinopterygii',s.family];
      if(!row.life)row.life={shape:'school',depth:s.sample&&[s.sample[2],s.sample[0],s.sample[1]]};
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);
        test(point.setFromMatrixPosition(matrix),row,false,s.length);
      }
    }
  }
  function visibleFromCamera(p){
    const a=camera.position;
    for(let i=1;i<6;i++){
      const t=i/6;
      if(a.y+t*(p.y-a.y)<-bedHeight(a.x+t*(p.x-a.x),a.z+t*(p.z-a.z)))return false;
    }
    return !rocks.blocked(a,p);
  }
  return {scene,camera,tick,subjects,visibleFromCamera,addRoaming,regionalReady:habitat.ready,
    get localPoint(){return [x,z]},
    get walking(){return walking},
    get feetDepth(){return y+footOffset},
    get chartDepth(){return y+footDepthMix*footOffset},
    support,
    get verticalSpeed(){return lift},
    setDepth(value,planted=false,chart=false,speed=0){
      if(planted||value>bottom(x,z)-70)centerBed(x,z);
      walking=planted&&!site.unmapped;
      lift=walking?0:speed;
      const limit=Math.max(0,bedHeight(x,z)-(site.continuous&&!site.unmapped?footOffset:clearance));
      footDepthMix=walking?1:chart?clamp((value-limit+2)/(2+footOffset),0,1):0;
      y=walking?limit:clamp(value-footDepthMix*footOffset,0,limit);
    },
    companions,minDepth,switchMode,
    board(h){hero=swimmer(scene,h);switchMode('swim')},
    get mode(){return mode},get height(){return height},
    toggleView(){pilot=!pilot;pitch=pilot?.14:-.06;return pilot},
    sounding(u,v){return bottom(u*dx,v*dz)},
    home(){this.jump(...(site.startAt||[4-start,start-4]))},
    get depth(){return y},get point(){return [x/dx,z/dz]},
    look(a,b){yaw-=a;pitch=pilot?clamp(pitch-b,-1.52,1.52):clamp(pitch-b,-.93,.62)},
    jump,
    descend(){
      centerBed(x,z);
      walking=!!site.continuous&&!site.unmapped;
      footDepthMix=walking?1:0;
      y=bedHeight(x,z)-(walking?footOffset:clearance);lift=0;pitch=pilot?-.45:-.18;
    },
    dispose(){cat?.dispose();habitat.clear();hero?.release();lamp.dispose();sand.dispose();scene.traverse(o=>{if(o.isMesh||o.isPoints){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose()}})}
  };
}
